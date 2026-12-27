"""Medir los mismos restos con la implementación original y con simetría."""

import csv
from math import isqrt
from pathlib import Path
import platform
from statistics import median
from time import perf_counter_ns

import flint

import franjas
import simetria


CASOS = (1201, 2401, 999983, 999999937, 999002449, 999999939)
RONDAS = 3
DIR = Path(__file__).resolve().parent


def division(n):
    return all(n % d for d in range(2, isqrt(n) + 1))


def medir(funcion, repeticiones):
    inicio = perf_counter_ns()
    for _ in range(repeticiones):
        valor = funcion()
    ns = perf_counter_ns() - inicio
    return valor, ns / repeticiones


def por_franja(n, funcion):
    """Coste observado de pedir el siguiente resultado del generador."""
    inicio = perf_counter_ns()
    it = funcion(n)
    filas = []
    for a, b, r in it:
        fin = perf_counter_ns()
        filas.append((a, b, r, fin - inicio))
        inicio = perf_counter_ns()
    return filas


def ejecutar(n, tiempos, detalles):
    # Igual salida por tarea. Para las entradas grandes, el original
    # se mide una sola vez por ronda y se reutiliza si llega al final.
    referencia = tuple(simetria.polinomios_independientes(n))
    corte = next((i + 1 for i, (_, _, r) in enumerate(referencia) if r), len(referencia))
    prefijo = referencia[:corte]
    primo = not any(r for _, _, r in referencia)
    assert primo == division(n)
    escala = 100 if n < 10_000 else 1
    metodos = {
        'original': (lambda: tuple(franjas.franjas(n)), referencia, 1),
        'control_flint': (lambda: tuple(simetria.polinomios_independientes(n)), referencia, escala),
        'simetria_completa': (lambda: tuple(simetria.todas(n, nativo=True)), referencia, escala),
        'binomial_python': (lambda: tuple(simetria.hasta_decidir(n)), prefijo, escala),
        'binomial_flint': (lambda: tuple(simetria.hasta_decidir(n, nativo=True)), prefijo, escala),
        'division': (lambda: division(n), primo, 100 if primo or corte > 1 else 1000),
    }
    if corte < len(referencia):
        def original_corte():
            salida = []
            for grupo in franjas.franjas(n):
                salida.append(grupo)
                if grupo[2]:
                    break
            return tuple(salida)
        metodos['original_corte'] = (original_corte, prefijo, 100)
    muestras = {nombre: [] for nombre in metodos}
    for ronda in range(1, RONDAS + 1):
        orden = list(metodos)
        if ronda % 2 == 0:
            orden.reverse()
        for nombre in orden:
            funcion, esperado, rep = metodos[nombre]
            valor, ns = medir(funcion, rep)
            assert valor == esperado, (nombre, n, valor, esperado)
            muestras[nombre].append(ns)
            tiempos.append((n, len(referencia), corte, nombre, ronda, rep, round(ns, 2)))
    print(n, 'medianas en ms', {k: round(median(v) / 1e6, 6)
                                for k, v in muestras.items()}, flush=True)
    # Una ejecución adicional para perfilar los intervalos del caso principal.
    # Se mantiene fuera de las medianas de tiempo total.
    if n == 999999937:
        original = por_franja(n, franjas.franjas)
        rapido = por_franja(n, lambda m: simetria.hasta_decidir(m, nativo=True))
        assert len(original) == len(rapido) == len(referencia)
        for u, v, grupo in zip(original, rapido, referencia):
            assert u[:3] == v[:3] == grupo
            detalles.append((n, *grupo, u[3], v[3]))


def guardar(nombre, titulos, datos):
    with (DIR / nombre).open('w', newline='', encoding='utf8') as f:
        tabla = csv.writer(f, lineterminator='\n')
        tabla.writerow(titulos.split())
        tabla.writerows(datos)


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O para activar los controles.')
    print(platform.python_version(), platform.system(), platform.machine(), flint.__version__)
    tiempos, detalles = [], []
    for caso in CASOS:
        ejecutar(caso, tiempos, detalles)
    guardar('tiempos_simetria.csv', 'n franjas corte metodo ronda repeticiones ns_por_entrada', tiempos)
    guardar('perfil_franjas.csv', 'n desde hasta resto original_ns binomial_flint_ns', detalles)
