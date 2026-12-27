"""Decisiones y prefijos por separado. Mediana y cuartiles de nueve rondas."""

import csv
import ctypes as ct
from argparse import ArgumentParser
from math import isqrt
from pathlib import Path
import platform
from random import Random
from statistics import quantiles
import subprocess
from tempfile import TemporaryDirectory
from time import perf_counter_ns

import flint

import alef_bet as ab
import simetria
from medir_simetria import CASOS, division
from verificar import criba

DIR = Path(__file__).resolve().parent
RONDAS = 9
OBJETIVO_NS = 12_000_000


def lista_primos():
    marcas = criba(isqrt(ab.MAXIMO))
    return tuple(p for p, marca in enumerate(marcas) if marca)


def division_lista(n, primos):
    tope = isqrt(n)
    for p in primos:
        if p > tope:
            break
        if n % p == 0:
            return False
    return n >= 2


def compilar(tmp):
    ruta = str(Path(tmp) / 'referencia.so')
    subprocess.run(['cc', '-std=c99', '-O3', '-shared', '-fPIC',
                    str(DIR / 'division_referencia.c'), '-o', ruta], check=True)
    lib = ct.CDLL(ruta)
    lib.division_seis.argtypes = [ct.c_uint32]
    lib.division_primos.argtypes = [ct.c_uint32, ct.POINTER(ct.c_uint32), ct.c_uint32]
    return lib


def lote(f, rep):
    inicio = perf_counter_ns()
    for _ in range(rep):
        valor = f()
    return perf_counter_ns() - inicio, valor


def calibrar(f):
    rep = 1
    while True:
        duracion, _ = lote(f, rep)
        if duracion >= 1_500_000:
            return max(1, (OBJETIVO_NS * rep + duracion - 1) // duracion)
        rep *= 4


def medir(n, tarea, opciones, esperado, datos, resumen, rng):
    repeticiones = {}
    for nombre, f in opciones.items():
        prueba = f()
        if esperado is not None:
            assert prueba == esperado, (n, nombre, prueba, esperado)
        repeticiones[nombre] = calibrar(f)
    tiempos = {k: [] for k in opciones}
    for ronda in range(1, RONDAS + 1):
        orden = list(opciones)
        rng.shuffle(orden)
        for nombre in orden:
            rep = repeticiones[nombre]
            ns, valor = lote(opciones[nombre], rep)
            if esperado is not None:
                assert valor == esperado, (n, nombre)
            tiempos[nombre].append(ns / rep)
            datos.append((n, tarea, nombre, ronda, rep, ns))
    for nombre, muestras in tiempos.items():
        cuartiles = quantiles(muestras, n=4, method='inclusive')
        resumen.append((n, tarea, nombre, *(round(t / 1000, 6) for t in cuartiles)))
    print(n, tarea, 'en µs', {k: round(sorted(v)[RONDAS//2] / 1000, 3)
                              for k, v in tiempos.items()}, flush=True)


def guardar(nombre, titulos, filas):
    with (DIR / nombre).open('w', newline='', encoding='utf8') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(titulos.split())
        writer.writerows(filas)


def decisiones(lib, tabla, primos, array, n=None):
    return {
        'binomial': lambda n=n: simetria.es_primo(n, nativo=True),
        'espejo': lambda n=n: all(r == 0 for _, _, r in ab.espejo(n)),
        'franjas': lambda n=n: ab.es_primo(n),
        'franjas_tabla': lambda n=n: ab.es_primo(n, tabla),
        'division_python': lambda n=n: division(n),
        'division_primos_python': lambda n=n: division_lista(n, primos),
        'division_c': lambda n=n: bool(lib.division_seis(n)),
        'division_primos_c': lambda n=n: bool(lib.division_primos(n, array, len(primos))),
        'primorial': lambda n=n: ab.control_primorial(n),
        'primorial_tabla': lambda n=n: ab.control_primorial(n, tabla),
        'flint': lambda n=n: bool(flint.fmpz(n).is_prime()),
    }


def ejecutar(lib, con_lote=False):
    rng = Random(2202)
    datos, resumen = [], []
    tabla = ab.Tabla()
    primos = lista_primos()
    array = (ct.c_uint32 * len(primos))(*primos)
    assert len(primos) == 3401
    assert len(tabla.productos) == 14
    if con_lote:
        pruebas = decisiones(lib, tabla, primos, array)
        numeros = range(ab.MAXIMO - 999, ab.MAXIMO + 1)
        esperado = tuple(division(n) for n in numeros)
        print('Primos en los últimos 1.000 números de nueve cifras', sum(esperado))
        metodos = {k: (lambda f=f: tuple(map(f, numeros))) for k, f in pruebas.items()}
        medir(numeros.start, 'lote', metodos, esperado, datos, resumen, rng)
        guardar('rondas_lote.csv', 'inicio tarea metodo ronda repeticiones ns_lote', datos)
        guardar('tiempos_lote.csv', 'inicio tarea metodo q1_us mediana_us q3_us', resumen)
        return
    medir(0, 'preparacion', {'productos': ab.Tabla, 'lista': lista_primos,
                             'array_c': lambda: (ct.c_uint32 * len(primos))(*primos)},
          None, datos, resumen, rng)
    for n in CASOS:
        referencia = division(n)
        grupos = tuple(simetria.hasta_decidir(n, nativo=True))
        assert referencia == all(r == 0 for _, _, r in grupos)
        opciones = decisiones(lib, tabla, primos, array, n)
        medir(n, 'decision', opciones, referencia, datos, resumen, rng)
        medir(n, 'restos', {
            'binomial': lambda: tuple(simetria.hasta_decidir(n, nativo=True)),
            'espejo': lambda: tuple(ab.espejo(n)),
            'franjas': lambda: tuple(ab.residuos(n)),
            'franjas_tabla': lambda: tuple(ab.residuos(n, tabla)),
        }, grupos, datos, resumen, rng)
    guardar('rondas_alef_bet.csv', 'n tarea metodo ronda repeticiones ns_lote', datos)
    guardar('tiempos_alef_bet.csv', 'n tarea metodo q1_us mediana_us q3_us', resumen)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O.')
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--lote', action='store_true', help='medir 1.000 enteros consecutivos')
    args = parser.parse_args()
    print(platform.python_version(), platform.system(), platform.machine(), flint.__version__)
    with TemporaryDirectory() as tmp:
        ejecutar(compilar(tmp), args.lote)
