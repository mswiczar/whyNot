"""Franjas exactas por simetría de giros. El modo básico usa solo Python."""

from argparse import ArgumentParser
from math import comb

from franjas import LETRAS, acumulado, limites

try:
    from flint import fmpz, nmod_poly
except ImportError:
    fmpz = nmod_poly = None


def hasta_decidir(n, *, nativo=False):
    """Restos originales hasta la primera franja no nula, inclusive."""
    if n < 2:
        raise ValueError('Se requiere n >= 2.')
    if nativo and fmpz is None:
        raise RuntimeError('Para el motor nativo instalá python-flint.')
    total = n + 1
    for a, b in limites(n):
        # Los términos de distancias 0 y 1 suman 1+n. Mientras no
        # haya señal previa, el resto acumulado anterior sigue siendo 1.
        if nativo:
            # Conservar el binomial exacto C(n+a-1,a-1) entre cortes.
            # La división es entera. No se divide módulo n.
            ancho = b - a + 1
            total = (total * fmpz(n + a).rising(ancho)) // fmpz(a).rising(ancho)
        else:
            total = comb(n + b, b)
        resto = (int(total % n) - 1) % n
        yield a, b, resto
        if resto:
            return


def es_primo(n, *, nativo=False):
    return n >= 2 and all(r == 0 for _, _, r in hasta_decidir(n, nativo=nativo))


def _series(n, grado):
    """G = F/z y H = F'/(1-F) sobre los restos módulo n."""
    if nmod_poly is None:
        raise RuntimeError('Para el motor nativo instalá python-flint.')
    f = nmod_poly([int(i in LETRAS) for i in range(max(LETRAS) + 1)], n)
    h = (1 - f).inverse_series_trunc(grado + 1).mul_low(f.derivative(), grado + 1)
    return f.right_shift(1), h


def polinomios_independientes(n):
    """Control con FLINT. Misma fórmula original, cada exponente por separado."""
    if n < 2:
        raise ValueError('Se requiere n >= 2.')
    bordes = list(limites(n))
    if not bordes:
        return
    g, h = _series(n, bordes[-1][1])
    anterior = 1
    for a, b in bordes:
        potencia = g.pow_trunc(n - b - 1, b + 1)
        actual = int(h.mul_low(potencia, b + 1)[b])
        yield a, b, (actual - anterior) % n
        anterior = actual


def _descendente(n, bordes):
    """Acumulados originales en orden creciente, calculados de arriba abajo."""
    mayor = bordes[-1][1]
    g, h = _series(n, mayor)
    p = h.mul_low(g.pow_trunc(n - mayor - 1, mayor + 1), mayor + 1)
    salida = [int(p[mayor])]
    previo = mayor
    for _, b in reversed(bordes[:-1]):
        # Para pasar de C(previo) a C(b) faltan previo-b factores de G.
        # Los términos por encima del grado b nunca vuelven a intervenir.
        salto = g.pow_trunc(previo - b, b + 1)
        p = p.truncate(b + 1).mul_low(salto, b + 1)
        salida.append(int(p[b]))
        previo = b
    return reversed(salida)


def todas(n, *, nativo=False):
    """Todas las franjas. Tras la primera señal se recuperan las 22 letras."""
    anterior = 1
    for a, b, resto in hasta_decidir(n, nativo=nativo):
        yield a, b, resto
        if resto:
            anterior = (1 + resto) % n
            break
    else:
        return
    pendientes = [(i, j) for i, j in limites(n) if i > b]
    if not pendientes:
        return
    if nativo:
        valores = _descendente(n, pendientes)
    else:
        valores = (acumulado(n, b) for _, b in pendientes)
    for (a, b), actual in zip(pendientes, valores):
        yield a, b, (actual - anterior) % n
        anterior = actual


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('numeros', type=int, nargs='+')
    parser.add_argument('--nativo', action='store_true', help='usar python-flint')
    parser.add_argument('--todas', action='store_true', help='seguir tras detectar composición')
    args = parser.parse_args()
    metodo = todas if args.todas else hasta_decidir
    for numero in args.numeros:
        if numero < 2:
            print(numero, 'fuera del dominio de la prueba (n >= 2)')
            continue
        grupos = list(metodo(numero, nativo=args.nativo))
        estado = 'compuesto' if any(r for _, _, r in grupos) else 'primo'
        print(numero, estado, [r for _, _, r in grupos])
