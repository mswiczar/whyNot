"""Contraste adicional de DIAGONALES.md, con bloques de prueba nuevos."""

import csv
import sys
from math import gcd, isqrt, prod
from pathlib import Path

import numpy as np

from historia import PASADO, tabla, LIMITES
from modelos import R, IND
from ordinarios import FILAS, bloque, posiciones, evaluar

PASOS = (798, 800, 802)


def comprobar():
    assert 399 == 3*7*19 and 798 == 2*399
    buenos = [x for x in range(399) if gcd(x, 399) == 1]
    assert [sum(gcd(x+t,399) == 1 for x in buenos) for t in PASOS] == [216,85,85]
    for f in (1, *LIMITES.values()):
        ps = [p for p in (3, 7, 19) if f % p]
        periodo = prod(ps)
        excluidas = np.zeros(160, int)
        for q in range(periodo):
            for i, r in enumerate(R.tolist()):
                n = (400*q+r-1)*f+1
                assert n % periodo == ((q+r-1)*f+1) % periodo
                assert all((n+798*f) % p == n % p for p in ps)
                excluidas[i] += any(n % p == 0 for p in ps)
        assert (excluidas == periodo-prod(p-1 for p in ps)).all()
        print("Período", periodo, "descartes por columna", excluidas[0])


def muestras(base, ps):
    verdad, filtro = bloque(base, ps)
    x = np.zeros((len(verdad), 400), bool)
    x[:, R] = verdad
    x = x.ravel()
    n = 400*(PASADO+np.arange(FILAS)[:, None])+R
    # La etiqueta del candidato no interviene en la codificación.
    assert ((n-798) < (n//400)*400).all()
    mascara = sum(x[n-paso].astype(int) << i for i, paso in enumerate(PASOS))
    return verdad, filtro, mascara


def filtros(filtro):
    return [("2y5", np.ones_like(filtro)), ("hasta97", filtro)]


def tasas(ps):
    datos = {f: np.zeros((2, 8), int) for f in ("2y5", "hasta97")}
    for b in range(12):
        v, filtro, m = muestras(10**11+b*500000, ps)
        for nombre, candidatos in filtros(filtro):
            for i, x in enumerate((candidatos, v)):
                datos[nombre][i] += np.bincount(m[x[PASADO:PASADO+FILAS]], minlength=8)
    resultados = {}
    for nombre, (total, primos) in datos.items():
        p = primos.sum()/total.sum()
        for modelo, probs in (("base", np.full(8,p)), ("tres", (primos+256*p)/(total+256))):
            resultados[nombre, modelo] = np.log(probs/(1-probs))
    return resultados


def main():
    comprobar()
    ps = tabla(isqrt(10**11+3*10**8))
    modelos = tasas(ps)
    columnas = R[(R >= 3) & (R <= 397)]
    columnas = columnas[(IND[columnas-2] >= 0) & (IND[columnas+2] >= 0)]
    assert len(columnas) == 78
    with (Path("diagonales.csv").open("x", newline="") as a,
          Path("tres-columnas.csv").open("x", newline="") as b):
        w, v = (csv.writer(f, lineterminator="\n") for f in (a,b))
        w.writerow("bloque paso origenes sobrevivientes primos".split())
        v.writerow("bloque filtro modelo casos salto error aciertos brier".split())
        for i in range(20):
            verdad, filtro, mascara = muestras(10**11+2*10**8+500000*i, ps)
            # Tomar los mismos primos de origen para las tres comparaciones.
            orig = verdad[PASADO:PASADO+FILAS, IND[columnas]]
            for paso in PASOS:
                cols = IND[columnas+paso-800]
                destino = verdad[PASADO+2:PASADO+FILAS+2, cols]
                pasa = filtro[PASADO+2:PASADO+FILAS+2, cols]
                w.writerow([i+1, paso, orig.sum(), (orig & pasa).sum(), (orig & destino).sum()])
            xs = posiciones(verdad)
            xs = xs[xs < 400*FILAS]
            for nombre, candidatos in filtros(filtro):
                for modelo in ("base", "tres"):
                    z = modelos[nombre, modelo][mascara]
                    v.writerow([i+1, nombre, modelo, *evaluar(xs, candidatos, verdad, z)])


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
