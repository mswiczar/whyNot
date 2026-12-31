"""Réplica de la criba. Ejecutar 1000 y 5000 por separado, sin carga simultánea."""

import csv
import random
import sys
from contextlib import ExitStack
from concurrent.futures import ProcessPoolExecutor
from itertools import islice
from pathlib import Path
from time import perf_counter_ns

from flint import fmpz

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0,str(RAIZ/"criba-reutilizada"))
from banco import buscar, exclusiones, fases, tabla, probar, LOTE, LIMITE

LIMITE_CRIBA = 65536
TRABAJADORES = 6
EXPONENTES = {1000:2040,5000:10460}
CSV1000 = "region ventana j metodo final posiciones evaluados testigo reglas_ns criba_ns prueba_ns total_busqueda_ns"
CSV5000 = "region j metodo final posiciones evaluados testigo reglas_ns criba_ns pruebas_comunes_ns prueba_ns bloques"


def preparar(f, uso):
    t = perf_counter_ns()
    ps = tabla(LIMITE_CRIBA)
    r = fases(f,ps) if uso=="fases" else []
    return ps,r,perf_counter_ns()-t


def cortes(d):
    f = 3**EXPONENTES[d]
    grupos,cantidad = (12,8) if d==1000 else (4,1)
    rng = random.Random(655365000+d)
    ancho = 9*10**(d-1)//grupos
    puntos, rangos = exclusiones(d) if d==1000 else (set(),[])
    if d==1000:
        with (RAIZ/"criba-reutilizada/banco.csv").open() as a:
            puntos.update(2*int(r["j"])*f+1 for r in csv.DictReader(a) if r["cifras"]=="1000")
    else:
        import json
        piloto = json.loads((RAIZ/"potencias-de-tres/certificado-5000.json").read_text())
        assert piloto["exponente"]==EXPONENTES[d]
        ultimo = piloto["u_inicial"]+piloto["limite"]-1
        rangos.append(((400*piloto["u_inicial"]+2)*f+1, (400*ultimo+2)*f+1))
    margen = 60_000_000*3**2060 if d==1000 else 2*(LIMITE+1)*f
    for b in range(grupos):
        sector = ancho//cantidad
        for i in range(cantidad):
            for intento in range(10000):
                x = 10**(d-1)+b*ancho+i*sector+rng.randrange(sector//10,9*sector//10)
                j = (x-1)//(2*f)+1
                n = 2*j*f+1
                if (all(abs(n-z)>margen for z in puntos) and
                    all(n<lo-margen or n>hi+margen for lo, hi in rangos)):
                    assert 2*(j+LIMITE)<f and n+2*LIMITE*f<10**d
                    puntos.add(n)
                    yield b+1,i+1,j
                    break
            else:
                raise RuntimeError(f"Sin inicio independiente {d}/{b+1}/{i+1}")


def archivo(pila, nombre, encabezado):
    f = pila.enter_context(Path(nombre+".csv").open("x",newline="",encoding="utf8"))
    w = csv.writer(f,lineterminator="\n")
    w.writerow(encabezado.split())
    return f,w


def mil():
    f = 3**EXPONENTES[1000]
    modos = ("directa","fases")
    with ExitStack() as pila:
        a,w = archivo(pila,"mil",CSV1000)
        b,p = archivo(pila,"preparacion-mil","region metodo ns")
        for zona,i,j in cortes(1000):
            if i==1:
                estado = {}
                for modo in (modos if zona%2 else modos[::-1]):
                    ps,rs,t = preparar(f,modo)
                    estado[modo] = ps,rs
                    p.writerow([zona,modo,t])
            resultados = {}
            for modo in (modos if (zona+i)%2 else modos[::-1]):
                resultados[modo] = buscar(f,j,modo,*estado[modo])
                w.writerow([zona,i,j,modo,*resultados[modo]])
            assert resultados["directa"][:4]==resultados["fases"][:4]
            a.flush()
            b.flush()
            if i==8:
                print("1000 cifras · región",zona,flush=True)


def probable(n):
    return bool(fmpz(n).is_probable_prime())


def inicio_proceso(_):
    return 1


def reglas(f,j,ps,fases_fijas,modo):
    paso=2*f
    n0=paso*j+1
    if modo=="directa":
        return [(p,(-n0%p)*pow(m,-1,p)%p) for p in ps if (m:=paso%p)]
    return [(p,(r-j)%p) for p,r in fases_fijas]


def bloque(reglas_corte,inicio):
    largo = min(LOTE,LIMITE-inicio)
    vivos = bytearray([1])*largo
    for p,r in reglas_corte:
        i = (r-inicio)%p
        if i<largo:
            vivos[i::p] = bytes(1+(largo-1-i)//p)
    return [inicio+i for i,queda in enumerate(vivos) if queda]


def buscar_compartido(zona,f,j,estado,pool,modos=("directa","fases")):
    tiempos = {}
    reglas_corte = {}
    for modo in (modos if zona%2 else modos[::-1]):
        t = perf_counter_ns()
        reglas_corte[modo] = reglas(f,j,*estado[modo],modo)
        tiempos[modo] = [perf_counter_ns()-t,0]
    evaluados = tiempo_comun = prueba_ns = 0
    for inicio in range(0,LIMITE,LOTE):
        listas = {}
        orden = modos if (zona+inicio//LOTE)%2 else modos[::-1]
        for modo in orden:
            t = perf_counter_ns()
            listas[modo] = bloque(reglas_corte[modo],inicio)
            tiempos[modo][1] += perf_counter_ns()-t
        if len(modos)==2:
            assert listas["directa"] == listas["fases"]
        candidatos = iter(listas[modos[0]])
        while grupo := list(islice(candidatos,TRABAJADORES*2)):
            t = perf_counter_ns()
            numeros = [2*(j+i)*f+1 for i in grupo]
            probables = list(pool.map(probable,numeros))
            tiempo_comun += perf_counter_ns()-t
            evaluados += len(grupo)
            for i,n,ok in zip(grupo,numeros,probables):
                if ok:
                    t = perf_counter_ns()
                    a = probar(fmpz(n),[3])
                    prueba_ns += perf_counter_ns()-t
                    if a:
                        return [j+i,i+1,evaluados,a[0]],tiempos,tiempo_comun,prueba_ns,inicio//LOTE+1
            if evaluados//144 > (evaluados-len(grupo))//144:
                print("5000 cifras · región",zona,"· candidatos",evaluados,flush=True)
    raise RuntimeError(f"Ventana agotada para 5000 cifras, región {zona}")


def cinco_mil():
    f = 3**EXPONENTES[5000]
    with ExitStack() as pila:
        a,w = archivo(pila,"cinco-mil",CSV5000)
        b,p = archivo(pila,"preparacion-cinco-mil","metodo ns")
        estado={}
        for modo in ("directa","fases"):
            ps,r,t=preparar(f,modo)
            estado[modo]=ps,r
            p.writerow([modo,t])
        t = perf_counter_ns()
        pool = pila.enter_context(ProcessPoolExecutor(max_workers=TRABAJADORES))
        assert sum(pool.map(inicio_proceso,range(TRABAJADORES*2))) == TRABAJADORES*2
        p.writerow(["procesos",perf_counter_ns()-t])
        b.flush()
        for zona,_,j in cortes(5000):
            exito, tiempos, comun, prueba, bloques=buscar_compartido(zona,f,j,estado,pool)
            for modo in tiempos:
                w.writerow([zona,j,modo,*exito,*tiempos[modo],comun,prueba,bloques])
            a.flush()
            print("5000 cifras · región",zona,"· certificado",exito[-1],flush=True)


def frio_cinco_mil():
    """Comprobar el cronómetro completo repitiendo el primer corte en frío."""
    f = 3**EXPONENTES[5000]
    zona,_,j = next(cortes(5000))
    resultados={}
    with ExitStack() as pila:
        a,w = archivo(pila,"frio-cinco-mil","metodo j final posiciones evaluados testigo "
                         "preparacion_ns arranque_ns reglas_ns criba_ns pruebas_ns certificado_ns pared_ns")
        for modo in ("fases","directa"):
            t0=perf_counter_ns()
            ps,r,t=preparar(f,modo)
            arranque=perf_counter_ns()
            with ProcessPoolExecutor(max_workers=TRABAJADORES) as pool:
                assert sum(pool.map(inicio_proceso,range(TRABAJADORES*2))) == TRABAJADORES*2
                servicio=perf_counter_ns()-arranque
                exito, tiempos, comun, prueba, _=buscar_compartido(zona,f,j,{modo:(ps,r)},pool,(modo,))
                pared=perf_counter_ns()-t0
            resultados[modo]=exito
            w.writerow([modo,j,*exito,t,servicio,*tiempos[modo],comun,prueba,pared])
            a.flush()
        assert resultados["directa"]==resultados["fases"]
    print("5000 cifras · comprobación en frío de la región 1",flush=True)


if __name__=="__main__":
    tareas={"1000":mil,"5000":cinco_mil,"frio-5000":frio_cinco_mil}
    if not __debug__ or len(sys.argv)!=2 or sys.argv[1] not in tareas:
        raise SystemExit("Usar sin -O con argumento 1000, 5000 o frio-5000")
    tareas[sys.argv[1]]()
