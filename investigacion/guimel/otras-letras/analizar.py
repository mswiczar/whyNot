"""Verificar los certificados y resumir las dos mediciones sin usar FLINT."""

import csv
import random
import sys
from collections import defaultdict
from math import gcd, isqrt
from pathlib import Path
from statistics import mean, median


REFERENCIA = (3, 3)
TRAMOS = {("exploracion", 299): 40, ("validacion", 299): 200,
          ("validacion", 1000): 24, ("emet", 299): 192, ("emet", 1000): 24}
TIEMPOS = ("busqueda_ns", "prueba_ns", "total_ns")


def inicio(fase, d, i):
    # Reconstruir la cota decimal de la ventana i, numerada desde 1.
    j = i - 1
    if fase == "emet":
        partes = 4 * TRAMOS[fase, d]
        punto = 4*j + 1
    elif d == 1000:
        partes, punto = 48, 2*j + 1
    else:
        partes = 480
        punto = 12*j + 1 if fase == "exploracion" else 12*(j//5) + 2*(j % 5) + 3
    return (partes + 9*punto) * 10**(d-1) // partes


def divisores_primos(b):
    for p in range(2, isqrt(b)+1):
        if b % p == 0:
            yield p
            while b % p == 0:
                b //= p
    if b > 1:
        yield b


def revisar(fila):
    d, b, r = (fila[c] for c in ("cifras", "base", "resto"))
    e, k = fila["exponente"], fila["k"]
    f = b**e
    n = k*f + 1
    salto = {2: 6, 3: 2, 7: 4, 10: 2, 20: 2}.get(b, 1)
    assert e % salto == 0
    assert f <= 3**{299: 600, 1000: 2060}[d] < b**(e+salto)
    assert 0 < k < f and f*f > n and len(str(n)) == d
    if r:
        assert k % 400 == r-1 and n % 400 == r
    else:
        assert k % 2 == (b == 2)
    desde = inicio(fila["fase"], d, fila["tramo"])
    paso = f*(400 if r else 2)
    assert n >= desde and fila["posiciones"] == 1 + (n-desde)//paso
    assert 1 <= fila["probables_evaluados"] <= fila["posiciones"] <= 65536
    assert fila["total_ns"] == fila["busqueda_ns"] + fila["prueba_ns"]
    assert min(fila[c] for c in TIEMPOS) > 0
    factores = list(divisores_primos(b))
    testigos = list(map(int, fila["testigos"].split()))
    assert len(testigos) == len(factores) > 0
    for p, a in zip(factores, testigos):
        assert 2 <= a <= 128
        z = pow(a, (n-1)//p, n)
        assert pow(z, p, n) == 1 and gcd(z-1, n) == 1
    return desde, n


def leer():
    grupos = defaultdict(lambda: defaultdict(dict))
    ventanas = defaultdict(list)
    turnos = defaultdict(list)
    for nombre in ("resultados.csv", "emet.csv"):
        with Path(nombre).open(encoding="utf8", newline="") as archivo:
            for fila in csv.DictReader(archivo):
                for c in fila.keys() - {"fase", "testigos"}:
                    fila[c] = int(fila[c])
                fase, d = grupo = fila["fase"], fila["cifras"]
                assert (fase == "emet") == (nombre == "emet.csv")
                serie = fila["base"], fila["resto"]
                i = fila["tramo"]
                assert i not in grupos[grupo][serie]
                grupos[grupo][serie][i] = fila
                turnos[grupo, i].append(fila["turno"])
                ventanas[d, serie].append(revisar(fila))
    for lista in ventanas.values():
        lista.sort()
        assert all(n < siguiente for (_, n), (siguiente, _) in zip(lista, lista[1:]))
    assert grupos.keys() == TRAMOS.keys()
    for grupo, cantidad in TRAMOS.items():
        for serie, filas in grupos[grupo].items():
            assert sorted(filas) == list(range(1, cantidad+1))
            grupos[grupo][serie] = [filas[i] for i in range(1, cantidad+1)]
        for i in range(1, cantidad+1):
            assert sorted(turnos[grupo, i]) == list(range(1, 1+len(grupos[grupo])))
    exploracion = grupos["exploracion", 299]
    bases = (2, 3, 5, 6, 7, 10, 20, 30, 40, 50, 60, 70, 80, 90, 200, 300)
    controles = {(2, 0), (3, 0)}
    series = {(b, 1) for b in bases} | {(b, r) for b in (3, 7) for r in (3, 7, 9)}
    assert exploracion.keys() == controles | series
    finalista = min(series - {REFERENCIA}, key=lambda s: sum(f["total_ns"] for f in exploracion[s]))
    for d in (299, 1000):
        assert grupos["validacion", d].keys() == controles | {REFERENCIA, finalista}
        assert grupos["emet", d].keys() == {REFERENCIA, (3, 41), (41, 41), (441, 41), (41, 0)}
    print("Certificados verificados", sum(map(len, ventanas.values())), "Finalista", finalista)
    return grupos


def comparar(referencia, alternativa, campo):
    pares = [(a[campo], b[campo]) for a, b in zip(referencia, alternativa)]
    victorias = sum(a > b for a, b in pares)
    razon = sum(a for a, b in pares) / sum(b for a, b in pares)
    # Las dos mediciones de un mismo inicio siempre se remuestrean juntas.
    rng = random.Random(20261229)
    razones = []
    for _ in range(10000):
        x = y = 0
        for a, b in rng.choices(pares, k=len(pares)):
            x += a
            y += b
        razones.append(x/y)
    razones.sort()
    return victorias, *(f"{x:.4f}" for x in (razon, razones[249], razones[9749]))


def resumir(grupos):
    with Path("resumen.csv").open("w", encoding="utf8", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow("fase cifras base resto exponente tramos media_busqueda_ms mediana_busqueda_ms media_prueba_ms mediana_prueba_ms media_total_ms mediana_total_ms media_evaluados solo_dos victorias_total razon_total inferior_total superior_total victorias_prueba razon_prueba inferior_prueba superior_prueba".split())
        for fase, d in TRAMOS:
            datos = grupos[fase, d]
            for (b, r), filas in sorted(datos.items()):
                resumen = [f"{fn(f[c] for f in filas)/1e6:.5f}"
                           for c in TIEMPOS for fn in (mean, median)]
                evaluados = mean(f["probables_evaluados"] for f in filas)
                dos = sum(set(f["testigos"].split()) == {"2"} for f in filas)
                medidas = [""]*8
                if (b, r) != REFERENCIA:
                    medidas = [x for c in ("total_ns", "prueba_ns")
                               for x in comparar(datos[REFERENCIA], filas, c)]
                w.writerow([fase, d, b, r, filas[0]["exponente"], len(filas), *resumen,
                            f"{evaluados:.3f}", dos, *medidas])
            if fase == "emet":
                print(d, "base 41 libre / resto 41, total",
                      comparar(datos[41, 0], datos[41, 41], "total_ns"))
    for b in (41, 441):
        fila = grupos["emet", 1000][b, 41][0]
        n = fila["k"] * b**fila["exponente"] + 1
        Path(f"emet-{b}-1000.txt").write_text(str(n)+"\n", encoding="utf8")


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Para verificar todas las condiciones, usar Python sin -O")
    resumir(leer())
