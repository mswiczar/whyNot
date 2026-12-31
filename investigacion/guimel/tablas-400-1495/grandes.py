"""Prueba emparejada de tres inicializaciones con la misma criba completa."""

import csv
import json
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from contextlib import ExitStack
from itertools import islice
from math import gcd
from pathlib import Path
from time import perf_counter_ns

from flint import fmpz

RAIZ=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(RAIZ/"criba-escala"))
from ampliar import exclusiones, fases, tabla, probable, probar, inicio_proceso, EXPONENTES, LOTE, LIMITE, TRABAJADORES

MODOS=("comun","400","1495")
PRIMOS_RUEDA={"comun":(), "400":(5,), "1495":(5,13,23)}
TOPE=65536


def leer(archivo):
    with archivo.open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def cortes(d):
    f=3**EXPONENTES[d]
    regiones,cantidad=(8,8) if d==1000 else (4,1)
    rng=random.Random(1495400+d)
    ancho=9*10**(d-1)//regiones
    previos=RAIZ/"criba-escala"
    if d==1000:
        puntos,rangos=exclusiones(d)
        for r in leer(RAIZ/"criba-reutilizada/banco.csv"):
            if int(r["cifras"])==d:
                puntos.add(2*int(r["j"])*f+1)
        puntos.update(2*int(x["j"])*f+1 for x in leer(previos/"mil.csv"))
        margen=60_000_000*3**2060
    else:
        c=json.loads((RAIZ/"potencias-de-tres/certificado-5000.json").read_text())
        assert c["exponente"]==EXPONENTES[d]
        lo=c["u_inicial"]; hi=lo+c["limite"]-1
        rangos=[((400*lo+2)*f+1,(400*hi+2)*f+1)]
        puntos={2*int(x["j"])*f+1 for x in leer(previos/"cinco-mil.csv")}
        margen=2*(LIMITE+1)*f
    for b in range(regiones):
        sector=ancho//cantidad
        for i in range(cantidad):
            for _ in range(10000):
                x=10**(d-1)+b*ancho+i*sector+rng.randrange(sector//10,9*sector//10)
                j=(x-1)//(2*f)+1
                n=2*j*f+1
                if all(abs(n-x)>margen for x in puntos) and all(n<a-margen or n>z+margen for a,z in rangos):
                    assert 2*(j+LIMITE)<f and n+2*LIMITE*f<10**d
                    puntos.add(n)
                    yield b+1,i+1,j
                    break
            else:
                raise RuntimeError("No hay inicio suficientemente separado")


def preparar(f, fase, modo):
    periodos={"comun":1,"400":5,"1495":1495}
    periodo=periodos[modo]
    paso_mod=2*f%periodo
    modelo=bytes(gcd((paso_mod*j+1)%periodo,periodo)==1 for j in range(periodo))
    assert sum(modelo)=={"comun":1,"400":4,"1495":1056}[modo]
    ps=PRIMOS_RUEDA[modo]
    resto=[(p,r) for p,r in fase if p not in ps]
    return periodo,modelo*(2+LOTE//periodo),resto


def reglas_ventana(j, estado):
    periodo,modelo,fase=estado
    return periodo,modelo,[(p,(r-j)%p) for p,r in fase]


def bloque(estado,j,inicio):
    periodo,modelo,reglas=estado
    largo=min(LOTE,LIMITE-inicio)
    pos=(j+inicio)%periodo
    vivos=bytearray(modelo[pos:pos+largo])
    for p,r in reglas:
        h=(r-inicio)%p
        if h<largo:
            vivos[h::p]=bytes(1+(largo-1-h)//p)
    return [inicio+i for i,v in enumerate(vivos) if v]


def buscar(f,j,estados,modos,pool,rng,primeros):
    ns_reglas,ns_marcar={},{m:0 for m in modos}
    mesas={}
    for m in rng.sample(modos,k=len(modos)):
        t=perf_counter_ns()
        mesas[m]=reglas_ventana(j,estados[m])
        ns_reglas[m]=perf_counter_ns()-t
    total_probable=total_cert=examinados=0
    for inicio in range(0,LIMITE,LOTE):
        listas={}
        for m in rng.sample(modos,k=len(modos)):
            t=perf_counter_ns()
            listas[m]=bloque(mesas[m],j,inicio)
            ns_marcar[m]+=perf_counter_ns()-t
        primaria=listas[modos[0]]
        assert all(xs==primaria for xs in listas.values())
        if pool is None:
            for i in primaria:
                t=perf_counter_ns()
                a=probar(fmpz(2*(j+i)*f+1),[3])
                ns=perf_counter_ns()-t
                examinados+=1
                if a:
                    total_cert+=ns
                    return j+i,i+1,examinados,a[0],ns_reglas,ns_marcar,total_probable,total_cert
                total_probable+=ns
        else:
            it=iter(primaria)
            while xs:=list(islice(it,TRABAJADORES*2)):
                t=perf_counter_ns()
                numeros=[2*(j+i)*f+1 for i in xs]
                ps=list(pool.map(probable,numeros))
                total_probable+=perf_counter_ns()-t
                examinados+=len(xs)
                for i,n,si in zip(xs,numeros,ps):
                    if si:
                        t=perf_counter_ns()
                        a=probar(fmpz(n),[3])
                        total_cert+=perf_counter_ns()-t
                        if a:
                            return j+i,i+1,examinados,a[0],ns_reglas,ns_marcar,total_probable,total_cert
                if primeros and examinados//240>(examinados-len(xs))//240:
                    print("5000 cifras · candidatos",examinados,flush=True)
    raise RuntimeError(f"Sin primo en ventana de j={j}")


def iniciar_pool(pila,d):
    if d==1000:
        return None,0
    t=perf_counter_ns()
    pool=pila.enter_context(ProcessPoolExecutor(max_workers=TRABAJADORES))
    assert sum(pool.map(inicio_proceso,range(TRABAJADORES*2)))==TRABAJADORES*2
    return pool,perf_counter_ns()-t


def armar(f,modos):
    t=perf_counter_ns()
    fase=fases(f,tabla(TOPE))
    comun=perf_counter_ns()-t
    criba,ns={},{}
    for m in modos:
        t=perf_counter_ns()
        criba[m]=preparar(f,fase,m)
        ns[m]=perf_counter_ns()-t
    return criba,ns,comun


def medir(d):
    f=3**EXPONENTES[d]
    rng=random.Random(4001495)
    with ExitStack() as pila:
        g=pila.enter_context(Path(f"grandes-{d}.csv").open("x",newline=""))
        v=pila.enter_context(Path(f"inicial-{d}.csv").open("x",newline=""))
        w,p=(csv.writer(a,lineterminator="\n") for a in (g,v))
        w.writerow("region corte j metodo j_primo posiciones evaluados testigo reglas_ns marcado_ns pruebas_comunes_ns certificado_ns".split())
        p.writerow("metodo comun_ns rueda_ns procesos_ns".split())
        estados,ns,comun=armar(f,MODOS)
        pool,procesos=iniciar_pool(pila,d)
        p.writerows([m,comun,ns[m],procesos] for m in MODOS)
        v.flush()
        for region,corte,j in cortes(d):
            fin,pos,n,a,reglas_t,marcar_t,pruebas,cert=buscar(f,j,estados,MODOS,pool,rng,d==5000)
            for m in MODOS:
                w.writerow([region,corte,j,m,fin,pos,n,a,reglas_t[m],marcar_t[m],pruebas,cert])
            g.flush()
            if d==5000 or corte==8:
                print(d,"cifras · región",region, "· certificado",a,flush=True)


def frio(d):
    f=3**EXPONENTES[d]
    _,_,j=next(cortes(d))
    rng=random.Random(2990400)
    extremos=[]
    with Path(f"frio-{d}.csv").open("x",newline="") as g:
        w=csv.writer(g,lineterminator="\n")
        w.writerow("j metodo j_primo posiciones evaluados testigo comun_ns rueda_ns procesos_ns reglas_ns marcado_ns pruebas_ns certificado_ns total_ns".split())
        for m in (("400","1495") if d==1000 else ("1495","400")):
            with ExitStack() as pila:
                t=perf_counter_ns()
                estados,rueda,comun=armar(f,(m,))
                pool,procesos=iniciar_pool(pila,d)
                fin,pos,n,a,regla,marca,pruebas,cert=buscar(f,j,estados,(m,),pool,rng,False)
                total=perf_counter_ns()-t
            w.writerow([j,m,fin,pos,n,a,comun,rueda[m],procesos,regla[m],marca[m],pruebas,cert,total])
            g.flush()
            extremos.append((fin,pos,n,a))
        assert extremos[0]==extremos[1]
    print(d,"cifras · pareja en frío en el primer corte",flush=True)


if __name__=="__main__":
    if not __debug__ or sys.argv[1:] not in [["1000"],["5000"],["1000","frio"],["5000","frio"]]:
        sys.exit("Usar sin -O, con 1000 o 5000, opcionalmente seguido de frio")
    (frio if len(sys.argv)==3 else medir)(int(sys.argv[1]))
