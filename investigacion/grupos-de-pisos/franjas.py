"""Primalidad por franjas de longitudes en las 22 letras. Python 3.9+."""

from argparse import ArgumentParser
from math import isqrt

LETRAS = (*range(1, 10), *range(10, 91, 10), 100, 200, 300, 400)


def limites(n):
    """Distancias d = n - L, con ambos extremos incluidos."""
    tope = isqrt(n)
    a = 2
    while a <= tope:
        yield a, min(2 * a - 1, tope)
        a *= 2


def _potencia_g(n, t):
    """G(z)^(n-t-1) módulo n, truncada en grado t, con G = F/z."""
    # Cada coeficiente de un producto está acotado por (t+1)(n-1)^2.
    # Empaquetarlo en esta cantidad de bytes evita acarreos entre grados.
    ancho = (((t + 1) * (n - 1)**2).bit_length() + 7) // 8
    longitud = (t + 1) * ancho
    mascara = (1 << (8 * longitud)) - 1

    def coeficientes(x):
        datos = (x & mascara).to_bytes(longitud, 'little')
        for i in range(0, longitud, ancho):
            yield int.from_bytes(datos[i:i + ancho], 'little') % n

    def reducir(x):
        datos = b''.join(c.to_bytes(ancho, 'little') for c in coeficientes(x))
        return int.from_bytes(datos, 'little')

    g = sum(1 << (8 * ancho * (a - 1)) for a in LETRAS if a <= t + 1)
    resultado = 1
    exponente = n - t - 1
    while exponente:
        if exponente & 1:
            resultado = reducir(resultado * g)
        exponente //= 2
        if exponente:
            g = reducir(g * g)
    return list(coeficientes(resultado))


def acumulado(n, t):
    """Suma desde d=0 hasta d=t por una sola extracción de coeficiente."""
    if n < 2 or not 0 <= t < n:
        raise ValueError('Se requiere n >= 2 y 0 <= t < n.')
    # H = F'/(1-F), por tanto H = F' + F H.
    h = []
    for i in range(t + 1):
        valor = i + 1 if i + 1 in LETRAS else 0
        for a in LETRAS:
            if a > i:
                break
            valor += h[i - a]
        h.append(valor % n)
    potencia = _potencia_g(n, t)
    return sum(c * h[t - i] for i, c in enumerate(potencia)) % n


def franjas(n):
    """Genera (distancia inicial, distancia final, resto de la franja)."""
    if n < 2:
        raise ValueError('La prueba se define para n >= 2.')
    anterior = 1  # Puras álef aportan 1. El piso con una bet aporta n.
    for a, b in limites(n):
        actual = acumulado(n, b)
        yield a, b, (actual - anterior) % n
        anterior = actual


def es_primo(n):
    """La primera franja con resto basta para descartar un compuesto."""
    return n >= 2 and all(resto == 0 for _, _, resto in franjas(n))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('numeros', nargs='+', type=int)
    parser.add_argument('--plan', action='store_true',
                        help='informar el tamaño del cálculo sin ejecutarlo')
    parser.add_argument('--todas', action='store_true',
                        help='continuar aunque se haya demostrado composición')
    args = parser.parse_args()
    for n in args.numeros:
        if n < 2:
            print(n, 'fuera del dominio de la prueba (n >= 2)')
            continue
        if args.plan:
            tope = isqrt(n)
            print(n, '·', tope.bit_length() - 1, 'franjas ·',
                  tope - 1, 'distancias · grado máximo', tope if tope >= 2 else 0)
            continue
        primo = True
        print(n)
        for a, b, resto in franjas(n):
            print(f'  d = {a}…{b}  →  {resto}')
            if resto:
                primo = False
                if not args.todas:
                    break
        print('  primo' if primo else '  compuesto')


if __name__ == '__main__':
    main()
