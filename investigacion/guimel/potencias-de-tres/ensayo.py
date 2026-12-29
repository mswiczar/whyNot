"""Búsqueda recreativa en guímel. Python 3.12 y python-flint 0.9.0."""

import argparse
import csv
import platform
from itertools import permutations
from math import isqrt
from pathlib import Path
from statistics import median
from time import perf_counter_ns

import flint
from flint import fmpz


def criba(limite):
    valido = bytearray([1]) * (limite + 1)
    for p in range(2, isqrt(limite) + 1):
        if valido[p]:
            valido[p*p::p] = bytes((limite - p*p)//p + 1)
    return [p for p in range(2, limite+1) if valido[p]]


def buscar(desde, inicio, paso, primos):
    # Igual tamiz de progresiones para las tres familias.
    n = inicio + ((desde-inicio+paso-1)//paso) * paso
    assert n-paso < desde <= n and n % 400 == 3
    tam = 4096
    reglas = [(p, (-n * pow(paso, -1, p)) % p) for p in primos if paso % p]
    assert all(n % p for p in primos if paso % p == 0)
    pruebas = 0
    for off in range(0, 16 * tam, tam):
        vivos = bytearray([1])*tam
        for p, resto in reglas:
            j = (resto-off) % p
            if j < tam:
                vivos[j::p] = bytes((tam-1-j)//p + 1)
        j = vivos.find(1)
        while j >= 0:
            pruebas += 1
            candidato = fmpz(n+(off+j)*paso)
            if candidato.is_probable_prime():
                return candidato, off+j+1, pruebas
            j = vivos.find(1, j+1)
    raise RuntimeError("Ventana agotada antes de hallar un candidato")


def testigo(n, potencia):
    # Pocklington para N = K * 3^e + 1, con K < 3^e. Ver ref. [1] del informe.
    k, r = divmod(n-1, potencia)
    assert r == 0 and 0 < k < potencia
    for a in range(2, 34):
        z = pow(fmpz(a), (n-1)//3, n)
        if z**3 % n == 1 and (z-1).gcd(n) == 1:
            return a
    raise RuntimeError("Prueba inconclusa, no clasificar como compuesto")


def ms(t):
    return round(t / 1_000_000, 6)


def ensayo(cifras, e, i, desde, nombre, primos):
    t = perf_counter_ns()
    if nombre == "guimel":
        inicio, paso = 3, 400
    elif nombre == "control":
        inicio, paso = 403, 1200
    else:
        f = 3**e
        assert e % 20 == 0 and f % 400 == 1
        inicio, paso = 2*f+1, 400*f
    n, visitados, pruebas = buscar(desde, inicio, paso, primos)
    t1 = perf_counter_ns()
    a = testigo(n, f) if nombre == "potencia" else ""
    t2 = perf_counter_ns()
    assert n.is_prime() == 1
    t3 = perf_counter_ns()
    assert len(str(n)) == cifras and n % 400 == 3
    k = int((n-1)//f) if a else ""
    if a:
        assert k % 400 == 2
    return dict(cifras=cifras, tramo=i, serie=nombre, inicio=desde, posiciones=visitados,
                pruebas_probables=pruebas, busqueda_ms=ms(t1-t), flint_ms=ms(t3-t2),
                pocklington_ms=ms(t2-t1) if a else "", total_flint_ms=ms(t1-t+t3-t2),
                total_pocklington_ms=ms(t2-t) if a else "", exponente=e if a else "",
                coeficiente=k, testigo=a, primo=str(n))


def main():
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("salida", type=Path, help="CSV nuevo con los resultados")
    args = parser.parse_args()
    print(platform.python_version(), platform.system(), platform.machine(),
          flint.__version__, flint.__FLINT_VERSION__)
    t = perf_counter_ns()
    primos = criba(10_000)
    print("Tabla compartida (ms)", ms(perf_counter_ns()-t))
    ordenes = list(permutations(("guimel", "control", "potencia")))
    filas = []
    with args.salida.open("x", encoding="utf-8", newline="") as archivo:
        def guardar(fila):
            writer = csv.DictWriter(archivo, fieldnames=fila.keys(), lineterminator="\n")
            if not filas:
                writer.writeheader()
            writer.writerow(fila)
            filas.append(fila)
            archivo.flush()

        # El ejemplo de 1000 cifras se informa aparte del contraste a 299.
        guardar(ensayo(1000, 2080, 0, 10**999, "potencia", primos))
        for i in range(1, 25):
            desde = (25+9*i)*10**298//25
            for nombre in ordenes[(i-1) % len(ordenes)]:
                guardar(ensayo(299, 600, i, desde, nombre, primos))
            print("Tramo", i, "completo", flush=True)
    for nombre in ordenes[0]:
        grupo = [r for r in filas if r["serie"] == nombre and r["cifras"] == 299]
        for clave in ("posiciones", "pruebas_probables", "busqueda_ms", "flint_ms",
                      "pocklington_ms", "total_flint_ms", "total_pocklington_ms"):
            vals = [r[clave] for r in grupo if r[clave] != ""]
            if vals:
                print(nombre, clave, "mediana", median(vals), "suma", sum(vals))


if __name__ == "__main__":
    main()
