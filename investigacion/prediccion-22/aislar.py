"""Construcción separada del ensayo predictivo. Verificación entera de todos los casilleros."""
from math import gcd, lcm
from pathlib import Path
import csv

from geometria import peso

OBJETIVO = 3
RESTOS = [r for r in range(400) if gcd(r, 400) == 1]
DEFICIT = {r: 400 * peso(r) - r for r in RESTOS}


def numero(piso, r):
    return 400 * (piso - peso(r)) + r


def multiplo_salvo(elegido):
    return lcm(*(d for r, d in DEFICIT.items() if r != elegido))


def comprobacion(piso, objetivo=None):
    """Comprueba un divisor propio de todos salvo, a lo sumo, la posición reservada."""
    filas = []
    for r in range(400):
        n = numero(piso, r)
        assert n // 400 + peso(n % 400) == piso
        if r == objetivo:
            continue
        d = DEFICIT[r] if r in DEFICIT else gcd(n, 10)
        assert 1 < d < n and n % d == 0
        filas.append((r, d))
    assert len(filas) == 400 - int(objetivo is not None)
    return filas


def main():
    if not __debug__:
        raise SystemExit("No desactivar las comprobaciones.")
    import flint
    from flint import fmpz
    aislables = [r for r in RESTOS if gcd(DEFICIT[r], multiplo_salvo(r)) == 1]
    assert len(aislables) == 59 and OBJETIVO in aislables
    vacio = lcm(*DEFICIT.values())
    comprobacion(vacio)
    M = multiplo_salvo(OBJETIVO)
    assert gcd(400 * M, DEFICIT[OBJETIVO]) == 1
    # Se fijan la columna y el módulo antes de probar la primera posición libre.
    h = 1
    while fmpz(numero(h * M, OBJETIVO)).is_prime() != 1:
        h += 1
    piso = h * M
    n = numero(piso, OBJETIVO)
    assert n == 400 * (piso - 1) + 3 and gcd(piso, 397) == 1
    testigos = comprobacion(piso, OBJETIVO)
    assert len(testigos) == 399 and n % 400 == OBJETIVO
    with Path('aislamiento.csv').open('w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['resto', 'divisor_propio'])
        w.writerows(testigos)
    print('python-flint', flint.__version__, 'FLINT', flint.__FLINT_VERSION__)
    print('Restos que admite la construcción simple:', *aislables)
    print('Piso vacío comprobado:', vacio)
    print('Resto fijado:', OBJETIVO, '· Déficit:', DEFICIT[OBJETIVO])
    print('M:', M)
    print('Primer multiplicador con un primo:', h)
    print('Piso con único primo:', piso)
    print('Cifras del primo:', len(str(n)))
    print('Primo en guímel:', n)
    print('Otros casilleros con divisor propio verificado:', len(testigos))


if __name__ == '__main__':
    main()
