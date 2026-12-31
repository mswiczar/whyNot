"""Auditar certificados, prefijos crecientes y algunos conteos del barrido."""

import csv
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from math import gcd, isqrt
from pathlib import Path

import numpy as np
from flint import fmpz

from ordinarios import NUCLEO, RADIO, bloque, familias, primos_hasta


def leer(nombre):
    with Path(nombre+".csv").open() as f:
        return list(csv.DictReader(f))


def certificar(n,p,e,a):
    f=p**e
    assert f*f>n and (n-1)%f==0
    z=pow(a,(n-1)//p,n)
    assert pow(z,p,n)==1 and gcd(z-1,n)==1


def region(datos):
    d, semilla, filas, pronosticos = datos
    e3 = 600 if d==299 else 2040
    f=3**e3
    j = int(semilla["j"])
    certificar(2*j*f+1,3,e3,int(semilla["testigo"]))
    control=set()
    for i in range(1,33 if d==299 else 7):
        casos=[r for r in filas if int(r["consulta"])==i]
        assert len(casos)==3 and {r["metodo"] for r in casos} == {"creciente","diagonales","proth"}
        origen=2*j*f+1
        primero=next(r for r in casos if r["metodo"]=="creciente")
        k_primero=int(primero["k"])
        control.add(k_primero//2)
        for row in casos:
            assert int(row["j"])==j
            p=2 if row["metodo"]=="proth" else 3
            e,k,pos,intentos,a = map(int,(row[c] for c in ("exponente","k","posicion","evaluados","testigo")))
            g=p**e
            n=k*g+1
            assert g<=f<g*p and len(str(n))==d and 1<=intentos<=65600
            assert 1<=pos<=65600 and n-2*g*pos<=origen<n-2*g*(pos-1)
            assert int(row["busqueda_ns"])+int(row["prueba_ns"])==int(row["total_ns"])
            if p==3:
                assert k>=k_primero and k%2==0
            else:
                assert k%2==1
            certificar(n,p,e,a)
        preds=[r for r in pronosticos if int(r["consulta"])==i]
        assert len(preds)==2 and {r["modelo"] for r in preds}=={"criba","diagonales"}
        assert all(int(r["salto"])==k_primero//2-j for r in preds)
        j=k_primero//2
    # Criba con una congruencia independiente. Excluir los primos demostrados
    # y comprobar todos los sobrevivientes del intervalo creciente con Fermat.
    a=int(semilla["j"])+1
    vivos=bytearray([1])*(j-a+1)
    limite=10000 if d==299 else 65536
    for p in primos_hasta(limite):
        if p<=3:
            continue
        ix=(-pow(2*f,-1,p)-a)%p
        if ix < len(vivos):
            vivos[ix::p]=bytes(1+(len(vivos)-1-ix)//p)
    for x in control:
        assert vivos[x-a]
        vivos[x-a]=0
    for i,v in enumerate(vivos):
        if v:
            n=fmpz(2*(a+i)*f+1)
            assert any(pow(fmpz(b),n-1,n)!=1 for b in (2,3,5,7,11))
    return j-a+1-len(control),sum(vivos)


def datos_ordinarios():
    ps=primos_hasta(isqrt(2*10**11+2*10**8))
    base=2*10**11+10**8
    v, filtros=bloque(base,ps)
    # Verificar primalidad individual en una muestra fija y las correlaciones
    # del primer bloque por intersección booleana, sin FFT.
    for i in range(0,NUCLEO+RADIO,997):
        assert v[i]==bool(fmpz(base+1+2*i).is_prime())
    grupo=familias(ps)
    for f in leer("bloques-diagonales"):
        if f["bloque"]!="1":
            continue
        b,c=int(f["criba"]),f["caso"]
        filtro=filtros[0 if b==97 else 1]
        ks=list(grupo) if c=="grupo" else [int(c)//2]
        if c=="grupo":
            ref=[x for g in grupo.values() for x in g]
        elif c=="20806":
            ref=grupo[10403]
        else:
            k=ks[0]
            ref=[x for x in range(max(1,k-20),min(RADIO,k+20)+1) if x!=k]
        for candidatos, etiqueta in [(ks,""),(ref,"_control")]:
            exp=sum(np.count_nonzero(v[:NUCLEO] & filtro[j:j+NUCLEO]) for j in candidatos)
            primos=sum(np.count_nonzero(v[:NUCLEO] & v[j:j+NUCLEO]) for j in candidatos)
            assert exp==int(f["exp"+etiqueta]) and primos==int(f["primos"+etiqueta])
    print("Barrido cotejado por cálculo directo en el primer bloque",flush=True)


def main():
    datos_ordinarios()
    filas,saltos=defaultdict(list),defaultdict(list)
    for x in leer("busquedas"):
        filas[x["cifras"],x["region"]].append(x)
    for x in leer("saltos"):
        saltos[x["cifras"],x["region"]].append(x)
    origenes=leer("origenes")
    assert len(origenes)==16 and sum(map(len,filas.values()))==912
    assert sum(map(len,saltos.values()))==608
    tareas=[(int(x["cifras"]),x,filas[x["cifras"],x["region"]],
             saltos[x["cifras"],x["region"]]) for x in origenes]
    with ProcessPoolExecutor(max_workers=2) as pool:
        descartes=list(pool.map(region,tareas))
    print("928 certificados y 304 saltos verificados.",
          "Compuestos intermedios",sum(t for t,f in descartes),
          "de los cuales pasan la criba y fallan Fermat",sum(f for t,f in descartes))


if __name__=="__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
