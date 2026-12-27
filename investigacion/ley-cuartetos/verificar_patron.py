"""Prueba finita del primer filtro que rompe 3(L-1). Python 3.9+, solo lectura."""
from csv import DictReader
from itertools import accumulate
from math import gcd, isqrt, prod
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
LETRAS = (*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400)
FINALES = (1, 3, 7, 9)
FILTROS = (3, 7, 11, 13, 17, 19)


def filas(archivo):
    with (RAIZ / archivo).open(encoding="utf-8") as f:
        return list(DictReader(f))


def indices(largo):
    """Índices j de las bases 10j."""
    if largo == 1:
        return [0]
    h, a = (largo + 8) // 10, 40 * (largo - 2)
    return [*range(h, a + 11), a + 20, a + 30, a + 40]


def decenas(n):
    """Bits encendidos en 0, 10, ..., 10(n-1) por suma geométrica."""
    return ((1 << (10 * n)) - 1) // 1023


def verificar_bases(tope):
    # Bit i encendido si la suma i se logra con exactamente la longitud actual.
    sumas = 1
    multiplos = decenas(40 * tope + 1)
    for largo in range(1, tope + 1):
        previas, sumas = sumas, 0
        for valor in LETRAS:
            sumas |= previas << valor
        conjunto = multiplos
        for r in FINALES:
            conjunto &= sumas >> r
        assert conjunto == (previas & multiplos) == ((sumas >> 1) & multiplos)
        if largo == 1:
            assert conjunto == 1
            continue
        h, a = (largo + 8) // 10, 40 * (largo - 2)
        esperado = decenas(a + 11) - decenas(h)
        for extra in (20, 30, 40):
            esperado |= 1 << (10 * (a + extra))
        assert conjunto == esperado, largo
        assert bin(conjunto).count("1") == 40 * largo - 66 - h
    print("Bases, cuatro finales y escritura común verificados hasta L =", tope)


def ciclo(p):
    """Un bit por índice j admisible al cribar hasta el primo p."""
    primos = [q for q in FILTROS if q <= p]
    periodo = prod(primos)
    assert gcd(40, periodo) == 1
    x = bytearray([1]) * periodo
    for q in primos:
        for r in FINALES:
            inicio = (-r * pow(10, -1, q)) % q
            x[inicio::q] = bytes(periodo // q)
    return x


def ventana(x, t):
    """Máximo y primer índice que lo alcanza. Permite más de una vuelta."""
    m = len(x)
    vueltas, resto = divmod(t, m)
    prefijo = [0, *accumulate(x + x)]
    maxima, inicio = max((prefijo[i + resto] - prefijo[i], -i) for i in range(m))
    return vueltas * sum(x) + maxima, -inicio


def verificar_ventanas():
    x, y = ciclo(11), ciclo(13)
    assert (len(x), sum(x)) == (231, 21)
    assert (len(y), sum(y)) == (3003, 189)
    for z in (x, y):
        for i, bit in enumerate(z):
            assert bit == all(gcd(10*i + r, len(z)) == 1 for r in FINALES)
    assert ventana(y, 240) == (18, 548)
    print("W(240) = 18. Primer inicio que lo alcanza, j = 548.")
    for largo, cota in enumerate((17, 19, 22, 24, 27, 29), start=7):
        t = 40 * (largo - 2) + 10
        w, inicio = ventana(y, t)
        assert w + 1 == cota < 3 * (largo - 1)
        print(f"L={largo}, W({t})={w}, primer inicio {inicio}, cota {cota}")


def maximo_periodo(x, largo):
    """Prueba todas las traslaciones. Incluye las tres bases aisladas."""
    if largo == 1:
        return max(x)
    m = len(x)
    h, a = (largo + 8) // 10, 40 * (largo - 2)
    ancho = a + 11 - h
    # Extender el ciclo lo justo para cruzar el final sin aritmética modular.
    fin = m + a + 40
    z = (x * ((fin + m - 1) // m))[:fin]
    parcial = sum(z[h:h + ancho])
    mejor = 0
    for i in range(m):
        j = i + a
        valor = parcial + z[j + 20] + z[j + 30] + z[j + 40]
        if valor > mejor:
            mejor = valor
        parcial += z[i + h + ancho] - z[i + h]
    return mejor


def contrastar():
    resumen = {int(f["L"]): f for f in filas("resumen.csv")}
    registro = {(int(f["L"]), int(f["primo"])): int(f["despues"])
                for f in filas("recorrido.csv")}
    assert set(resumen) == set(range(1, 16))
    for largo, f in resumen.items():
        assert int(f["bases"]) == len(indices(largo))
    for p in FILTROS:
        x = ciclo(p)
        for largo in resumen:
            if (largo, p) not in registro or (p > 13 and largo > 6):
                continue
            assert maximo_periodo(x, largo) == registro[largo, p], (largo, p)
    for largo in range(2, 16):
        objetivo = 3 * (largo - 1)
        primero = next((p for p in FILTROS if registro.get((largo, p), objetivo) < objetivo), None)
        assert primero == (None if largo <= 4 else 19 if largo == 5 else 17 if largo == 6 else 13)
    # Los tres objetivos iniciales se alcanzan a nivel modular. Verificar
    # una familia concreta para cada longitud sin usar el buscador del censo.
    for largo, bases in [(2, [60, 90, 300]), (3, [80, 200, 290, 380, 410, 800]),
                         (4, [30, 60, 150, 450, 480, 690, 780, 870, 1200])]:
        assert len(set(bases)) == 3 * (largo - 1) == int(resumen[largo]["maximo_modular"])
        assert set(bases) <= {10*j for j in indices(largo)}
        for p in range(2, 4 * len(bases) + 1):
            if all(p % d for d in range(2, isqrt(p) + 1)):
                assert len({(b + r) % p for b in bases for r in FINALES}) < p
    print("Primeros cortes y censo de L=1 a 15 sin diferencias.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O para conservar las comprobaciones.")
    verificar_bases(500)
    verificar_ventanas()
    contrastar()
