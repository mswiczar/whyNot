"""Comparación de familias de forma especial en los rangos de PLAN.md."""

import csv
import platform
import random
import sys
from math import gcd, isqrt
from pathlib import Path
from statistics import mean
from time import perf_counter_ns

import flint
from flint import fmpz

LETRAS = dict(zip((*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400),
                  "אבגדהוזחטיכלמנסעפצקרשת"))
ALIAS = {4: 2, 8: 2, 9: 3, 100: 10, 400: 20}
BASES = [b for b in LETRAS if b > 1 and b not in ALIAS]
RESTOS = [r for r in LETRAS if gcd(r, 400) == 1]
SERIES = [(b, r) for b in BASES for r in RESTOS if r == 1 or b in (3, 7)]
CONTROLES = [(2, 0), (3, 0)]
REF = (3, 3)
LIMITE = 65536
TAM = 4096


def preparar(d):
    objetivo = 3**{299: 600, 1000: 2060}[d]
    exponentes = {}
    for b in BASES:
        salto = {2: 6, 3: 2, 7: 4, 10: 2, 20: 2}.get(b, 1)
        e = 0
        while b**(e+salto) <= objetivo:
            e += salto
        exponentes[b] = e
    return exponentes


def primos_pequenos():
    tabla = bytearray([1])*10001
    for p in range(2, isqrt(10000)+1):
        if tabla[p]:
            tabla[p*p::p] = bytes((10000-p*p)//p+1)
    return [p for p in range(2, 10001) if tabla[p]]


def progresion(b, r, e):
    f = b**e
    if r == 0:
        # Dos controles clásicos, sin fijar el resto módulo 400.
        return f, (f+1 if b == 2 else 1), 2*f
    assert (r-1)*(f-1) % 400 == 0
    return f, (r-1)*f+1, 400*f


def buscar(desde, origen, paso, primos):
    n0 = origen + ((desde-origen+paso-1)//paso)*paso
    reglas = [(p, (-n0*pow(paso, -1, p)) % p) for p in primos if paso % p]
    assert all(n0 % p for p in primos if not paso % p)
    intentos = 0
    for off in range(0, LIMITE, TAM):
        vivos = bytearray([1])*TAM
        for p, residuo in reglas:
            j = (residuo-off) % p
            if j < TAM:
                vivos[j::p] = bytes(1+(TAM-1-j)//p)
        j = vivos.find(1)
        while j >= 0:
            n = fmpz(n0 + paso*(off+j))
            intentos += 1
            if n.is_probable_prime():
                return n, off+j+1, intentos
            j = vivos.find(1, j+1)
    raise RuntimeError("Ventana agotada")


def certificar(n, b, f):
    k, resto = divmod(n-1, f)
    assert resto == 0 and 0 < k < f
    # Las bases del alfabeto solo contienen 2, 3, 5 y 7. Se añade 41 para אמת.
    # Se permite un testigo diferente por primo, como en Pocklington.
    testigos = []
    for q in (2, 3, 5, 7, 41):
        if b % q:
            continue
        for a in range(2, 129):
            if q == 2 and fmpz(a).jacobi(n) != -1:
                continue
            z = pow(fmpz(a), (n-1)//q, n)
            if z**q % n == 1 and (z-1).gcd(n) == 1:
                testigos.append(a)
                break
        else:
            raise RuntimeError("Candidato sin certificado")
    assert testigos
    return k, testigos


def tomar(desde, b, r, e, primos):
    t0 = perf_counter_ns()
    f, origen, paso = progresion(b, r, e)
    n, posiciones, intentos = buscar(desde, origen, paso, primos)
    t1 = perf_counter_ns()
    k, bases = certificar(n, b, f)
    t2 = perf_counter_ns()
    assert not r or n % 400 == r
    return (int(k), posiciones, intentos, t1-t0, t2-t1, t2-t0, " ".join(map(str, bases)))


def entradas(d, inicio, cantidad):
    # Centros de estratos decimales intercalados, distintos de los 24 previos.
    divisor = 240 if d == 299 else 24
    for i in range(cantidad):
        j = 6*i if inicio else 6*(i//5)+i % 5 + 1
        if d == 1000:
            j = i
        yield (2*divisor + 9*(2*j+1))*10**(d-1)//(2*divisor)


def comparar(d, fase, cantidad, series, primos, registrar):
    rng = random.Random(689+d+cantidad)
    exp = preparar(d)
    if fase == "emet":
        exp.update({41: 177, 441: 108} if d == 299 else {41: 609, 441: 371})
    tiempos = {s: [] for s in series}
    orden = list(series)
    inicios = entradas(d, fase == "exploracion", cantidad)
    if fase == "emet":
        inicios = ((4*cantidad+9*(4*j+1))*10**(d-1)//(4*cantidad) for j in range(cantidad))
    for i, desde in enumerate(inicios, 1):
        rng.shuffle(orden)
        for turno, (b, r) in enumerate(orden, 1):
            try:
                fila = tomar(desde, b, r, exp[b], primos)
            except RuntimeError:
                print("NO COMPLETADO", fase, d, i, b, r, flush=True)
                raise
            registrar([fase, d, i, turno, b, r, exp[b], *fila])
            tiempos[b, r].append(fila[5])
        if i % 10 == 0 or d == 1000:
            print(fase, d, i, flush=True)
    return {s: mean(t)/1e6 for s, t in tiempos.items()}


def main():
    if not __debug__ or len(sys.argv) != 2 and sys.argv[2:] != ["--emet"]:
        raise SystemExit("Ejecutar sin -O y con un nombre nuevo para el CSV, opcionalmente --emet")
    emet = sys.argv[2:] == ["--emet"]
    print(platform.platform(), platform.python_version(), flint.__version__, flint.__FLINT_VERSION__, flush=True)
    primos = primos_pequenos()
    conjunto = [REF, (41, 41), (441, 41), (3, 41), (41, 0)] if emet else SERIES + CONTROLES
    for b, r in conjunto:
        tomar(10**298, b, r, (preparar(299) | {41: 177, 441: 108})[b], primos)
    with Path(sys.argv[1]).open("x", encoding="utf8", newline="") as archivo:
        writer = csv.writer(archivo, lineterminator="\n")
        writer.writerow("fase cifras tramo turno base resto exponente k posiciones probables_evaluados busqueda_ns prueba_ns total_ns testigos".split())
        def registrar(fila):
            writer.writerow(fila)
            archivo.flush()
        if emet:
            for d, cantidad in [(299, 192), (1000, 24)]:
                print(comparar(d, "emet", cantidad, conjunto, primos, registrar), flush=True)
            return
        medias = comparar(299, "exploracion", 40, conjunto, primos, registrar)
        mejor = min((s for s in SERIES if s != REF), key=medias.get)
        print("EXPLORACIÓN", sorted(medias.items(), key=lambda t:t[1]), flush=True)
        print("FINALISTA", mejor, flush=True)
        for d, cantidad in [(299, 200), (1000, 24)]:
            print(comparar(d, "validacion", cantidad, [REF, mejor, *CONTROLES], primos, registrar), flush=True)


if __name__ == "__main__":
    main()
