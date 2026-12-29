"""Escrituras mínimas de los primos y controles comparables. Python 3.9+."""

import argparse
from collections import Counter, defaultdict
from itertools import combinations
from math import gcd, isqrt

from angulos import angulo, decimal, dimension, espectro, medir, producto
from verificar import BASE, VALORES, criba, formas, minimo, texto_csv


def vectores(n, extra=0):
    return [tuple(x.count(v) for v in VALORES) for x in formas(n, minimo(n) + extra)]


def firma(puntos):
    # Si las columnas completas coinciden al ordenarlas, existe una misma
    # permutación de ejes que lleva la primera figura a la segunda.
    return tuple(sorted(zip(*puntos)))


def compacta(letras):
    return "+".join(str(v) if c == 1 else f"{c}×{v}" for v, c in Counter(letras).items())


def estudio():
    espectro()  # también verifica los mínimos y su multiplicidad hasta 3.999
    primo = criba(47999)
    controles = defaultdict(list)
    for n in range(4, 48000):
        if not primo[n] and gcd(n, 30) == 1:
            controles[firma(vectores(n))].append(n)
    candidatos = [["primo", "minimo", "escrituras", "dimension_afin", "pares", "pares_90",
                   "grados_min", "grados_max", "d2_distintas", "ejemplo_compuesto_misma_figura"]]
    ortogonales = []
    cuadrados = Counter()
    pares = [["primo", "a", "b", "producto_interno", "norma_a_2", "norma_b_2",
              "grados", "distancia_2", "escritura_a", "escritura_b"]]
    for n in range(2, 48000):
        if not primo[n]:
            continue
        assert all(n % d for d in range(2, isqrt(n)+1))
        puntos = vectores(n)
        assert all(sum(x) == minimo(n) and producto(x, VALORES) == n for x in puntos)
        firmas = controles.get(firma(puntos), [])
        dist, cos = [], []
        escrituras = formas(n, minimo(n))
        for i, j in combinations(range(len(puntos)), 2):
            x, y = puntos[i], puntos[j]
            c2, d2, *_ = medir(1, x, 1, y)
            assert (c2 == 0) == set(escrituras[i]).isdisjoint(escrituras[j])
            dist.append(d2)
            cos.append(c2)
            pares.append([n, i+1, j+1, producto(x, y), producto(x, x), producto(y, y),
                          decimal(angulo(c2)), d2, compacta(escrituras[i]), compacta(escrituras[j])])
        if 0 in cos:
            ortogonales.append(n)
        cuadrados.update(dist)
        extremos = [decimal(angulo(max(cos))), decimal(angulo(min(cos)))] if cos else ["", ""]
        candidatos.append([n, minimo(n), len(puntos), dimension(puntos), len(cos), cos.count(0),
                           *extremos, " ".join(map(str, sorted(set(dist)))), firmas[0] if firmas else ""])
    assert ortogonales == [11, 13, 17, 113, 613, 617, 911]
    assert len(candidatos) == 4947 and len(pares) == 26351
    multiples = [r for r in candidatos[1:] if r[2] > 1]
    assert len(multiples) == 2633 and sum(bool(r[-1]) for r in multiples) == 2003
    assert firma(vectores(607)) == firma(vectores(187))
    assert firma(vectores(4003)) == firma(vectores(4009))
    print("Primos con ángulos rectos en el mínimo", ortogonales)
    print("Primos por cantidad de escrituras", Counter(r[2] for r in candidatos[1:]))
    print("Distancias al cuadrado", cuadrados)
    niveles = []
    for e in range(5):
        letras = formas(4003, 11+e)
        disjuntos = [(i+1, j+1) for (i, x), (j, y) in combinations(enumerate(map(set, letras)), 2)
                     if x.isdisjoint(y)]
        niveles.append((len(letras), len(disjuntos)))
    assert niveles == [(1, 0), (5, 0), (23, 0), (130, 0), (753, 48)]
    assert (300,)*13+(100, 3) in letras and (400,)*7+(200,)*6+(2, 1) in letras
    print("4.003, escrituras y pares a 90° por capa", niveles)
    return {"primos-22.csv": candidatos, "pares-primos.csv": pares}


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Ejecutá el programa sin -O.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true")
    args = parser.parse_args()
    for nombre, filas in estudio().items():
        texto = texto_csv(filas)
        ruta = BASE / nombre
        if args.generar:
            ruta.write_text(texto, encoding="utf-8")
        assert ruta.read_text(encoding="utf-8") == texto
        print(nombre, len(filas)-1, "filas verificadas")
