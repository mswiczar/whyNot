"""Crear primero los paneles de historia. No se emplean resultados posteriores al corte."""

import csv
import random
import sys
from pathlib import Path
from time import perf_counter_ns

from flint import fmpz

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ/"combinaciones-tiempo"))
from medir import LIMITES, probar, tabla

EXP = {299: 600, 1000: 2040}
CONSULTAS = {299: 32, 1000: 6}
PASADO = 18
FILTROS = {299: 10000, 1000: 65536}
LIMITE = 65600
LOTE = 800


def anteriores(d):
    # Centros ya usados en ensayos recientes. Una banda de guarda cubre el
    # recorrido precedente y el ensayo presente incluso en caso de agotamiento.
    xs = {10**(d-1)}
    for fuente in ("combinaciones-tiempo/tiempos", "otras-letras/emet",
                   "otras-letras/resultados", "distancias-160/busquedas",
                   "potencias-de-tres/resultados"):
        with (RAIZ/(fuente+".csv")).open() as archivo:
            for f in csv.DictReader(archivo):
                if int(f["cifras"]) != d:
                    continue
                if "inicio" in f:
                    xs.add(int(f["inicio"]))
                elif "k_inicial" in f:
                    xs.add(int(f["k_inicial"])*LIMITES[d]+1)
                elif f["base"] == "3" and f["resto"] == "3":
                    xs.add(int(f["k"])*3**int(f["exponente"])+1)
    return xs


def regiones(d):
    rng = random.Random(160160+d)
    evitar = anteriores(d)
    ancho = 9*10**(d-1)//8
    margen = 60000000 * (3**2060 if d == 1000 else LIMITES[d])
    for b in range(8):
        while True:
            x = 10**(d-1)+b*ancho+rng.randrange(ancho//10, 9*ancho//10)
            q = x//(400*LIMITES[d])
            n = 400*q*LIMITES[d]
            if all(abs(n-y) > margen for y in evitar):
                evitar.add(n)
                yield b+1, q
                break


def tamiz(n0, paso, primos, tam, limite):
    reglas = [(p, (-n0 % p)*pow(m, -1, p) % p) for p in primos if (m := paso % p)]
    for off in range(0, limite, tam):
        largo = min(tam, limite-off)
        vivos = bytearray([1])*largo
        for p, r in reglas:
            j = (r-off) % p
            if j < largo:
                vivos[j::p] = bytes(1+(largo-1-j)//p)
        yield [off+j for j, flag in enumerate(vivos) if flag]


def panel(d, q, primos):
    t0 = perf_counter_ns()
    f = LIMITES[d]
    filas = PASADO+4*(CONSULTAS[d]-1)
    k0 = 400*q
    assert k0+400*filas+2*LIMITE < f and (k0+400*filas+2*LIMITE)*f+1 < 10**d
    registro, evaluados = [], 0
    for lote in tamiz(k0*f+1, 2*f, primos, 4000, filas*200):
        for j in lote:
            n = fmpz((k0+2*j)*f+1)
            a = probar(n, [3])
            evaluados += 1
            if a:
                registro.append((j//200, 2*(j % 200)+1, a[0]))
    return filas, registro, evaluados, perf_counter_ns()-t0


def crear():
    with (Path("regiones.csv").open("x", newline="") as reg,
          Path("historia.csv").open("x", newline="") as hist):
        w, h = (csv.writer(f, lineterminator="\n") for f in (reg, hist))
        w.writerow("cifras region q0 filas evaluados certificados tiempo_ns".split())
        h.writerow("cifras region fila resto testigo".split())
        for d in EXP:
            primos = tabla(FILTROS[d])
            for b, q in regiones(d):
                filas, datos, n, ns = panel(d, q, primos)
                w.writerow([d, b, q, filas, n, len(datos), ns])
                h.writerows([d, b, *x] for x in datos)
                reg.flush()
                hist.flush()
                print(d, b, "primos", len(datos), "segundos", round(ns/1e9, 2), flush=True)


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    crear()
