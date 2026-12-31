"""Pronósticos del siguiente primo ordinario sobre ventanas comunes."""

import csv
import sys
from math import gcd, isqrt
from pathlib import Path

import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/"diagonales-cribadas"))
from ordinarios import bloque, NUCLEO, primos_hasta, intervalos

ANCHOS = (400,1495)
LIMITES = (97,997)
AJUSTE, RESERVA = 20,32
TOPE_SALTO = 1024
NPRON = 64
DISPONIBLES = {m: np.array([gcd(r,m)==1 for r in range(m)]) for m in ANCHOS}


def proximos(verdad, filtro):
    ps = np.flatnonzero(verdad)
    n = int(np.searchsorted(ps, NUCLEO))
    orig, siguiente = ps[:n], ps[1:n+1]
    assert len(orig)==len(siguiente)
    vivos = np.flatnonzero(filtro)
    i = np.searchsorted(vivos,orig,side="right")
    return orig,siguiente,vivos,i


def cuenta(indices,n,exito):
    return np.stack((np.bincount(indices,minlength=n),
                     np.bincount(indices[exito],minlength=n)))


def ajustar(modelos, b, base, verdad, filtro):
    orig, siguiente, vivos, i = proximos(verdad,filtro)
    destinos = vivos[i[:,None]+np.arange(NPRON)]
    assert (destinos[:,-1] > siguiente).all()
    alcanzados = destinos<=siguiente[:,None]
    exito = (destinos==siguiente[:,None])[alcanzados]
    delta = np.minimum(destinos-orig[:,None],TOPE_SALTO)[alcanzados]
    modelos[b,"salto"] += cuenta(delta,TOPE_SALTO+1,exito)
    n = base+1+2*destinos
    for m in ANCHOS:
        llegada = n%m
        salida = (base+1+2*orig)%m
        modelos[b,m,"destino"] += cuenta(llegada[alcanzados],m,exito)
        indice_par = (salida[:,None]*m+llegada)[alcanzados]
        modelos[b,m,"par"] += cuenta(indice_par,m*m,exito)


def prob(matriz, indices, anterior, peso):
    exp,exitos = matriz[:,indices]
    return (exitos+peso*anterior)/(exp+peso)


def evaluar(modelos,b,base,verdad,filtro):
    orig,siguiente,vivos,i = proximos(verdad,filtro)
    destinos = vivos[i[:,None]+np.arange(NPRON)]
    real = siguiente-orig
    salto = destinos-orig[:,None]
    delta=np.minimum(salto,TOPE_SALTO)
    tasa=sum(modelos[b,"salto"][1])/sum(modelos[b,"salto"][0])
    comun = np.full_like(salto,tasa,dtype=float)
    por_salto=prob(modelos[b,"salto"],delta,tasa,2048)
    opciones = {"comun":comun,"salto":por_salto}
    n = base+1+2*destinos
    for m in ANCHOS:
        llegada = n%m
        salida = (base+1+2*orig)%m
        destino = prob(modelos[b,m,"destino"],llegada,por_salto,4096)
        opciones[str(m)+"-destino"]=destino
        opciones[str(m)+"-par"]=prob(modelos[b,m,"par"],salida[:,None]*m+llegada,destino,256)
    for nombre,p in opciones.items():
        cola = np.cumprod(1-p,axis=1)
        masa = p.copy()
        masa[:,1:] *= cola[:,:-1]
        assert (cola[:,-1]<.5).all() and (cola[:,-1]<masa.max(axis=1)).all()
        filas = np.arange(len(orig))
        mediana = salto[filas,(cola<=.5).argmax(axis=1)]
        moda = salto[filas,masa.argmax(axis=1)]
        pron = (masa*(salto<=12)).sum(axis=1)
        yield (nombre,len(orig),int((moda==real).sum()),2*int(np.abs(mediana-real).sum()),
               float(((pron-(real<=12))**2).sum()))


def rueda(verdad, filtro):
    orig,siguiente,vivos,i=proximos(verdad,filtro)
    predicho=vivos[i]
    evaluados = np.searchsorted(vivos,siguiente)-i+1
    assert (evaluados>0).all()
    return len(orig),int((predicho==siguiente).sum()),int(evaluados.sum())


def main():
    primos=primos_hasta(isqrt(3*10**11+2*10**8))
    modelos={}
    for b in LIMITES:
        modelos[b,"salto"]=np.zeros((2,TOPE_SALTO+1),dtype=np.int64)
        for m in ANCHOS:
            modelos[b,m,"destino"]=np.zeros((2,m),dtype=np.int64)
            modelos[b,m,"par"]=np.zeros((2,m*m),dtype=np.int64)

    with (Path("ruedas.csv").open("x",newline="",encoding="utf8") as a,
          Path("pronosticos.csv").open("x",newline="",encoding="utf8") as b):
        w,q=(csv.writer(f,lineterminator="\n") for f in (a,b))
        w.writerow("bloque base rueda casos aciertos evaluados".split())
        q.writerow("bloque base limite modelo casos aciertos suma_error suma_brier".split())
        for entrenamiento,cantidad in [(True,AJUSTE),(False,RESERVA)]:
            for j in range(cantidad):
                base=3*10**11+2000000*j+(0 if entrenamiento else 10**8)
                verdad,filtros=bloque(base,primos)
                if not entrenamiento:
                    ns=base+1+2*np.arange(len(verdad),dtype=np.int64)
                    r400=DISPONIBLES[400][ns%400]
                    r1495=DISPONIBLES[1495][ns%1495]
                    aliado=r400 & (ns%13!=0) & (ns%23!=0)
                    assert np.array_equal(aliado,r1495)
                    for nombre,mascara in [("400",r400),("1495",r1495),("400+13+23",aliado)]:
                        assert not (verdad & ~mascara).any()
                        w.writerow([j+1,base,nombre,*rueda(verdad,mascara)])
                for limite,filtro in zip(LIMITES,filtros):
                    if entrenamiento:
                        ajustar(modelos,limite,base,verdad,filtro)
                    else:
                        assert not (filtro & ~r1495).any() and not (filtro & ~r400).any()
                        for nombre,n,k,e,p in evaluar(modelos,limite,base,verdad,filtro):
                            q.writerow([j+1,base,limite,nombre,n,k,e,p])
                if (j+1)%8==0:
                    print("ajuste" if entrenamiento else "reserva",j+1,flush=True)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    main()
