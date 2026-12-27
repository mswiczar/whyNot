"""Comparar los dos motores con los recuentos exactos, sin medir tiempos."""

from math import comb, isqrt

import franjas
import simetria
from verificar import criba, recuento, LIMITE


def comparar(n, grupos, primo, motores):
    corte = next((i + 1 for i, (_, _, r) in enumerate(grupos) if r), len(grupos))
    for nativo in motores:
        assert list(simetria.hasta_decidir(n, nativo=nativo)) == grupos[:corte], n
        assert list(simetria.todas(n, nativo=nativo)) == grupos, n
        assert simetria.es_primo(n, nativo=nativo) == primo, n
        if nativo:
            assert list(simetria.polinomios_independientes(n)) == grupos, n
    return corte


def verificar(motores):
    assert not any(simetria.es_primo(n) for n in (-1, 0, 1))
    sumas, pisos = recuento(LIMITE)
    primos = criba(LIMITE)
    total = previas = errores_sin_corte = 0
    for n in range(2, LIMITE + 1):
        bordes = list(franjas.limites(n))
        assert len(bordes) == len(sumas[n])
        grupos = [(a, b, r % n) for (a, b), r in zip(bordes, sumas[n])]
        corte = comparar(n, grupos, bool(primos[n]), motores)
        total += len(grupos)
        previas += corte
        # Control negativo. ¿Qué se rompe si se ignora la condición previa?
        for a, b, resto in grupos[corte:]:
            auxiliar = (comb(n + b, b) - comb(n + a - 1, a - 1)) % n
            errores_sin_corte += auxiliar != resto
    assert list(simetria.hasta_decidir(51)) == [(2, 3, 17)]
    assert list(simetria.todas(51)) == [(2, 3, 17), (4, 7, 34)]
    assert (comb(58, 7) - comb(54, 3)) % 51 == 0
    assert errores_sin_corte > 0
    print('Motores', 'Python y FLINT' if True in motores else 'Python')
    print('Intervalo de 2 a', LIMITE, '· primos', sum(primos),
          '· compuestos', LIMITE - 1 - sum(primos))
    print('Pisos contados', pisos, '· franjas exactas', total)
    print('Franjas hasta decidir', previas, '· franjas posteriores', total - previas)
    print('Restos posteriores incorrectos si se fuerza el binomial', errores_sin_corte)
    print('Diferencias con la regla de corte y recuperación', 0)

    # Casos más allá del censo. Incluir incrementos de 399, cuadrados
    # y fronteras en que el último intervalo tiene una sola distancia.
    casos = (399**2, 400**2, 401**2, 511**2, 512**2, 513**2,
             378791, 525058, 582938, 786769, 884411, 999983)
    for n in casos:
        grupos = list(franjas.franjas(n))
        primo = all(n % i for i in range(2, isqrt(n) + 1))
        comparar(n, grupos, primo, motores)
    print('Casos adicionales contra el programa original y división', len(casos))


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O para activar las comprobaciones.')
    verificar((False, True) if simetria.fmpz is not None else (False,))
