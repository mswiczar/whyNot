"""Reconstruye el ensayo y valida cada prueba únicamente con enteros de Python."""

import csv
import random
import sys
from collections import defaultdict
from itertools import combinations_with_replacement
from math import gcd, isqrt
from pathlib import Path

V = [*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400]
SUMAS = {sum(c) for l in (1, 2, 3) for c in combinations_with_replacement(V, l)}
TRAMOS = {("barrido", 299): 16, ("seleccion", 299): 64,
          ("reserva", 299): 256, ("reserva", 1000): 48}
TOPE = {299: 3**600, 1000: 3**2040}
PROTH, LIBRE = (2, -1), (3, 0)
COLUMNAS = [(3, r) for r in range(1, 400) if gcd(r, 400) == 1]


def inicio_tramos(d, cantidad):
    rng = random.Random(220400+d+cantidad)
    ancho = (10**d-10**(d-1))//cantidad
    comienzos = [rng.randrange(x, x+ancho) for x in
                 (10**(d-1)+ancho*j for j in range(cantidad))]
    rng.shuffle(comienzos)
    return comienzos


def potencia(b, d):
    f = b
    while f*b <= TOPE[d]:
        f *= b
    return f


def distintas(series):
    resultado = []
    vistos = set()
    for b, r in series:
        potencias = tuple(potencia(b, d) for d in TOPE)
        clave = (potencias, r)
        if r == 1 and all(f % 400 == 0 for f in potencias):
            clave = (potencias, 0)
        if clave not in vistos:
            vistos.add(clave)
            resultado.append((b, r))
    return resultado


def certificar(n, f, primos, testigos):
    assert len(primos) == len(set(primos)) == len(testigos) > 0
    g = 1
    for p, a in zip(primos, testigos):
        assert 2 <= p <= 1200 and all(p % j for j in range(2, isqrt(p)+1))
        assert f % p == 0 and 2 <= a <= 256
        while f % p == 0:
            g *= p
            f //= p
        z = pow(a, (n-1)//p, n)
        assert pow(z, p, n) == 1 and gcd(z-1, n) == 1
    assert (n-1) % g == 0 and g*g > n


def validar(fila, desde):
    d, b, r, e, k, j, intentos = [int(fila[c]) for c in
                                  "cifras base resto exponente k posiciones evaluados".split()]
    f = b**e
    n = k*f+1
    assert f <= TOPE[d] < f*b
    assert 0 < k < f and 10**(d-1) <= desde <= n < 10**d
    if r > 0:
        assert n % 400 == r and gcd(r, 400) == 1
        paso = 400*f//gcd(f, 400)
    elif r == 0:
        paso = f if f % 2 == 0 else 2*f
    else:
        assert b == 2 and r == -1 and k % 2 == 1
        paso = 2*f
    assert n % 2 == 1 and j == 1+(n-desde)//paso and 1 <= intentos <= j <= 65536
    assert int(fila["total_ns"]) == int(fila["prueba_ns"])+int(fila["busqueda_ns"])
    assert all(int(fila[c]) > 0 for c in ("busqueda_ns", "prueba_ns", "cpu_ns"))
    certificar(n, f, *[list(map(int, fila[c].split())) for c in ("primos", "testigos")])
    return n


def main():
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    tramos = {g: inicio_tramos(g[1], cantidad) for g, cantidad in TRAMOS.items()}
    for d in TOPE:
        xs = sorted(x for g in tramos if g[1] == d for x in tramos[g])
        assert all(y-x > 65537*400*TOPE[d] for x, y in zip(xs, xs[1:]+[10**d]))
    series = distintas(COLUMNAS + [(b, b % 400 if gcd(b, 400) == 1 else 1)
                                  for b in sorted(SUMAS) if b > 1])
    filas = defaultdict(lambda: defaultdict(dict))
    turnos = defaultdict(list)
    with Path("tiempos.csv").open(encoding="utf8") as archivo:
        for fila in csv.DictReader(archivo):
            g = fila["fase"], int(fila["cifras"])
            s = int(fila["base"]), int(fila["resto"])
            i = int(fila["tramo"])
            assert i not in filas[g][s]
            filas[g][s][i] = fila
            turnos[g, i].append(int(fila["turno"]))
    assert filas.keys() == TRAMOS.keys()
    controles = [PROTH, LIBRE]
    assert set(filas["barrido", 299]) == set(series+controles)
    def ranking(fase, candidatos):
        resultados = filas[fase, 299]
        return [s for t, s in sorted((sum(int(f["total_ns"]) for f in resultados[s].values()), s)
                                     for s in candidatos if all(f["estado"] == "primo"
                                     for f in resultados[s].values()))]
    pasan = ranking("barrido", COLUMNAS)[:8] + ranking("barrido", set(series)-set(COLUMNAS))[:8]
    assert set(filas["seleccion", 299]) == set(pasan+controles)
    ganadora = ranking("seleccion", pasan)[0]
    reserva = distintas([ganadora, *controles, (ganadora[0], 0), (3, 3), (3, 7)])
    for d in TOPE:
        assert set(filas["reserva", d]) == set(reserva)
    print("Series y selección verificadas", len(series), ganadora, flush=True)
    verificadas = fallos = 0
    ejemplos = []
    for g, cantidad in TRAMOS.items():
        for i in range(1, cantidad+1):
            assert sorted(turnos[g, i]) == list(range(1, 1+len(filas[g])))
        for s, casos in filas[g].items():
            assert sorted(casos) == list(range(1, cantidad+1))
            for i, fila in casos.items():
                if fila["estado"] != "primo":
                    fallos += 1
                    continue
                n = validar(fila, tramos[g][i-1])
                verificadas += 1
                if g == ("reserva", 1000) and i == 1:
                    ejemplos.append([s == ganadora, *s, fila["exponente"], fila["k"],
                                     fila["primos"], fila["testigos"], n])
        print(g, verificadas, "certificados acumulados,", fallos, "fallos", flush=True)
    with Path("ejemplos-1000.csv").open("w", encoding="utf8", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow("finalista base resto exponente k primos testigos numero".split())
        w.writerows(ejemplos)


if __name__ == "__main__":
    main()
