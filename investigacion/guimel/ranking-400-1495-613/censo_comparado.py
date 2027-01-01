"""Contar los mismos primos en tres anchos usando el censo de referencia."""

import csv
from math import gcd, isqrt
from pathlib import Path
import sys

import numpy as np

BASE = Path(__file__).resolve().parent.parent/"ranking-613"
sys.path.insert(0, str(BASE))
from contar import ESCALAS, TRAMO, TRAMOS, criba, primer_entero, tabla

ANCHOS = (400,1495,613)


def leer_referencia():
    referencia = {}
    with (BASE/"bloques.csv").open(encoding="utf8") as archivo:
        for r in csv.DictReader(archivo):
            e,b,c,n,m = (int(r[k]) for k in ("escala","bloque","resto","primos","pasan_997"))
            assert int(r["inicio"])==primer_entero(e)+(b-1)*TRAMO
            assert int(r["fin_exclusivo"])==primer_entero(e)+b*TRAMO
            llave=(e,b,c)
            assert llave not in referencia
            referencia[llave]=(n,m)
    assert len(referencia)==len(ESCALAS)*TRAMOS*612
    return referencia


def exposicion(inicio,fin,ancho,resto):
    if ancho%2==0:
        if resto%2==0:
            return 0
        periodo=ancho
        impar=resto
    else:
        periodo=2*ancho
        impar=resto if resto%2 else resto+ancho
    return (fin-1-impar)//periodo-(inicio-1-impar)//periodo


def contar():
    frontera=primer_entero(ESCALAS[-1])+TRAMO*TRAMOS
    ps=tabla(isqrt(frontera-1))[1:].tolist()
    referencia=leer_referencia()
    indices=np.arange(TRAMO//2,dtype=np.int64)
    permitidos={m:[r for r in range(m) if gcd(r,m)==1] for m in ANCHOS}
    with Path("bloques.csv").open("x",newline="",encoding="utf8") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow("ancho escala bloque inicio fin_exclusivo resto impares pasan_997 primos".split())
        for e in ESCALAS:
            suma=0
            for b in range(1,TRAMOS+1):
                inicio=primer_entero(e)+(b-1)*TRAMO
                fin=inicio+TRAMO
                verdad,filtro=criba(inicio,ps)
                primos=np.flatnonzero(verdad)
                filtrados=np.flatnonzero(filtro)
                suma+=len(primos)
                for ancho in ANCHOS:
                    residuos=(inicio+1+2*indices)%ancho
                    n=np.bincount(residuos[primos],minlength=ancho)
                    m=np.bincount(residuos[filtrados],minlength=ancho)
                    x=np.bincount(residuos,minlength=ancho)
                    assert (n<=m).all() and (m<=x).all()
                    assert len(primos)==sum(int(n[r]) for r in permitidos[ancho])
                    for r in permitidos[ancho]:
                        assert x[r]==exposicion(inicio,fin,ancho,r)
                        a,c=int(n[r]),int(m[r])
                        if ancho==613:
                            assert (a,c)==referencia[e,b,r]
                        w.writerow([ancho,e,b,inicio,fin,r,int(x[r]),c,a])
            archivo.flush()
            print("Banda",e,"primos comunes",suma,flush=True)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    contar()
