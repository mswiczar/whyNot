"""Segundo recuento con FLINT, cortes causales y contrastes de las diagonales."""

import math
import json
from pathlib import Path

import numpy as np
from flint import fmpz

from historia import PASADO, tabla
from modelos import R, PESO, puntuar
from ordinarios import FILAS, bloque
from verificar import leer


def cortes(ps):
    ajustes = json.loads(Path("modelos-ordinarios.json").read_text())
    v, mask = bloque(10**11+10**8, ps)
    a = v[:PASADO+FILAS-1]
    for nombre, modelo in ajustes.items():
        z = puntuar(a, modelo)
        for i in [0, 77, 731, 999]:
            corto = puntuar(a[i:i+PASADO].copy(), modelo)
            assert np.allclose(corto[0], z[i], atol=1e-7, rtol=0)
    # Las tres últimas alturas completas por columna derivan de filas anteriores.
    for r, w in zip(R, PESO):
        assert 400*(-int(w))+int(r) < 0
    assert mask.shape == v.shape
    print("Puntajes reproducidos con los 18 renglones previos a cada corte")


def contar():
    ordinarios, diagonales = leer("ordinarios"), leer("diagonales")
    total = 0
    for extra in (10**8, 2*10**8):
        for b in range(20):
            inicio = 10**11+extra+500000*b
            es_primo = {n for n in range(inicio+1, inicio+400000+2000, 2)
                        if n % 5 and fmpz(n).is_prime()}
            ps = sorted(es_primo)
            m = sum(n < inicio+400000 for n in ps)
            total += m
            if extra == 10**8:
                for f in ordinarios:
                    if int(f["bloque"]) == b+1 and f["corte"] == "tras_primo":
                        assert m == int(f["casos"]) and ps[m]-ps[0] == int(f["salto"])
            else:
                origenes = [p for p in ps[:m] if 3 <= p%400 <= 397 and math.gcd((p-2)*(p+2),400) == 1]
                for f in diagonales:
                    if int(f["bloque"]) != b+1:
                        continue
                    hacia = [p+int(f["paso"]) for p in origenes]
                    assert len(hacia) == int(f["origenes"])
                    assert sum(p in es_primo for p in hacia) == int(f["primos"])
                    assert sum(math.gcd(p,PRODUCTO) == 1 for p in hacia) == int(f["sobrevivientes"])
    print("Primos de partida verificados en las dos muestras", total)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Usar sin -O")
    PRODUCTO = math.prod(tabla(97))
    cortes(tabla(math.isqrt(10**11+3*10**8)))
    contar()
