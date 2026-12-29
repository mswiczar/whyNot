"""Pronóstico tras un primo conocido y tiempo hasta un nuevo certificado."""

import csv
import platform
import random
import sys
from math import log, prod
from pathlib import Path
from time import perf_counter_ns

import flint
from flint import fmpz
from modelo import Riesgo, par, pronostico

BASE = Path(__file__).resolve().parent.parent/"combinaciones-tiempo"
sys.path.insert(0, str(BASE))
from medir import LIMITES, PROTH, parametros, probar, tabla

LIMITE = 65536
TAM = 4096
NENTRENO = 4096
METODOS = ["creciente", "pares", "azar", "proth"]


def origenes(d):
    with (BASE/"tiempos.csv").open(encoding="utf8") as archivo:
        filas = [f for f in csv.DictReader(archivo)
                 if f["fase"] == "reserva" and int(f["cifras"]) == d
                 and f["base"] == "3" and f["resto"] == "0"]
    assert len(filas) == (256 if d == 299 else 48)
    xs = [int(f["k"]) for f in filas]
    for k, fila in zip(xs, filas):
        assert k % 2 == 0 and 3**int(fila["exponente"]) == LIMITES[d]
        assert probar(fmpz(k*LIMITES[d]+1), [3]) == [int(fila["testigos"])]
    orden = sorted(xs)
    assert all(y-x > 2*LIMITE+2 for x, y in zip(orden, orden[1:]))
    assert (max(xs)+2*LIMITE+2)*LIMITES[d]+1 < 10**d
    return xs


def sobrevivientes(n0, paso, primos, tam=TAM):
    reglas = [(p, (-n0 % p)*pow(m, -1, p) % p)
              for p in primos if (m := paso % p)]
    for off in range(0, LIMITE, tam):
        vivos = bytearray([1])*tam
        for p, r in reglas:
            j = (r-off) % p
            if j < tam:
                vivos[j::p] = bytes((tam-1-j)//p+1)
        yield [off+i for i, permitido in enumerate(vivos) if permitido]


def entrenar(primos):
    inicio = perf_counter_ns()
    f = LIMITES[299]
    k0 = 2*((10**298-2)//(2*f)+1)
    k, anterior = k0, None
    riesgo, entrenamiento = Riesgo(), []
    intentos = 0
    while len(entrenamiento) <= NENTRENO:
        for lote in sobrevivientes(k*f+1, 2*f, primos):
            for j in lote:
                actual = k+2*j
                intentos += 1
                prueba = probar(fmpz(actual*f+1), [3])
                if anterior is not None:
                    riesgo.observar(par((anterior+1) % 400, (actual+1) % 400), bool(prueba))
                if prueba:
                    entrenamiento.append((actual, prueba[0], intentos))
                    intentos, anterior = 0, actual
                    if len(entrenamiento) == NENTRENO+1:
                        return riesgo, entrenamiento, perf_counter_ns()-inicio
        k += 2*LIMITE


def predecir(d, k, riesgo, escala, criba):
    f = LIMITES[d]
    r = (k+1) % 400
    assert f % 400 == 1
    # H equivale a la escala aproximada de un salto en la variable j.
    h = round(log(k*f+1)/3)
    opciones = [[], [], []]
    for lote in sobrevivientes((k+2)*f+1, 2*f, criba):
        for j in lote:
            claves = par(r, (r+2*(j+1)) % 400)
            for nivel in range(3):
                opciones[nivel].append((j+1, riesgo.estimar(*claves[:nivel])*escala))
        if len(opciones[0]) >= 2048:
            break
    return [pronostico(xs, h) for xs in opciones], h


def buscar(d, k, metodo, criba, riesgo, semilla):
    inicio = perf_counter_ns()
    f = LIMITES[d]
    origen = k*f+1
    if metodo == "proth":
        e, g, _, _ = parametros(*PROTH, d)
        k0 = (origen-1)//g+1
        k0 += 1-k0 % 2
        p = 2
    else:
        e, g, _, _ = parametros(3, 0, d)
        p, k0 = 3, k+2
    n0 = k0*g+1
    assert n0 > origen and k0+2*LIMITE < g
    if metodo == "azar":
        rng = random.Random(semilla)
    r = origen % 400
    intentos = preparacion = 0
    for lote in sobrevivientes(n0, 2*g, criba):
        t = perf_counter_ns()
        if metodo == "pares":
            lote.sort(key=lambda j: -riesgo.estimar(*par(r, (r+2*(j+1)) % 400)))
        elif metodo == "azar":
            rng.shuffle(lote)
        preparacion += perf_counter_ns()-t
        for j in lote:
            intentos += 1
            n = fmpz(n0+2*j*g)
            t = perf_counter_ns()
            prueba = probar(n, [p])
            if prueba:
                fin = perf_counter_ns()
                return ["primo", e, k0+2*j, j+1, intentos, prueba[0], preparacion,
                        t-inicio, fin-t, fin-inicio]
    return ["agotada", e, "", "", intentos, "", preparacion, perf_counter_ns()-inicio, 0, ""]


def main():
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    print(platform.platform(), platform.python_version(), flint.__version__, flint.__FLINT_VERSION__)
    xs = {d: origenes(d) for d in LIMITES}
    cribas = {299: tabla(10000), 1000: tabla(65536)}
    with (Path("entrenamiento.csv").open("x", newline="") as a,
          Path("busquedas.csv").open("x", newline="") as b,
          Path("saltos-grandes.csv").open("x", newline="") as c,
          Path("ajuste.csv").open("x", newline="") as t):
        historial, busquedas, saltos, ajuste = [csv.writer(x, lineterminator="\n") for x in (a,b,c,t)]
        historial.writerow(["k", "testigo", "evaluados"])
        busquedas.writerow("cifras tramo turno metodo k_inicial estado exponente k_final posicion evaluados testigo ordenar_ns busqueda_ns prueba_ns total_ns".split())
        saltos.writerow("cifras tramo modelo origen destino distancia pronostico_mediana pronostico_moda horizonte probabilidad".split())
        ajuste.writerow(["transiciones", "evaluados", "tiempo_ns"])
        riesgo, datos, tiempo = entrenar(cribas[299])
        assert datos[-1][0] < min(xs[299])
        historial.writerows(datos)
        ajuste.writerow([NENTRENO, riesgo.casos[0][None], tiempo])
        a.flush()
        t.flush()
        print("Ajuste", tiempo/1e9, "s, tasa", riesgo.tasa, flush=True)
        for d in LIMITES:
            criba = cribas[d]
            escala = (298.5/(d-.5)*prod(1-1/p for p in cribas[299])/prod(1-1/p for p in criba))
            rng = random.Random(160_000+d)
            for i, k in enumerate(xs[d], 1):
                pred, h = predecir(d, k, riesgo, escala, criba)
                orden = METODOS.copy()
                rng.shuffle(orden)
                filas = {}
                for turno, metodo in enumerate(orden, 1):
                    fila = buscar(d, k, metodo, criba, riesgo, d*10000+i)
                    busquedas.writerow([d, i, turno, metodo, k, *fila])
                    filas[metodo] = fila
                if filas["creciente"][0] == "primo":
                    j = filas["creciente"][3]
                    for nombre, (med, moda, prob) in zip(("criba", "desplazamiento", "pares"), pred):
                        saltos.writerow([d, i, nombre, (k+1) % 400, (k+2*j+1) % 400, j, med, moda, h, prob])
                b.flush()
                c.flush()
                if i % 16 == 0 or d == 1000:
                    print(d, i, flush=True)


if __name__ == "__main__":
    main()
