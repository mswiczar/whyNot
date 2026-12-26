"""Pruebas puntuales de la letra móvil. Con --csv imprime cada combinación."""
import csv
import sys
from collections import Counter
from itertools import product
from math import isqrt

from comprobar import U, block, change


def divisor(n):
    for p in range(2, isqrt(n) + 1):
        if n % p == 0:
            return p
    return None


def construir(valor=1, segunda=None):
    """El primer bloque solo se utiliza en el ensayo a trece cifras."""
    filas = []
    for d, c, b, a in product((0, 1), repeat=4):
        bloques = (
            int(segunda == "nuevo"),
            valor*d + int(segunda == "opuesto")*(1-d),
            823 + 6*a + 70*b + 100*c,
            250 + valor*(1-d) + int(segunda == "opuesto")*d - 30*b - 200*c,
            199 - 6*a - 40*b + 100*c,
        )
        assert all(0 <= x < 1000 for x in bloques)
        n = sum(x * 1000**i for i, x in enumerate(reversed(bloques)))
        filas.append((n, tuple(map(block, bloques))))
    return filas


def comprobar(filas, esperado, distintos):
    assert len({n for n, _ in filas}) == distintos
    assert all(Counter("".join(letras)) == Counter(esperado) for _, letras in filas)
    for eje in (1, 2, 4, 8):
        cambios = {change(filas[i][1], filas[i + eje][1])
                   for i in range(16) if not i & eje}
        assert len(cambios) == 1
        assert bool(next(iter(cambios))) == (eje != 8 or distintos == 16)
    return {n: divisor(n) for n in dict(filas)}


def exportar():
    out = csv.writer(sys.stdout, lineterminator="\n")
    out.writerow(["ensayo", "valor_movil", "a", "b", "c", "d", "numero",
                  "letras", "primo", "menor_divisor", "cociente"])
    casos = [("sustitucion", q, None) for q in range(1, 10)]
    casos += [("dos_extremos", 1, "opuesto"), ("quinto_bloque", 1, "nuevo")]
    for nombre, q, segunda in casos:
        filas = construir(q, segunda)
        firma = "גטכנצקרתת" + U[q] + ("א" if segunda else "")
        factores = comprobar(filas, firma, 8 if segunda == "opuesto" else 16)
        for i, (n, letras) in enumerate(filas):
            p = factores[n]
            out.writerow([nombre, q, *((i >> j) & 1 for j in range(4)), n,
                          "".join(sorted("".join(letras))), int(p is None),
                          p or "", n // p if p else ""])


def main():
    otros = "גטכנצקרתת"
    print("Letra | valor | primos con D=0 | primos con D=1 | total")
    for q in range(1, 10):
        filas = construir(q)
        d = comprobar(filas, otros + U[q], 16)
        numeros = [n for n, _ in filas]
        assert numeros[0] == 823250199 + 1000*q
        assert all(numeros[i+8] - numeros[i] == 999999000*q for i in range(8))
        antes, despues = (sum(d[n] is None for n in grupo)
                          for grupo in (numeros[:8], numeros[8:]))
        print(U[q], q, antes, despues, antes+despues, sep=" | ")
        if q == 3:
            assert all(n % 3 == 0 for n in numeros)
        if q == 7:
            assert [n for n in numeros if d[n] is None] == [823257199]

    opuestos = comprobar(construir(segunda="opuesto"), otros+"אא", 8)
    print("Dos álef en los dos bloques del eje D")
    for n, p in opuestos.items():
        assert p is not None
        print(f"{n} = {p} × {n//p}")

    quinto = comprobar(construir(segunda="nuevo"), otros+"אא", 16)
    primos = [n for n, p in quinto.items() if p is None]
    print("Segunda álef fija en un quinto bloque. Primos", primos)
    assert len(primos) == 4


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Ejecutá sin -O ni PYTHONOPTIMIZE.")
    if sys.argv[1:] == ["--csv"]:
        exportar()
    elif not sys.argv[1:]:
        main()
    else:
        raise SystemExit("Uso: python3 -B variantes.py [--csv]")
