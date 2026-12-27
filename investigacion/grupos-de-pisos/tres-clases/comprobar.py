"""Controles de la identidad combinatoria y de la clasificación.
Python 3.9 o posterior, sin paquetes externos.
La demostración de infinitud se encuentra en DEMOSTRACION.md.
"""
from math import isqrt
from pathlib import Path
import csv

A = (*range(1, 10), *range(10, 101, 10), 200, 300, 400)
LIMITE = 2500
MUESTRA = (7, 45, 47, 49, 929, 1201, 1729, 2401)
DIR = Path(__file__).resolve().parent


def directa(tope):
    """Recuento de palabras en cada piso y peso hasta tope, en enteros."""
    v = [1] + [0] * tope
    grupos = [[0] * 3 for _ in v]
    fallos = [0] * len(v)
    for l in range(1, tope + 1):
        w = [0] * len(v)
        for a in A:
            for n in range(l + a - 1, min(tope, 400 * (l - 1) + a) + 1):
                w[n] += v[n - a]
        for n in range(l, tope + 1):
            t, r = divmod(n * w[n], l)
            assert r == 0
            grupos[n][l % 3] += t
            if n != l and w[n] % l:
                fallos[n] += 1
        v = w
    return grupos, fallos


def serie(tope):
    """Extraer z^n de Y z F'(z)/(1-Y F(z)), imponiendo Y^3=1."""
    valores = [(0, 0, 0)]
    for n in range(1, tope + 1):
        v = [0, n if n in A else 0, 0]
        for a in A:
            if a > n:
                break
            u = valores[n - a]
            for j in range(3):
                v[(j + 1) % 3] += u[j]
        valores.append(tuple(v))
    return valores


def criba(tope):
    t = bytearray([1]) * (tope + 1)
    t[:2] = bytes(2)
    for p in range(2, isqrt(tope) + 1):
        if t[p]:
            t[p*p::p] = bytes(1 + (tope - p*p) // p)
    return t


def comprobar_evaluaciones(grupos):
    # Reconstrucción por tres evaluaciones. Estos primos de prueba solo
    # sirven para verificar la interpolación. No se exige que H se escinda.
    total = 0
    for p in (7, 13, 31, 97, 1201):
        raices = [y for y in range(p) if y**3 % p == 1]
        assert len(raices) == 3
        for y in raices:
            pot = [0]
            for n in range(1, len(grupos)):
                # Identidades de Newton para X^400 - y * B(X).
                t = n if n in A else 0
                t += sum(pot[n - a] for a in A if a < n)
                pot.append(y*t % p)
                assert pot[n] == sum(c*y**j for j, c in enumerate(grupos[n])) % p
                total += 1
    return total


def main():
    if not __debug__:
        raise SystemExit('Ejecutar con comprobaciones activas, sin -O.')
    assert len(A) == len(set(A)) == 22 and min(A) == 1 and max(A) == 400
    directo, fallos = directa(LIMITE)
    grupos = serie(LIMITE)
    primos = criba(LIMITE)
    ejemplos = []
    for n in range(2, LIMITE + 1):
        assert tuple(directo[n]) == grupos[n]
        r = tuple(v % n for v in grupos[n])
        coincide = r == tuple(int(n % 3 == j) for j in range(3))
        assert (fallos[n] == 0) == bool(primos[n])
        assert coincide == bool(primos[n])  # Solo en el tramo comprobado.
        if n in MUESTRA:
            ejemplos.append((n, int(primos[n]), n % 3, *r, fallos[n]))
    assert grupos[7] == (42, 43, 42)
    assert primos[1201] and tuple(x % 1201 for x in grupos[1201]) == (0, 1, 0)
    cantidad = comprobar_evaluaciones(grupos)
    with (DIR / 'ejemplos.csv').open('w', newline='', encoding='utf8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['n', 'primo', 'n_mod_3', 'R0', 'R1', 'R2', 'pisos_con_resto'])
        w.writerows(ejemplos)
    print('Comparación directa y por serie, n de 2 a', LIMITE, 'sin discrepancias.')
    print('Evaluaciones independientes de la identidad de Newton:', cantidad)
    print('Grupos del 7 antes de reducir:', grupos[7])
    print('Primo 1.201, configuración:', tuple(r % 1201 for r in grupos[1201]))
    print('Los cálculos comprueban identidades y casos pequeños. La infinitud se deduce del teorema citado.')


if __name__ == '__main__':
    main()
