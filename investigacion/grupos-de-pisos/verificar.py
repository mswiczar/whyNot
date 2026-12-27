"""Contraste de las franjas con recuentos directos y una criba independiente."""

from argparse import ArgumentParser
from math import isqrt
from pathlib import Path
import csv

from franjas import LETRAS, acumulado, es_primo, franjas

PESOS = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90,
         100, 200, 300, 400)
LIMITE = 10_000


def criba(limite):
    primo = bytearray([1]) * (limite + 1)
    primo[:2] = bytes(2)
    for p in range(2, isqrt(limite) + 1):
        if primo[p]:
            primo[p*p::p] = bytes(1 + (limite - p*p) // p)
    return primo


def recuento(limite):
    """Una fila por longitud L. v[d] cuenta palabras de valor L+d."""
    ancho = isqrt(limite)
    v = [1] + [0] * ancho
    sumas = [[0] * max(0, isqrt(n).bit_length() - 1) for n in range(limite + 1)]
    pisos = 0
    for longitud in range(1, limite + 1):
        # La última letra vale a e incrementa el exceso en a-1.
        v = [sum(v[d + 1 - a] for a in PESOS if a <= d + 1)
             for d in range(ancho + 1)]
        for d in range(2, min(ancho, limite - longitud) + 1):
            n = longitud + d
            if d*d > n:
                break
            peso, resto = divmod(n * v[d], longitud)
            assert resto == 0
            sumas[n][d.bit_length() - 2] += peso
            pisos += 1
    return sumas, pisos


def comprobar_censo():
    sumas, pisos = recuento(LIMITE)
    primos = criba(LIMITE)
    cancelaciones = []
    cantidad = 0
    for n in range(2, LIMITE + 1):
        grupos = list(franjas(n))
        esperados = [s % n for s in sumas[n]]
        assert [r for _, _, r in grupos] == esperados, n
        distancias = [d for a, b, _ in grupos for d in range(a, b + 1)]
        assert distancias == list(range(2, isqrt(n) + 1))
        assert len(grupos) == (n.bit_length() - 1) // 2
        assert (not any(esperados)) == bool(primos[n]), n
        if not primos[n] and sum(esperados) % n == 0:
            cancelaciones.append(n)
        cantidad += len(grupos)
    assert pisos == sum(isqrt(n) - 1 for n in range(2, LIMITE + 1))
    assert cancelaciones[:2] == [22, 51]
    print('Intervalo de 2 a', LIMITE)
    print('Primos', sum(primos), '· compuestos', LIMITE - 1 - sum(primos))
    print('Pisos contados directamente', pisos, '· franjas contrastadas', cantidad)
    print('Diferencias frente al recuento y la criba', 0)
    print('Compuestos que pasan al fusionar todas las franjas', len(cancelaciones))
    print('Primeros diez', *cancelaciones[:10])


def comprobar_bordes():
    assert PESOS == LETRAS
    assert not any(es_primo(n) for n in (-2, 0, 1))
    assert all(es_primo(n) for n in (2, 3, 7, 47, 53, 1201))
    assert list(franjas(4)) == [(2, 2, 2)]
    assert list(franjas(12)) == [(2, 3, 10)]
    assert list(franjas(51)) == [(2, 3, 17), (4, 7, 34)]
    assert list(franjas(121))[-1] == (8, 11, 11)
    for n in (2, 3, 4, 45, 49, 51, 121):
        assert acumulado(n, 0) == acumulado(n, 1) == 1
    # Contraste exacto de los acumulados de todo el rango, incluso grados
    # a ambos lados de la aparición de tav (incremento 399).
    for n in (399, 400, 401, 402, 411, 513):
        fila = [1] + [0] * n
        suma = 0
        for longitud in range(1, n + 1):
            fila = [sum(fila[i - a] for a in PESOS if a <= i) for i in range(n + 1)]
            peso, resto = divmod(n * fila[n], longitud)
            assert resto == 0
            suma += peso
        assert acumulado(n, n - 1) == suma % n
    print('Bordes, alfabeto y acumulados completos verificados')


def comprobar_excepciones():
    ruta = Path(__file__).with_name('tres-clases') / 'excepciones_anteriores.csv'
    with ruta.open(encoding='utf8') as f:
        filas = list(csv.DictReader(f))
    assert len(filas) == 10
    for fila in filas:
        n = int(fila['n'])
        assert sum(int(fila[f'grupo_{j}']) for j in range(3)) % n == 1
        assert not es_primo(n)
    print('Excepciones de la suma global detectadas', len(filas))


def comprobar_nueve_cifras():
    n = 999_999_937
    grupos = list(franjas(n))
    assert len(grupos) == 14 and grupos[-1][1] == 31_622
    assert all(r == 0 for _, _, r in grupos)
    # Referencia independiente solo en el verificador.
    assert all(n % d for d in range(2, isqrt(n) + 1))
    print('Primo de nueve cifras', n, '· 14 franjas nulas')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O para activar las comprobaciones.')
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--nueve-cifras', action='store_true')
    args = parser.parse_args()
    comprobar_bordes()
    comprobar_censo()
    comprobar_excepciones()
    if args.nueve_cifras:
        comprobar_nueve_cifras()
