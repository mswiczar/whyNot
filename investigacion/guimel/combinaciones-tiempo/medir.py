"""Experimento reproducible de PLAN.md. Usar Python 3.12 y python-flint 0.9.0."""

import csv
import platform
import random
import sys
from collections import defaultdict
from itertools import combinations_with_replacement
from math import gcd, isqrt, log
from pathlib import Path
from statistics import mean
from time import perf_counter_ns, process_time_ns

import flint
from flint import fmpz

LETRAS = dict(zip((*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400),
                  "אבגדהוזחטיכלמנסעפצקרשת"))
SUMAS = defaultdict(list)
for tam in (1, 2, 3):
    for x in combinations_with_replacement(LETRAS, tam):
        SUMAS[sum(x)].append(x)
RESTOS = sorted({s % 400 for s in SUMAS if gcd(s, 400) == 1})
LIMITES = {299: 3**600, 1000: 3**2040}
TRAMOS = {("barrido", 299): 16, ("seleccion", 299): 64,
          ("reserva", 299): 256, ("reserva", 1000): 48}
LIMITE = 65536
BLOQUE = 4096
PROTH = (2, -1)
LIBRE = (3, 0)
GUIMEL = (3, 3)
ZAYIN = (3, 7)


def parametros(b, r, d):
    # K = k0 + j * salto. El resto 0 es el control libre y -1 indica Proth.
    e = int(log(LIMITES[d], b))
    f = b**e
    while f > LIMITES[d]:
        e -= 1
        f //= b
    while f*b <= LIMITES[d]:
        e += 1
        f *= b
    if r == -1:
        assert b == 2
        return e, f, 1, 2
    if r == 0:
        return e, f, 0, 1 if f % 2 == 0 else 2
    g = gcd(f, 400)
    assert (r-1) % g == 0
    salto = 400 // g
    k0 = (r-1)//g * pow(f//g, -1, salto) % salto
    return e, f, k0, salto


def clave(serie):
    return tuple(parametros(*serie, d)[1:] for d in LIMITES)


def unicas(series):
    vistas = set()
    resultado = []
    for serie in series:
        identificador = clave(serie)
        if identificador not in vistas:
            resultado.append(serie)
            vistas.add(identificador)
    return resultado


FIJAS = [(3, r) for r in RESTOS]
POTENCIAS = [(s, s % 400 if gcd(s, 400) == 1 else 1) for s in sorted(SUMAS) if s > 1]
SERIES = unicas(FIJAS + POTENCIAS)


def factores(b, e, d):
    # Agrupar las potencias de cada primo y tomar las mayores hasta superar la raíz.
    partes = []
    for p in range(2, isqrt(b)+1):
        if b % p == 0:
            parte = 1
            while b % p == 0:
                parte *= p
                b //= p
            partes.append((parte, p))
    if b > 1:
        partes.append((b, b))
    producto = 1
    primos = []
    for parte, p in sorted(partes, reverse=True):
        producto *= parte
        primos.append(p)
        if producto**(2*e) >= 10**d:
            return primos
    raise ValueError("Parte conocida insuficiente")


def probar(n, primos):
    # Un solo recorrido. Cada rechazo tiene una condición necesaria fallida.
    testigos = []
    for p in primos:
        exponente = (n-1)//p
        for a in range(2, 257):
            x = fmpz(a)
            if p == 2:
                simbolo = x.jacobi(n)
                if simbolo == 0:
                    return None
                if simbolo == 1:
                    continue
                if pow(x, exponente, n) != n-1:
                    return None
            else:
                z = pow(x, exponente, n)
                if z == 1:
                    continue
                if pow(z, p, n) != 1 or (z-1).gcd(n) != 1:
                    return None
            testigos.append(a)
            break
        else:
            if n.is_square():
                return None
            raise ArithmeticError("Prueba inconclusa")
    return testigos


def tabla(tope):
    t = bytearray([1])*(tope+1)
    for p in range(2, isqrt(tope)+1):
        if t[p]:
            t[p*p::p] = bytes(1+(tope-p*p)//p)
    return [p for p in range(2, tope+1) if t[p]]


def medir(serie, d, inicio, criba):
    b, r = serie
    cpu = process_time_ns()
    t0 = perf_counter_ns()
    e, f, k0, salto = parametros(b, r, d)
    primos = factores(b, e, d)
    k = (inicio-2)//f+1
    k += (k0-k) % salto
    n0, paso = k*f+1, salto*f
    assert inicio <= n0 < inicio+paso and n0+(LIMITE-1)*paso < 10**d
    assert gcd(n0, paso) == 1
    reglas = [(p, (-n0 % p)*pow(m, -1, p) % p) for p in criba if (m := paso % p)]
    intentos = 0
    estado, posicion, testigos, ultima = "agotada", LIMITE, [], 0
    for off in range(0, LIMITE, BLOQUE):
        vivos = bytearray([1])*BLOQUE
        for p, residuo in reglas:
            j = (residuo-off) % p
            if j < BLOQUE:
                vivos[j::p] = bytes(1+(BLOQUE-1-j)//p)
        j = vivos.find(1)
        while j >= 0:
            posicion = off+j+1
            n = fmpz(n0+paso*(posicion-1))
            intentos += 1
            t1 = perf_counter_ns()
            try:
                testigos = probar(n, primos)
            except ArithmeticError:
                estado = "inconclusa"
                break
            if testigos:
                estado = "primo"
                break
            j = vivos.find(1, j+1)
        if estado != "agotada":
            break
    fin = perf_counter_ns()
    cpu = process_time_ns()-cpu
    if estado == "primo":
        ultima = fin-t1
        k += (posicion-1)*salto
    else:
        k = ""
        if estado == "agotada":
            posicion = LIMITE
    return [estado, e, k, posicion, intentos, " ".join(map(str, primos)),
            " ".join(map(str, testigos or [])), fin-t0-ultima, ultima, fin-t0, cpu]


def entradas():
    resultado = {}
    for d in LIMITES:
        arranques = []
        distancia = 400*LIMITES[d]*(LIMITE+1)
        for (fase, cifras), cantidad in TRAMOS.items():
            if cifras != d:
                continue
            rng = random.Random(220400+d+cantidad)
            ancho = 9*10**(d-1)//cantidad
            tramos = [10**(d-1)+j*ancho+rng.randrange(ancho) for j in range(cantidad)]
            rng.shuffle(tramos)
            resultado[fase, d] = tramos
            arranques.extend(tramos)
        arranques.sort()
        assert all(x+distancia < y for x, y in zip(arranques, arranques[1:]+[10**d]))
    return resultado


def fase(nombre, d, orden, guardar, tramos, criba):
    orden = unicas(orden)
    tiempos = defaultdict(list)
    rng = random.Random(40022+d+len(tramos))
    for i, inicio in enumerate(tramos, 1):
        rng.shuffle(orden)
        for turno, serie in enumerate(orden, 1):
            fila = medir(serie, d, inicio, criba)
            guardar.writerow([nombre, d, i, turno, *serie, *fila])
            if fila[0] == "primo":
                tiempos[serie].append(fila[-2])
            else:
                print("FALLO", nombre, d, i, serie, fila[0], flush=True)
        if i % 8 == 0 or nombre == "barrido" or d == 1000:
            print(nombre, d, i, flush=True)
    return sorted((mean(t), serie) for serie, t in tiempos.items() if len(t) == len(tramos))


def main():
    if not __debug__ or len(sys.argv) != 2:
        sys.exit("Usar python3 medir.py tiempos.csv sin -O, con un nombre nuevo de archivo")
    print(platform.platform(), sys.version.split()[0], flint.__version__, flint.__FLINT_VERSION__)
    print("Series", len(SERIES), "desde", len(SUMAS), "sumas")
    inicios = entradas()
    cribas = {299: tabla(10000), 1000: tabla(65536)}
    with Path(sys.argv[1]).open("x", newline="", encoding="utf8") as archivo:
        guardar = csv.writer(archivo, lineterminator="\n")
        guardar.writerow("fase cifras tramo turno base resto estado exponente k posiciones evaluados primos testigos busqueda_ns prueba_ns total_ns cpu_ns".split())
        for serie in (PROTH, LIBRE, (41, 41), (441, 41), (10, 1)):
            assert medir(serie, 299, 10**298, cribas[299])[0] == "primo"
        def ejecutar(nombre, d, series):
            ranking = fase(nombre, d, series, guardar, inicios[nombre, d], cribas[d])
            archivo.flush()
            print(nombre, d, [(s, round(t/1e6, 4)) for t, s in ranking[:8]], flush=True)
            return [s for _, s in ranking]
        ranking = ejecutar("barrido", 299, SERIES + [PROTH, LIBRE])
        pasan = [s for s in ranking if s in FIJAS][:8]
        pasan += [s for s in ranking if s in SERIES and s not in FIJAS][:8]
        assert len(pasan) == 16
        print("Pasan", pasan, flush=True)
        ranking = ejecutar("seleccion", 299, pasan+[PROTH, LIBRE])
        finalista = next(s for s in ranking if s in pasan)
        print("Finalista", finalista, flush=True)
        for d in LIMITES:
            ejecutar("reserva", d, [finalista, PROTH, LIBRE, (finalista[0], 0), GUIMEL, ZAYIN])


if __name__ == "__main__":
    main()
