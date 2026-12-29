"""Análisis posterior de la unión. Quitar filtros y cambiar el suavizado."""

import csv
from collections import defaultdict
from math import isqrt
from pathlib import Path

from modelo import Riesgo, par, pronostico
from ordinarios import ANCHO, BLOQUES, MARGEN, RESTOS, oportunidades, primos_hasta, tablas


def probabilidades(riesgo, claves, peso):
    tasa = riesgo.tasa
    for nivel, c in enumerate(claves, 1):
        tasa = (riesgo.exitos[nivel][c]+peso*tasa)/(riesgo.casos[nivel][c]+peso)
    return tasa


def main():
    primos = primos_hasta(isqrt(10**10+2*10**7))
    filtros = {"2 y 5": [2, 5], "hasta 7": [2, 3, 5, 7],
               "hasta 97": [p for p in primos if p <= 97]}
    tasas = {etiqueta: Riesgo() for etiqueta in filtros}
    errores = defaultdict(lambda: [0, 0, 0, 0, 0])
    for ajuste in (True, False):
        for bloque in range(BLOQUES):
            base = 10**10+(0 if ajuste else 10**7)+300000*bloque-MARGEN
            verdad, original = tablas(base, primos)
            indices = [i for i in range(MARGEN, MARGEN+ANCHO) if verdad[i]]
            for etiqueta, ps in filtros.items():
                filtro = bytearray([1])*len(verdad)
                for p in ps:
                    i = (-base) % p
                    filtro[i::p] = bytes(1+(len(filtro)-1-i)//p)
                if etiqueta == "hasta 97":
                    assert filtro == original
                for x in indices:
                    r = x % 400
                    real = verdad.index(1, x+1)-x
                    if ajuste:
                        for j in oportunidades(filtro, x, 1):
                            tasas[etiqueta].observar(par(r, (r+j) % 400), j == real)
                            if j == real:
                                break
                        continue
                    for nombre, matriz in modelos[etiqueta].items():
                        med, moda, _ = pronostico(((j, matriz[r, (r+j) % 400])
                                                  for j in oportunidades(filtro, x, 1)), 24)
                        if nombre == "criba":
                            m0, a0 = med, moda
                        c = errores[etiqueta, nombre]
                        c[0] += 1
                        c[1] += abs(real-med)
                        c[2] += int(real == moda)
                        c[3] += int(med != m0)
                        c[4] += int(moda != a0)
        if ajuste:
            modelos = {}
            for etiqueta, riesgo in tasas.items():
                modelos[etiqueta] = {}
                for modelo, nivel, peso in (("criba", 0, 256), ("desplazamiento", 1, 256),
                                            ("pares", 2, 256), ("pares_peso_8", 2, 8)):
                    modelos[etiqueta][modelo] = {
                        (r, s): probabilidades(riesgo, par(r, s)[:nivel], peso)
                        for r in RESTOS for s in RESTOS}
    with Path("sensibilidad.csv").open("x", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow("filtro modelo casos error_medio aciertos proporcion cambios_mediana cambios_moda".split())
        for (filtro, modelo), (n, error, ac, med, moda) in errores.items():
            w.writerow([filtro, modelo, n, error/n, ac, ac/n, med, moda])


if __name__ == "__main__":
    main()
