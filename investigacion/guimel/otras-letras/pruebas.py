"""Repetir solo la certificación de los mismos candidatos de emet.csv."""

import csv
import random
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean, median
from time import perf_counter_ns

from comparar import certificar, fmpz
from analizar import comparar, TRAMOS


def casos():
    grupos = defaultdict(dict)
    with Path("emet.csv").open(encoding="utf8", newline="") as archivo:
        for fila in csv.DictReader(archivo):
            d, i, b, r, e, k, t = (int(fila[c]) for c in
                                    "cifras tramo base resto exponente k busqueda_ns".split())
            if (b, r) == (3, 41):
                continue
            nombre = {3: "guimel", 41: "41" if r else "41-libre", 441: "441"}[b]
            n = fmpz(k*b**e+1)
            testigos = [int(a) for a in fila["testigos"].split()]
            grupos[d, i][nombre] = (n, b, e, testigos, t)
            if b == 441:
                assert 7**(4*e) > n
                grupos[d, i]["441-solo7"] = (n, 7, 2*e, [testigos[1]], t)
    assert set(grupos) == {(d, i) for d in (299, 1000) for i in range(1, 1+TRAMOS["emet", d])}
    return grupos


def ejecutar(ruta):
    rng = random.Random(441)
    grupos = casos()
    with ruta.open("x", encoding="utf8", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow("cifras tramo vuelta turno variante prueba_ns busqueda_original_ns".split())
        for (d, i), variantes in sorted(grupos.items()):
            assert len(variantes) == 5
            if i == 1:
                for n, b, e, _, _ in variantes.values():
                    certificar(n, b, b**e)
            orden = sorted(variantes)
            for par in range(3):
                rng.shuffle(orden)
                for j, lista in enumerate((orden, orden[::-1])):
                    for turno, nombre in enumerate(lista, 1):
                        n, b, e, esperados, busqueda = variantes[nombre]
                        t0 = perf_counter_ns()
                        _, testigos = certificar(n, b, b**e)
                        tiempo = perf_counter_ns()-t0
                        assert testigos == esperados
                        w.writerow([d, i, 2*par+j+1, turno, nombre, tiempo, busqueda])


def informe(ruta):
    mediciones = defaultdict(list)
    with ruta.open(encoding="utf8", newline="") as archivo:
        for fila in csv.DictReader(archivo):
            mediciones[int(fila["cifras"]), int(fila["tramo"]), fila["variante"]].append(fila)
    for d in (299, 1000):
        datos = defaultdict(list)
        for (digitos, i, nombre), filas in sorted(mediciones.items()):
            if d != digitos:
                continue
            assert [int(f["vuelta"]) for f in filas] == list(range(1, 7))
            assert all(int(filas[j]["turno"])+int(filas[j+1]["turno"]) == 6 for j in (0, 2, 4))
            t = median(int(f["prueba_ns"]) for f in filas)
            datos[nombre].append(dict(prueba=t, estimado=t+int(filas[0]["busqueda_original_ns"])))
        assert len(datos) == 5
        for nombre, filas in sorted(datos.items()):
            assert len(filas) == TRAMOS["emet", d]
            print(d, nombre, "prueba media y mediana, total estimado medio (ms)",
                  *(round(fn(f[c] for f in filas)/1e6, 5) for fn, c in
                    [(mean, "prueba"), (median, "prueba"), (mean, "estimado")]))
        for a, b in [("441", "441-solo7"), ("guimel", "41"), ("guimel", "441-solo7")]:
            print(d, a, "/", b, "prueba", comparar(datos[a], datos[b], "prueba"))


if __name__ == "__main__":
    if not __debug__ or sys.argv[1:] not in ([], ["--leer"]):
        sys.exit("Usar Python sin -O. Para resumir un CSV existente agregar --leer")
    ruta = Path("pruebas.csv")
    if not sys.argv[1:]:
        ejecutar(ruta)
    informe(ruta)
