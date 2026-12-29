"""Validar matriz y saltos con primalidad exacta de FLINT para enteros de 11 cifras."""

from collections import Counter
from math import gcd

from flint import fmpz

from verificar import leer


def comprobar():
    assert __debug__
    resumen = leer("ordinarios")
    conteos = leer("transiciones")
    assert len(conteos) == 160*160 and len(resumen) == 20*11
    assert len({(f["origen"], f["destino"]) for f in conteos}) == len(conteos)
    for fase in ("pares_ajuste", "pares_prueba"):
        transiciones = Counter()
        for i in range(20):
            base = 10**10 + 300000*i + (0 if fase == "pares_ajuste" else 10**7)
            siguiente = {}
            proximo = None
            n = total = vertical = 0
            for x in range(base+239999, base-1, -2):
                if x % 5 == 0 or not fmpz(x).is_prime():
                    continue
                r = x % 400
                if x < base+200000:
                    transiciones[r, proximo % 400] += 1
                    n += 1
                    total += proximo-x
                    vertical += (siguiente[r]-x)//400
                siguiente[r], proximo = x, x
            if fase == "pares_prueba":
                filas = [f for f in resumen if int(f["bloque"]) == i+1]
                assert len(filas) == 11
                for f in filas:
                    assert int(f["comienzo"]) == base and int(f["casos"]) == n
                    assert int(f["suma_saltos"]) == (total if f["serie"] == "union" else vertical)
        for f in conteos:
            r, s = int(f["origen"]), int(f["destino"])
            assert gcd(r*s, 400) == 1
            assert transiciones[r, s] == int(f[fase])
        print(fase, sum(transiciones.values()), "transiciones comprobadas")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    comprobar()
