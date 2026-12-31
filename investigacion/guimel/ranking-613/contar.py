"""Censo exacto por columnas de 613 en bandas independientes."""

import csv
from math import isqrt
from pathlib import Path

import numpy as np
from flint import fmpz

MODULO = 613
CICLO = 2*MODULO
TRAMO = 1000*CICLO
TRAMOS = 16
ESCALAS = (8,10,12,14)
CORTA = 997
PEQUENOS = 1_000_000


def tabla(limite):
    marcas=bytearray([1])*(limite+1)
    marcas[:2]=b"\x00\x00"
    for p in range(2,isqrt(limite)+1):
        if marcas[p]:
            marcas[p*p::p]=bytes(1+(limite-p*p)//p)
    return np.flatnonzero(np.frombuffer(marcas,dtype=np.uint8))


def primer_entero(exponente):
    x=10**exponente
    return ((x+CICLO-1)//CICLO)*CICLO


def criba(inicio,primos):
    assert inicio%CICLO==0
    tope=inicio+TRAMO
    n=TRAMO//2
    marcas=bytearray([1])*n
    verdad=np.frombuffer(marcas,dtype=np.uint8)
    prefiltro=None
    for p in primos:
        if p*p>=tope:
            break
        i=(-(inicio+1)*((p+1)//2))%p
        if i<n:
            marcas[i::p]=bytes(1+(n-1-i)//p)
        if p==CORTA:
            prefiltro=verdad.copy()
    assert prefiltro is not None
    assert not (verdad>prefiltro).any()
    return verdad,prefiltro


def auditoria(inicio,verdad,filtrados,rng):
    n=len(verdad)
    prueba=rng.choice(n,128,replace=False)
    primos=np.flatnonzero(verdad)
    positivos=rng.choice(primos,32,replace=False)
    for i in np.r_[prueba,positivos]:
        assert bool(verdad[i])==bool(fmpz(inicio+1+2*int(i)).is_prime())
    for i in prueba:
        entero=inicio+1+2*int(i)
        assert bool(filtrados[i])==all(entero%int(p) for p in tabla_corta)
    return len(prueba)+len(positivos)


def censo():
    primos=tabla(isqrt(primer_entero(ESCALAS[-1])+TRAMOS*TRAMO-1))
    # Python int para que p*p y el cálculo de desplazamientos sean exactos.
    impares=primos[1:].tolist()
    residuos=(1+2*np.arange(TRAMO//2,dtype=np.int32))%MODULO
    rng=np.random.default_rng(6131226)
    total_pruebas=0
    with (Path("bloques.csv").open("x",newline="",encoding="utf8") as datos,
          Path("pequenos.csv").open("x",newline="",encoding="utf8") as chicos):
        w,z=(csv.writer(f,lineterminator="\n") for f in (datos,chicos))
        w.writerow(["escala","bloque","inicio","fin_exclusivo","resto","primos","pasan_997"])
        z.writerow(["resto","primos"])
        cia=np.bincount(primos[primos<=PEQUENOS]%MODULO,minlength=MODULO)
        assert int(cia.sum())==78498 and cia[0]==1
        z.writerows(enumerate(cia))
        for exponente in ESCALAS:
            acumulado=0
            for b in range(TRAMOS):
                inicio=primer_entero(exponente)+b*TRAMO
                verdad,filtro=criba(inicio,impares)
                total_pruebas+=auditoria(inicio,verdad,filtro,rng)
                cuenta=np.bincount(residuos[verdad.astype(bool)],minlength=MODULO)
                pasan=np.bincount(residuos[filtro.astype(bool)],minlength=MODULO)
                assert cuenta[0]==pasan[0]==0 and (cuenta<=pasan).all()
                assert (pasan[1:]>0).all()
                w.writerows((exponente,b+1,inicio,inicio+TRAMO,r,int(cuenta[r]),int(pasan[r]))
                             for r in range(1,MODULO))
                acumulado+=int(cuenta.sum())
            datos.flush()
            print("Cerca de",f"10^{exponente}","· primos",acumulado,flush=True)
    print("Comprobaciones con FLINT en los bloques",total_pruebas,flush=True)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    tabla_corta=tabla(CORTA)
    censo()
