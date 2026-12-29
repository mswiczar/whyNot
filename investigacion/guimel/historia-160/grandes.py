"""Cronometrar búsquedas completas desde la primera posición de cada fila."""

import csv
import json
import random
import sys
from math import log
from pathlib import Path
from time import perf_counter_ns

import numpy as np
from flint import fmpz

from historia import (RAIZ, LIMITES, CONSULTAS, PASADO, FILTROS, LIMITE, LOTE,
                      probar, tabla, tamiz)
from medir import parametros, PROTH
from modelos import IND, ajustar, puntuar, sigmoide, traslado, pronosticar


def leer(ruta):
    with Path(ruta).open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def entrenar():
    t = perf_counter_ns()
    ks = [int(f["k"]) for f in leer(RAIZ/"distancias-160"/"entrenamiento.csv")]
    assert len(ks) == 4097
    # Las filas parciales de ambos extremos no aportan datos negativos.
    q, fin = ks[0]//400+1, ks[-1]//400
    panel = np.zeros((fin-q, 160), bool)
    for k in ks:
        if q <= k//400 < fin:
            panel[k//400-q, IND[k % 400+1]] = True
    f = LIMITES[299]
    mask = np.zeros_like(panel)
    for lote in tamiz(400*q*f+1, 2*f, tabla(FILTROS[299]), 4000, (fin-q)*200):
        j = np.array(lote, dtype=int)
        cols = IND[2*(j % 200)+1]
        assert (cols >= 0).all()
        mask[j//200, cols] = True
    assert not (panel & ~mask).any()
    modelo = ajustar([(panel[:-1], mask[PASADO:], panel[PASADO:])], "conjunto")
    extra = traslado(modelo["tasa"])
    coste = perf_counter_ns()-t
    return dict(modelo, cambio_1000=extra, filas=len(panel)-PASADO,
                aciertos=int(panel[PASADO:].sum()), evaluados=int(mask[PASADO:].sum()),
                ajuste_ns=coste)


def paneles():
    regiones = leer("regiones.csv")
    posiciones = leer("historia.csv")
    assert len(regiones) == 16
    for reg in regiones:
        d, b, q, n = map(int, (reg[c] for c in ("cifras", "region", "q0", "filas")))
        matriz = np.zeros((n, 160), bool)
        for x in posiciones:
            if (int(x["cifras"]), int(x["region"])) == (d, b):
                matriz[int(x["fila"]), IND[int(x["resto"])]] = True
        assert matriz.sum() == int(reg["certificados"])
        yield d, b, q, matriz


def buscar(d, q, metodo, historia, modelo, primos):
    inicio = perf_counter_ns()
    x = 400*q*LIMITES[d]
    if metodo == "proth":
        e, f, _, _ = parametros(*PROTH, d)
        k = (x-1)//f+1
        k += 1-k % 2
        p = 2
    else:
        e, f, _, _ = parametros(3, 0, d)
        k, p = 400*q, 3
    n0 = k*f+1
    assert n0 > x and k+2*LIMITE < f
    tiempo_modelo = 0
    if metodo == "conjunto":
        t = perf_counter_ns()
        # Solo llegan las 18 filas ya cerradas. La prioridad no cambia en la consulta.
        z = puntuar(historia, modelo)[0]
        prioridades = np.zeros(200)
        prioridades[IND[1::2] >= 0] = -z
        prioridades = prioridades.tolist()
        tiempo_modelo = perf_counter_ns()-t
    intentos = 0
    for lote in tamiz(n0, 2*f, primos, LOTE, LIMITE):
        if metodo == "conjunto":
            t = perf_counter_ns()
            lote.sort(key=lambda j: prioridades[j % 200])
            tiempo_modelo += perf_counter_ns()-t
        for j in lote:
            n = fmpz(n0+2*j*f)
            intentos += 1
            t = perf_counter_ns()
            testigo = probar(n, [p])
            if testigo:
                fin = perf_counter_ns()
                return ["primo", e, k+2*j, j+1, intentos, testigo[0], tiempo_modelo,
                        t-inicio, fin-t, fin-inicio]
    return ["agotada", e, "", "", intentos, "", tiempo_modelo, perf_counter_ns()-inicio, 0, ""]


def predicciones(d, q, historia, modelo, primos):
    f = LIMITES[d]
    opciones = []
    for lote in tamiz(400*q*f+1, 2*f, primos, 4000, LIMITE):
        opciones.extend(lote)
        if len(opciones) >= 4096:
            break
    j = np.array(opciones)
    columnas = IND[2*(j % 200)+1]
    assert (columnas >= 0).all()
    h = round(log(400*q*f)/3)
    extra = modelo["cambio_1000"] if d == 1000 else 0
    comun = dict(modo="criba", tasa=modelo["tasa"])
    for m in (comun, modelo):
        tasas = sigmoide(puntuar(historia, m)[0]+extra)
        yield m["modo"], h, *pronosticar(j+1, tasas[columnas], h)


def main():
    modelo = entrenar()
    with Path("modelo-grandes.json").open("x") as archivo:
        json.dump(modelo, archivo, indent=2, ensure_ascii=False)
        archivo.write("\n")
    print("Ajuste", modelo["filas"], modelo["evaluados"], modelo["ajuste_ns"]/1e9, flush=True)
    rng = random.Random(441160)
    with (Path("tiempos.csv").open("x", newline="") as a, Path("saltos.csv").open("x", newline="") as b):
        w, v = (csv.writer(archivo, lineterminator="\n") for archivo in (a, b))
        w.writerow("cifras region consulta q turno metodo estado e k posicion evaluados testigo prioridad_ns busqueda_ns prueba_ns total_ns".split())
        v.writerow("cifras region consulta modelo horizonte mediana moda probabilidad real".split())
        for d, region, q0, panel in paneles():
            primos = tabla(FILTROS[d])
            for i in range(CONSULTAS[d]):
                q = q0+4*i+PASADO
                historia = panel[4*i:4*i+PASADO].copy()
                assert historia.shape == (PASADO, 160)
                pred = list(predicciones(d, q, historia, modelo, primos))
                metodos = ["creciente", "conjunto", "proth"]
                rng.shuffle(metodos)
                for turno, metodo in enumerate(metodos, 1):
                    res = buscar(d, q, metodo, historia, modelo, primos)
                    w.writerow([d, region, i+1, q, turno, metodo, *res])
                    if metodo == "creciente":
                        real = res[3]
                for fila in pred:
                    v.writerow([d, region, i+1, *fila, real])
                a.flush()
                b.flush()
            print("Región", d, region, flush=True)


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
