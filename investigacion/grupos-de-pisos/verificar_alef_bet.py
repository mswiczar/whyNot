"""Verificaciones independientes de las dos identidades y de la tabla."""

from csv import DictReader
from math import comb, isqrt
from pathlib import Path
from statistics import quantiles

import alef_bet as ab
from franjas import limites
from simetria import hasta_decidir, polinomios_independientes
from verificar import criba, recuento


def contrastar(n, tabla, grupos):
    esperados = []
    for a, b, r in grupos:
        esperados.append((a, b, r))
        if r:
            break
    assert esperados == list(ab.espejo(n)), n
    assert esperados == list(hasta_decidir(n, nativo=True)), n
    for datos in (None, tabla):
        assert esperados == list(ab.residuos(n, datos)), n
        assert [(a, b, r == 0) for a, b, r in esperados] == list(ab.sin_senal(n, datos))
    return len(esperados)


def verificar_tiempos(serie, clave):
    carpeta = Path(__file__).resolve().parent
    muestras = {}
    with (carpeta / f'rondas_{serie}.csv').open(encoding='utf8') as archivo:
        for f in DictReader(archivo):
            k = f[clave], f['tarea'], f['metodo']
            muestra = muestras.setdefault(k, {})
            assert int(f['ronda']) not in muestra
            muestra[int(f['ronda'])] = int(f['ns_lote']) / int(f['repeticiones'])
    cantidad = len(muestras)
    with (carpeta / f'tiempos_{serie}.csv').open(encoding='utf8') as archivo:
        for f in DictReader(archivo):
            muestra = muestras.pop((f[clave], f['tarea'], f['metodo']))
            assert set(muestra) == set(range(1, 10))
            q = quantiles(muestra.values(), n=4, method='inclusive')
            assert [round(v / 1000, 6) for v in q] == [
                float(f[k]) for k in ('q1_us', 'mediana_us', 'q3_us')]
    assert not muestras
    print(serie, '· series de nueve rondas con cuartiles verificados', cantidad)


def main():
    tabla = ab.Tabla()
    assert not any(ab.es_primo(n, tabla) for n in (-1, 0, 1))
    assert list(ab.residuos(12, tabla)) == [(2, 3, 10)]
    # En 15, el último grupo termina en 3. En 35 termina en 5.
    # El producto extendido permite decidir, pero no deben sumarse
    # contribuciones de las distancias que excedan la raíz.
    assert list(ab.residuos(35, tabla)) == [(2, 3, 0), (4, 5, 7)]
    assert list(ab.residuos(121, tabla))[-1] == (8, 11, 11)
    assert (1 - comb(44, 6)) % 45 == 9
    assert list(polinomios_independientes(45))[-1] == (4, 6, 24)
    try:
        ab.es_primo(ab.MAXIMO + 1, tabla)
    except ValueError:
        pass
    else:
        raise AssertionError('No se verificó el límite de la tabla.')
    sumas, pisos = recuento(10_000)
    c = 0
    for n in range(2, 10_001):
        bordes = list(limites(n))
        assert len(bordes) == len(sumas[n])
        grupos = [(a, b, valor % n) for (a, b), valor in zip(bordes, sumas[n])]
        c += contrastar(n, tabla, grupos)
    print('Pisos de las 22 letras contados directamente', pisos)
    print('Restos hasta decidir verificados para 2 a 10.000', c)

    tope = 1_000_000
    marcas = criba(tope)
    for n in range(2, tope + 1):
        primo = bool(marcas[n])
        assert ab.es_primo(n, tabla) == primo, n
        assert ab.control_primorial(n, tabla) == primo, n
    print('Decisiones con tabla de 2 a', tope, '· primos', sum(marcas),
          '· compuestos', tope - 1 - sum(marcas))

    casos = {999_999_937, 999_002_449, 999_999_939, ab.MAXIMO, 31_622**2}
    for i in range(1, 15):
        casos.update(4**i + delta for delta in (-1, 0, 1))
    for n in sorted(casos):
        grupos = list(polinomios_independientes(n))
        contrastar(n, tabla, grupos)
        esperado = all(n % d for d in range(2, isqrt(n) + 1))
        for datos in (None, tabla):
            assert ab.es_primo(n, datos) == ab.control_primorial(n, datos) == esperado
    print('Casos de borde y de nueve cifras contrastados con polinomios y división', len(casos))
    n = 999_999_937
    b = isqrt(n)
    print('Bits de los dos binomiales finales', comb(n+b, b).bit_length(), comb(n-1, b).bit_length())
    verificar_tiempos('alef_bet', 'n')
    verificar_tiempos('lote', 'inicio')
    print('Discrepancias', 0)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O.')
    main()
