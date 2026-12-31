"""Comprobar listas de la criba y certificados. Resumir la reserva emparejada."""

import csv
import random
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from math import comb, gcd
from pathlib import Path
from statistics import mean, median

sys.path.insert(0,str(Path(__file__).resolve().parent))
from banco import ANCHO, BLOQUE, EXPONENTE, F, LIMITE, LOTE, PASO, RESERVA, RESTOS, TOPE, cortes, tabla


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def guardar(nombre, encabezado, filas):
    with Path(nombre+".csv").open("w",encoding="utf8",newline="") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow(encabezado.split())
        w.writerows(filas)


def validar_diseno(datos):
    cortes_esperados=dict(cortes())
    grupos=defaultdict(dict)
    for f in datos:
        g,r=int(f["corte"]),int(f["resto"])
        assert f["fase"]==("exploracion" if g==0 else "reserva")
        assert int(f["u_inicial"])==cortes_esperados[g] and r not in grupos[g]
        grupos[g][r]=f
        assert sum(int(f[c]) for c in ("reglas_ns","marcado_ns","pruebas_ns","certificado_ns"))<=int(f["total_ns"])
    assert set(grupos)==set(cortes_esperados) and set(grupos[0])==set(RESTOS)
    finalista=min((r for r in RESTOS if r!=1),
                  key=lambda r:(grupos[0][r]["estado"]!="primo",int(grupos[0][r]["total_ns"]),r))
    for g in range(1,RESERVA+1):
        assert set(grupos[g])=={1,finalista}
        orden=(1,finalista) if g%2 else (finalista,1)
        assert [int(grupos[g][r]["orden"]) for r in orden]==[1,2]
    return finalista,grupos


def verificar(fila):
    u,r,a=(int(fila[c]) for c in ("u_inicial","resto","a"))
    assert a==251*(r-1)%613 and 0<r<613
    k0=2*(ANCHO*u+a)
    n0=k0*F+1
    assert n0%613==r and 10**4999<=n0<10**5000
    posicion=int(fila["posicion"])
    ultimo_bloque=(posicion-1)//BLOQUE*BLOQUE
    total=min(ultimo_bloque+BLOQUE,LIMITE)
    mascara=bytearray([1])*total
    # Criba de referencia por divisibilidad de N0 y paso real.
    for p in tabla(TOPE):
        if p in (2,3,613):
            assert n0%p!=0
            continue
        i=(-n0%p)*pow(PASO%p,-1,p)%p
        if i<total:
            mascara[i::p]=bytes(1+(total-1-i)//p)
    if fila["estado"]=="agotado":
        assert posicion==LIMITE and sum(mascara)==int(fila["evaluados"])
        return None
    assert mascara[posicion-1] and fila["estado"]=="primo"
    vistos=sum(mascara[:ultimo_bloque])
    en_ultimo=sum(mascara[ultimo_bloque:posicion])
    lote_entero=(en_ultimo+LOTE-1)//LOTE*LOTE
    assert vistos+min(lote_entero,sum(mascara[ultimo_bloque:]))==int(fila["evaluados"])
    u_primo=int(fila["u_primo"])
    assert u_primo-u+1==posicion
    coeficiente=2*(ANCHO*u_primo+a)
    primo=coeficiente*F+1
    testigo=int(fila["testigo"])
    assert 10**4999<=primo<10**5000 and primo%613==r and F*F>primo
    z=pow(testigo,(primo-1)//3,primo)
    assert pow(z,3,primo)==1 and gcd(z-1,primo)==1
    return [fila["fase"],fila["corte"],r,u_primo,coeficiente,EXPONENTE,testigo]


def intervalo(parejas,comun):
    rng=random.Random(61310460)
    cocientes=[]
    n=len(parejas)
    for _ in range(10000):
        muestra=rng.choices(parejas,k=n)
        cocientes.append((sum(x for x,_ in muestra)+comun*n)/(sum(y for _,y in muestra)+comun*n))
    cocientes.sort()
    return cocientes[249],cocientes[9749]


def escenarios(parejas,comun):
    filas=[]
    for modo,cargo in (("busqueda",0),("frio_estimado",comun),("tanda_de_6",comun/len(parejas))):
        x=mean(a for a,_ in parejas)+cargo
        y=mean(b for _,b in parejas)+cargo
        li,ls=intervalo(parejas,cargo)
        filas.append([modo,x/1e9,y/1e9,x/y,li,ls])
    return filas


def resumen():
    datos=leer("busquedas")
    finalista,grupos=validar_diseno(datos)
    prep=leer("preparacion")[0]
    comun=int(prep["inversos_ns"])+int(prep["arranque_ns"])
    print("Finalista preservada",finalista,"· preparación común",comun/1e9,"s",flush=True)
    reserva=[[grupos[g][r] for r in (1,finalista)] for g in range(1,RESERVA+1)]
    exitos=[(a,b) for a,b in reserva if a["estado"]==b["estado"]=="primo"]
    guardar("pares","corte resto_1_estado alternativa_estado resto_1_posicion alternativa_posicion "
            "resto_1_evaluados alternativa_evaluados resto_1_s alternativa_s",
            [[g,a["estado"],b["estado"],a["posicion"],b["posicion"],a["evaluados"],b["evaluados"],
              int(a["total_ns"])/1e9,int(b["total_ns"])/1e9] for g,(a,b) in enumerate(reserva,1)])
    if len(exitos)==RESERVA:
        parejas=[(int(a["total_ns"]),int(b["total_ns"])) for a,b in exitos]
        positivos=sum(a>b for a,b in parejas)
        negativos=sum(a<b for a,b in parejas)
        n=positivos+negativos
        p=min(1,2*sum(comb(n,i) for i in range(min(positivos,negativos)+1))/2**n)
        print("Victorias de la finalista",positivos,"de",len(parejas),"· p bilateral",p,flush=True)
        print("Medianas de búsqueda, s",*[median(x)/1e9 for x in zip(*parejas)],flush=True)
        pares_cantidad=[(int(a["evaluados"]),int(b["evaluados"])) for a,b in exitos]
        print("Más o menos candidatos",intervalo(pares_cantidad,0),flush=True)
        guardar("resumen","escenario resto_1_s alternativa_s razon li_95 ls_95",escenarios(parejas,comun))
    else:
        print("Parejas con ambos certificados",len(exitos),"de",len(reserva),
              "· Se conservan las búsquedas agotadas en el banco.",flush=True)
    return datos


if __name__=="__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    datos=resumen()
    with ProcessPoolExecutor(max_workers=4) as pool:
        certificados=list(pool.map(verificar,datos))
    guardar("certificados","fase corte resto u coeficiente exponente testigo",
            [c for c in certificados if c is not None])
    print("Auditoría de criba",len(datos),"búsquedas. Certificados independientes",
          sum(c is not None for c in certificados),flush=True)
