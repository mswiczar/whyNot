"""Evaluación temporal en números ordinarios, con la información congelada por fila."""

import csv
import json
import sys
from math import isqrt
from pathlib import Path

import numpy as np

from historia import PASADO, tabla
from modelos import R, IND, PESO, ajustar, puntuar, sigmoide

FILAS = 1000
VARIANTES = ("criba", "propia", "numerico", "permutado", "conjunto")


def bloque(primero, primos):
    assert primero % 400 == 0
    x0 = primero-400*PASADO
    tam = (PASADO+FILAS+5)*400
    v = bytearray([1])*tam
    for p in primos:
        if p*p >= x0+tam:
            break
        j = -x0 % p
        v[j::p] = bytes(1+(tam-1-j)//p)
        if p == 97:
            filtro = np.frombuffer(v, dtype=bool).reshape(-1,400)[:, R].copy()
    todo = np.frombuffer(v, dtype=bool).reshape(-1,400)
    verdad = todo[:, R]
    assert verdad.sum() == todo.sum() and not (verdad & ~filtro).any()
    return verdad, filtro


def posiciones(m):
    filas, col = np.nonzero(m[PASADO:])
    return 400*filas+R[col]


def evaluar(salidas, filtro, verdad, z):
    # Todas las posiciones se miden desde el comienzo del núcleo de evaluación.
    candidatos = posiciones(filtro)
    indice = np.searchsorted(candidatos, salidas, side="right")
    opciones = candidatos[indice[:, None]+np.arange(64)]
    distancia = opciones-salidas[:, None]
    p = sigmoide(z[salidas[:, None]//400, IND[opciones % 400]])
    restante = np.cumprod(1-p, axis=1)
    masa = p.copy()
    masa[:, 1:] *= restante[:, :-1]
    assert (restante[:, -1] < masa.max(axis=1)).all() and (distancia[:, -1] > 24).all()
    assert (restante[:, -1] < .5).all()
    k = np.arange(len(indice))
    mediana = distancia[k, (restante <= .5).argmax(axis=1)]
    moda = distancia[k, masa.argmax(axis=1)]
    prob = (masa*(distancia <= 24)).sum(axis=1)
    # La próxima llegada solo entra en la evaluación.
    ps = posiciones(verdad)
    real = ps[np.searchsorted(ps, salidas, side="right")]-salidas
    return [len(k), int(real.sum()), int(np.abs(mediana-real).sum()),
            int((moda == real).sum()), float(((prob-(real <= 24))**2).sum())]


def retardos(verdad, filtro, bloque, escritor):
    # Restituir L=q+w(r) y conservar 1000 alturas completas.
    for nombre, ajuste in [("fila", np.zeros_like(PESO)), ("altura", PESO)]:
        idx = np.arange(PASADO, PASADO+FILAS)[:, None]+1-ajuste if nombre == "altura" else np.arange(PASADO, PASADO+FILAS)[:, None]-ajuste
        cols = np.arange(160)
        actual = verdad[idx, cols]
        pasa = filtro[idx, cols]
        for lag in (1,2,4,8,16):
            previa = verdad[idx-lag, cols]
            for grupo, matriz in [("todas", np.ones_like(previa)), ("repite", previa)]:
                escritor.writerow([bloque, nombre, lag, grupo, int(matriz.sum()),
                                   int((matriz & pasa).sum()), int((actual & matriz).sum())])


def main():
    ps = tabla(isqrt(10**11+2*10**8))
    muestras = []
    for i in range(12):
        verdad, filtro = bloque(10**11+500000*i, ps)
        muestras.append((verdad[:PASADO+FILAS-1], filtro[PASADO:PASADO+FILAS],
                         verdad[PASADO:PASADO+FILAS]))
    modelos = {}
    for nombre in VARIANTES:
        modelos[nombre] = ajustar(muestras, nombre)
        print(nombre, "ajustado", flush=True)
    with Path("modelos-ordinarios.json").open("x", encoding="utf8") as archivo:
        json.dump(modelos, archivo, indent=2)
        archivo.write("\n")
    with (Path("ordinarios.csv").open("x", newline="") as a,
          Path("retardos.csv").open("x", newline="") as b):
        w, h = (csv.writer(f, lineterminator="\n") for f in (a,b))
        w.writerow("bloque origen corte modelo casos salto error aciertos brier".split())
        h.writerow("bloque alineacion retardo grupo celdas sobrevivientes primos".split())
        for i in range(20):
            inicio = 10**11+10**8+500000*i
            verdad, filtro = bloque(inicio, ps)
            pasado = verdad[:PASADO+FILAS-1]
            retardos(verdad, filtro, i+1, h)
            primos = posiciones(verdad)
            cortes = [("apertura", np.arange(FILAS)*400),
                      ("tras_primo", primos[primos < 400*FILAS])]
            for nombre, modelo in modelos.items():
                z = puntuar(pasado, modelo)
                for corte, xs in cortes:
                    w.writerow([i+1, inicio, corte, nombre, *evaluar(xs, filtro, verdad, z)])
            print("Evaluado", i+1, flush=True)


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
