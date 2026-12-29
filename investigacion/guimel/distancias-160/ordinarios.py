"""Distancias en la sucesión ordinaria y en cada columna, con historia causal."""

import csv
from bisect import bisect_right
from collections import defaultdict
from math import gcd, isqrt
from pathlib import Path

from modelo import Riesgo, par, pronostico

RESTOS = [r for r in range(400) if gcd(r, 400) == 1]
INDICE = {r: i for i, r in enumerate(RESTOS)}
ANCHO, MARGEN, BLOQUES = 200000, 40000, 20


def primos_hasta(n):
    criba = bytearray([1])*(n+1)
    for p in range(2, isqrt(n)+1):
        if criba[p]:
            criba[p*p::p] = bytes(1+(n-p*p)//p)
    return [p for p in range(2, n+1) if criba[p]]


def tablas(base, primos):
    n = ANCHO+2*MARGEN
    tabla = bytearray([1])*n
    for p in primos:
        if p*p >= base+n:
            break
        j = (-base) % p
        tabla[j::p] = bytes(1+(n-1-j)//p)
        if p == 97:
            filtro = tabla.copy()
    return tabla, filtro


def vecinos(ultima, r, x, paso):
    i = INDICE[r]
    return tuple(min(5, (1+(x-ultima[RESTOS[(i+z) % 160]])//400).bit_length())
                 for z in (-paso, paso))


def oportunidades(filtro, x, paso):
    if paso == 1:
        j = filtro.find(1, x+1)
        while j != -1:
            yield j-x
            j = filtro.find(1, j+1)
    else:
        for j in range(x+paso, len(filtro), paso):
            if filtro[j]:
                yield (j-x)//paso


def predicciones(r, claves, filtro, x, anterior, propio, riesgos):
    # Solo se reciben datos históricos y el filtro de divisibilidad por primos <= 97.
    def evaluar(serie, paso, objetivo, previo, modelos):
        inicial = next(oportunidades(filtro, x, paso))
        for nombre, valor in [("anterior", previo), ("primero", inicial)]:
            yield serie, nombre, objetivo, (valor, valor, float(valor <= objetivo))
        for nombre, funcion in modelos:
            opciones = ((j, funcion(j)) for j in oportunidades(filtro, x, paso))
            yield serie, nombre, objetivo, pronostico(opciones, objetivo)
    general, cerca, lejos = riesgos
    yield from evaluar("union", 1, 24, anterior, [
        ("criba", lambda j: general.tasa),
        ("desplazamiento", lambda j: general.estimar(j % 400)),
        ("pares", lambda j: general.estimar(*par(r, (r+j) % 400)))])
    yo, adyacentes, distantes = claves
    yield from evaluar("columna", 400, 10, propio, [
        ("criba", lambda j: cerca.tasa),
        ("propia", lambda j: cerca.estimar(yo)),
        ("vecinas", lambda j: cerca.estimar(yo, adyacentes)),
        ("distantes", lambda j: lejos.estimar(yo, distantes))])


def bloque(base, primos, riesgos, entrenar, relaciones):
    verdad, filtro = tablas(base, primos)
    assert base % 400 == 0
    indices = [i for i, v in enumerate(verdad) if v]
    columnas = defaultdict(list)
    for i in indices:
        columnas[i % 400].append(i)
    ultima = {}
    errores = defaultdict(lambda: [0, 0, 0, 0., 0])
    for pos, x in enumerate(indices):
        if x >= MARGEN+ANCHO:
            break
        r = x % 400
        if x >= MARGEN:
            assert len(ultima) == 160
            previo = x-indices[pos-1]
            propio = (x-ultima[r])//400
            yo = min(5, propio.bit_length())
            cercanas = vecinos(ultima, r, x, 1)
            lejanas = vecinos(ultima, r, x, 53)
            if not entrenar:
                pred = list(predicciones(r, (yo, cercanas, lejanas), filtro, x, previo, propio, riesgos))
            # Las respuestas se consultan por separado, después de pronosticar.
            prox = indices[pos+1]-x
            misma = columnas[r]
            salto = (misma[bisect_right(misma, x)]-x)//400
            # Solo para describir los saltos observados. El predictor no lee esta tabla.
            relaciones[r, (r+prox) % 400][0 if entrenar else 1] += 1
            if entrenar:
                for j in oportunidades(filtro, x, 1):
                    riesgos[0].observar(par(r, (r+j) % 400), j == prox)
                    if j == prox:
                        break
                for j in oportunidades(filtro, x, 400):
                    riesgos[1].observar((yo, cercanas), j == salto)
                    riesgos[2].observar((yo, lejanas), j == salto)
                    if j == salto:
                        break
            else:
                for serie, nombre, h, (med, moda, prob) in pred:
                    real = prox if serie == "union" else salto
                    fila = errores[serie, nombre]
                    fila[0] += 1
                    fila[1] += abs(med-real)
                    fila[2] += int(moda == real)
                    fila[3] += (prob-int(real <= h))**2
                    fila[4] += real
        ultima[r] = x
    return errores


def main():
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    primos = primos_hasta(isqrt(10**10+2*10**7))
    riesgos = Riesgo(), Riesgo(), Riesgo()
    relaciones = defaultdict(lambda: [0, 0])
    with Path("ordinarios.csv").open("x", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow("bloque comienzo serie modelo casos suma_error aciertos suma_brier suma_saltos".split())
        for entrenar in [True, False]:
            for i in range(BLOQUES):
                comienzo = 10**10 + (0 if entrenar else 10**7)+i*300000
                datos = bloque(comienzo-MARGEN, primos, riesgos, entrenar, relaciones)
                for (serie, nombre), valores in datos.items():
                    w.writerow([i+1, comienzo, serie, nombre, *valores])
            print("Entrenamiento" if entrenar else "Evaluación", BLOQUES, flush=True)
        assert riesgos[1].tasa == riesgos[2].tasa
        print("Casos de ajuste", riesgos[0].exitos[0][None], "Tasas", [r.tasa for r in riesgos])
    with Path("transiciones.csv").open("x", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow(["origen", "destino", "pares_ajuste", "pares_prueba"])
        for r in RESTOS:
            for s in RESTOS:
                w.writerow([r, s, *relaciones[r, s]])


if __name__ == "__main__":
    main()
