"""Verificación independiente de los certificados y la equivalencia de ruedas."""

import csv
import sys
from math import gcd, isqrt
from pathlib import Path

from flint import fmpz

from grandes import EXPONENTES, cortes
from pronostico import NUCLEO, bloque, primos_hasta, rueda


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def ordinarios():
    rs=leer("ruedas")
    assert len(rs)==96
    index={(int(f["bloque"]),f["rueda"]):f for f in rs}
    assert len(index)==96
    for i in (1,14,32):
        base=3*10**11+10**8+2000000*(i-1)
        ps=primos_hasta(isqrt(base+2*NUCLEO+32000))
        verdad,filtros=bloque(base,ps)
        for j in range(0,NUCLEO,997):
            comprobar=base+1+2*j
            assert verdad[j]==bool(fmpz(comprobar).is_prime())
        for ancho in (400,1495):
            mascara=bytearray(gcd(base+1+2*j,ancho)==1 for j in range(len(verdad)))
            assert not any((a or b) and not c for a,b,c in zip(*filtros,mascara))
            datos=rueda(verdad,mascara)
            r=index[i,str(ancho)]
            assert datos==tuple(int(r[c]) for c in ("casos","aciertos","evaluados"))
    print("Máscaras, recuentos y muestra de primalidad cotejados en tres bloques",flush=True)


def periodo(d):
    f=3**EXPONENTES[d]
    # 59.800 es múltiplo de los dos períodos (200 y 1.495).
    n=59800
    r0=1
    paso=2*f%119600
    a=b=0
    for j in range(n):
        valor=r0+j*paso
        c400=gcd(valor,400)==1
        c1495=gcd(valor,1495)==1
        assert (c400 and valor%13!=0 and valor%23!=0)==c1495
        a+=c400
        b+=c1495
    assert (a,b)==(47840,42240)


def probar(tarea):
    d,region,corte,j,testigo=tarea
    f=3**EXPONENTES[d]
    n=2*j*f+1
    assert 10**(d-1)<=n<10**d and f*f>n and (n-1)%f==0
    z=pow(testigo,(n-1)//3,n)
    assert pow(z,3,n)==1 and gcd(z-1,n)==1
    return tarea


def certificados():
    tareas=[]
    for d in (1000,5000):
        periodo(d)
        inicio={(r,c):j for r,c,j in cortes(d)}
        validado=set()
        for f in leer(f"grandes-{d}"):
            if f["metodo"]=="comun":
                region,corte,j,fin,pos,testigo=[int(f[c]) for c in
                    ("region","corte","j","j_primo","posiciones","testigo")]
                assert inicio[region,corte]==j and pos==fin-j+1
                validado.add((region,corte))
                tareas.append((d,region,corte,fin,testigo))
        assert validado==set(inicio)
    assert len(tareas)==68
    datos=[probar(tarea) for tarea in tareas]
    with Path("certificados.csv").open("w",newline="",encoding="utf8") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow("cifras region corte j_primo testigo".split())
        w.writerows(datos)
    print("Certificados verificados con enteros de Python",len(datos),flush=True)


if __name__=="__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    ordinarios()
    certificados()
