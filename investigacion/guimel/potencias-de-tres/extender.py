"""Ensayos de mayor tamaño. Python 3.12, python-flint 0.9.0, sin servicios externos."""

import argparse
import json
from concurrent.futures import ProcessPoolExecutor
from itertools import islice
from pathlib import Path
from time import perf_counter

from ensayo import criba, fmpz, testigo


EXPONENTES = {2000: 4160, 5000: 10460, 10000: 20940}


def probable(n):
    return bool(fmpz(n).is_probable_prime())


def buscar(cifras, limite, procesos):
    inicio = perf_counter()
    e = EXPONENTES[cifras]
    f = 3**e
    paso = 400*f
    u0 = (10**(cifras-1) - 2*f - 1 + paso-1)//paso
    n0 = (400*u0 + 2)*f + 1
    assert n0-paso < 10**(cifras-1) <= n0
    assert n0 + (limite-1)*paso < 10**cifras
    assert 400*(u0+limite-1)+2 < f
    vivos = bytearray([1])*limite
    for p in criba(100_000):
        if paso % p == 0:
            assert n0 % p != 0
            continue
        j = (-n0 * pow(paso, -1, p)) % p
        if j < limite:
            vivos[j::p] = bytes((limite-1-j)//p+1)
    indices = (i for i, v in enumerate(vivos) if v)
    procesados = 0
    with ProcessPoolExecutor(max_workers=procesos) as pool:
        while bloque := list(islice(indices, procesos*3)):
            aceptados = list(pool.map(probable, (n0+i*paso for i in bloque)))
            procesados += len(bloque)
            if any(aceptados):
                j = bloque[aceptados.index(True)]
                n = fmpz(n0+j*paso)
                t = perf_counter()
                a = testigo(n, f)
                fin = perf_counter()
                return dict(cifras=cifras, exponente=e, u_inicial=u0, u=u0+j, posicion=j+1,
                            coeficiente=400*(u0+j)+2, testigo=a, procesos=procesos,
                            limite=limite, ensayos_probables=procesados,
                            busqueda_s=round(t-inicio, 6), prueba_s=round(fin-t, 6))
            if procesados % (procesos*12) == 0:
                print("Posición", bloque[-1]+1, "· pruebas", procesados,
                      "· segundos", round(perf_counter()-inicio, 1), flush=True)
    raise SystemExit("Sin resultado en la ventana solicitada")


def main():
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cifras", type=int, choices=EXPONENTES)
    parser.add_argument("salida", type=Path)
    parser.add_argument("--procesos", type=int, choices=range(1, 5), default=4)
    parser.add_argument("--limite", type=int, default=32768)
    args = parser.parse_args()
    if args.salida.exists() or not 1 <= args.limite <= 32768:
        parser.error("Usá una ruta nueva y un límite de 1 a 32768.")
    resultado = buscar(args.cifras, args.limite, args.procesos)
    print(resultado)
    with args.salida.open("x", encoding="utf8") as out:
        json.dump(resultado, out, indent=2)
        out.write("\n")


if __name__ == "__main__":
    main()
