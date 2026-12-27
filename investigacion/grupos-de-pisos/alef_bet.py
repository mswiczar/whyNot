"""Dos formas de evaluar las franjas hasta decidir. Ensayo de 1 a 9 cifras."""

from argparse import ArgumentParser
from math import isqrt

from flint import fmpz

from franjas import limites


MAXIMO = 999_999_999


def _validar(n):
    if not 2 <= n <= MAXIMO:
        raise ValueError('Este ensayo cubre los enteros de 2 a 999.999.999.')


def espejo(n):
    """1 - (-1)^b C(n-1,b) por suma alternada de las palabras binarias."""
    _validar(n)
    total = n - 1
    for a, b in limites(n):
        ancho = b - a + 1
        total = (total * fmpz(n - b).rising(ancho)) // fmpz(a).rising(ancho)
        resto = (1 + (1 if b % 2 else -1) * int(total % n)) % n
        yield a, b, resto
        if resto:
            return


class Tabla:
    """Productos de primos de las 14 franjas posibles, sin datos de consultas."""

    def __init__(self):
        self.acumulados = []
        self.productos = []
        anterior = 1
        for _, b in limites(MAXIMO):
            total = fmpz.primorial_ui(b)
            self.acumulados.append(total)
            self.productos.append(total // anterior)
            anterior = total


def sin_senal(n, tabla=None):
    """Genera (a,b,es_cero) hasta la primera señal, sin formar el binomial."""
    _validar(n)
    for i, (a, b) in enumerate(limites(n)):
        # En frío, los primos anteriores ya están descartados. Con tabla
        # se usa la franja completa incluso si la última queda recortada.
        # El posible exceso solo se usa al preguntar si hay señal.
        producto = fmpz.primorial_ui(b) if tabla is None else tabla.productos[i]
        cero = producto.gcd(n) == 1
        yield a, b, cero
        if not cero:
            return


def residuos(n, tabla=None):
    """Recupera también el valor exacto de la primera señal."""
    for a, b, cero in sin_senal(n, tabla):
        # Solo para la franja positiva. Aquí sí se consultan las distancias
        # individualmente, siempre hasta el extremo exacto, incluido.
        r = 0 if cero else sum(n // d for d in range(a, b + 1) if n % d == 0)
        yield a, b, r


def es_primo(n, tabla=None):
    return n >= 2 and all(cero for _, _, cero in sin_senal(n, tabla))


def control_primorial(n, tabla=None):
    """Control aritmético sin franjas. Devuelve solo la decisión."""
    if n < 2:
        return False
    _validar(n)
    if n < 4:
        return True
    tope = isqrt(n)
    if tabla is None:
        producto = fmpz.primorial_ui(tope)
    else:
        producto = tabla.acumulados[tope.bit_length() - 2]
    return producto.gcd(n) == 1


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('numeros', nargs='+', type=int)
    parser.add_argument('--tabla', action='store_true', help='reutilizar los 14 productos')
    args = parser.parse_args()
    tabla = Tabla() if args.tabla else None
    for n in args.numeros:
        if not 2 <= n <= MAXIMO:
            parser.error('Ingresá enteros entre 2 y 999.999.999.')
        grupos = list(residuos(n, tabla))
        estado = 'compuesto' if any(r for _, _, r in grupos) else 'primo'
        print(n, estado, [r for _, _, r in grupos])
