"""Red de escrituras aditivas sin orden. Python 3.9+, solo biblioteca estándar."""

import argparse
import csv
import io
from collections import Counter
from functools import lru_cache
from itertools import combinations_with_replacement
from math import gcd, isqrt
from pathlib import Path


BASE = Path(__file__).resolve().parent
VALORES = (*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400)
PARTIR = {v: tuple((a, b) for a, b in combinations_with_replacement(VALORES, 2)
                   if a + b == v) for v in VALORES}
EJEMPLOS = (403, 803, 2003, 2803, 3203, 3603, 4003, 4103, 4303,
            4403, 4503, 4703, 4803, 4903, 5621, 8449, 8849)
INICIO, FIN = 4400, 47600  # límite superior excluido para el menor de cada par


def criba(hasta):
    primo = [False, False] + [True] * (hasta - 1)
    for d in range(2, isqrt(hasta) + 1):
        if primo[d]:
            for n in range(d * d, hasta + 1, d):
                primo[n] = False
    return primo


def particiones(valores, hasta):
    """Número de sumas de cada valor, sin ordenar ni fijar longitud."""
    p = [1] + [0] * hasta
    for v in valores:
        for n in range(v, hasta + 1):
            p[n] += p[n - v]
    return p


def minimo(n):
    q, r = divmod(n, 400)
    return q + (r >= 100) + (r // 10 % 10 > 0) + (r % 10 > 0)


@lru_cache(None)
def formas(n, largo, tope=21):
    """Enumeración directa por valor, de mayor a menor. Una tupla por vector."""
    if largo == 0:
        return ((),) if n == 0 else ()
    if largo == 1:
        return ((n,),) if n in VALORES and n <= VALORES[tope] else ()
    resultado = []
    for i in range(tope, -1, -1):
        v = VALORES[i]
        if largo * v < n:
            break
        if v + largo - 1 <= n:
            resultado.extend((v,) + cola for cola in formas(n - v, largo - 1, i))
    return tuple(resultado)


def ventana(n, cantidad=4):
    l = minimo(n)
    assert not formas(n, l - 1)
    capas = [formas(n, l + e) for e in range(cantidad)]
    formas.cache_clear()
    return capas


def separaciones(x):
    for v in set(x):
        i = x.index(v)
        resto = x[:i] + x[i + 1:]
        for a, b in PARTIR[v]:
            yield tuple(sorted((*resto, a, b), reverse=True))


def fusiones(y):
    for a, b in combinations_with_replacement(set(y), 2):
        if a + b not in VALORES or (a == b and y.count(a) < 2):
            continue
        z = list(y)
        z.remove(a)
        z.remove(b)
        yield tuple(sorted((*z, a + b), reverse=True))


def aristas(capas):
    """Dos construcciones independientes para las conexiones entre capas."""
    resultado = []
    for anteriores, siguientes in zip(capas, capas[1:]):
        ab = {(x, y) for x in anteriores for y in separaciones(x)}
        ba = {(x, y) for y in siguientes for x in fusiones(y)}
        assert ab == ba
        resultado.append(ab)
    return resultado


def marca(x):
    # Las tuplas están ordenadas de mayor a menor. Excluimos la de puras álef.
    return x[0] != 1 and gcd(*Counter(x).values()) > 1


def texto_csv(filas):
    salida = io.StringIO()
    csv.writer(salida, lineterminator="\n").writerows(filas)
    return salida.getvalue()


def ejemplos(primo):
    p = particiones(VALORES, max(EJEMPLOS))
    filas = [["n", "clase", "minimo", "c0", "c1", "c2", "c3", "a01", "a12", "a23",
              "repetibles_0", "repetibles_1", "repetibles_2", "repetibles_3",
              "c4", "c5", "repetibles_4", "repetibles_5", "total"]]
    redes = {}
    for n in EJEMPLOS:
        capas = ventana(n, 6)
        conexiones = aristas(capas[:4])
        redes[n] = (capas, conexiones)
        filas.append([n, "primo" if primo[n] else "compuesto", minimo(n),
                      *map(len, capas[:4]), *map(len, conexiones),
                      *(sum(map(marca, capa)) for capa in capas[:4]),
                      *map(len, capas[4:]), *(sum(map(marca, capa)) for capa in capas[4:]), p[n]])
    for a, b in [(3603, 4003), (4003, 4403), (4003, 4803), (4303, 4703), (4503, 4903)]:
        prefijo = (400,) * ((b - a) // 400)
        for c, d in zip(redes[a][0][:4], redes[b][0][:4]):
            assert {prefijo + x for x in c} == set(d)
        for c, d in zip(redes[a][1], redes[b][1]):
            assert {(prefijo + x, prefijo + y) for x, y in c} == d
    for c, d in zip(redes[8449][0], redes[8849][0]):
        assert {(400,) + x for x in c} == set(d)
    assert [x for x in redes[8449][0][5] if marca(x)] == [(400,) * 21 + (7,) * 7]
    assert [x for x in redes[5621][0][5] if marca(x)] == [(400,) * 14 + (3,) * 7]
    assert [x for x in redes[4803][0][2] if marca(x)] == [(400,) * 12 + (1,) * 3]
    assert all(not any(map(marca, capa)) for capa in redes[4003][0] + redes[8849][0])
    assert primo[11] and primo[73] and 11 * 73 == 803
    print("Escrituras de 11, 73 y 803:", p[11], p[73], p[803])
    print("Repetibles de 803 sin la de puras álef:", p[73] + p[11] - 2)
    return texto_csv(filas)


def censo(primo):
    # En la capa L, las letras distintas de tav tienen déficits positivos
    # 400-v, que suman 400L-n. Comparamos con todas las particiones de ese
    # déficit SIN imponer un máximo de letras. La igualdad certifica que al
    # añadir cualquier cantidad de tav no falta ninguna forma.
    por_deficit = particiones([400 - v for v in VALORES[:-1]], 3200)
    filas = [["resto", "c0", "c1", "c2", "c3", "a01", "a12", "a23",
              "PP", "PC", "CP", "CC", "compuestos_marca_hasta_5", "mixtos_marca_hasta_5"]]
    clases, primera, mixta = Counter(), Counter(), Counter()
    vistos = set()
    for r in range(1, 400):
        if gcd(r, 10) != 1:
            continue
        base = INICIO + r
        # Desde q=17 caben todas las colas de las seis capas. Para q menor
        # se retiran tav y se excluyen los puntos que saldrían del ortante.
        referencia = 17 * 400 + r
        capas = ventana(referencia, 6)
        cuentas = list(map(len, capas[:4]))
        pasos = []
        # Cada posición no tav conserva sus multiplicidades en la traslación.
        # Se agrupan los puntos de idénticas condiciones de visibilidad.
        comprobaciones = []
        for e, capa in enumerate(capas):
            l = minimo(referencia) + e
            assert len(capa) == len(set(capa)) == por_deficit[400 * l - referencia]
            if e <= 3:
                assert all(x.count(400) >= 6 for x in capa)
            if e < 3:
                assert all(x.count(400) >= 7 for x in capa)
                pasos.append(sum(len(PARTIR[v]) for x in capa for v in set(x)))
            firmas = set()
            for x in capa:
                cuenta = Counter(x)
                tav = cuenta.pop(400, 0)
                g = gcd(*cuenta.values())
                if g > 1:
                    firmas.add((tav, g))
            comprobaciones.append(firmas)
        def primera_marca(m):
            extra = (m - referencia) // 400
            for e, firmas in enumerate(comprobaciones):
                if any(t + extra >= 0 and gcd(t + extra, g) > 1 for t, g in firmas):
                    return e
            return None
        tipos = Counter()
        con_marca = mixtos = 0
        for n in range(base, FIN, 400):
            par = (n, n + 400)
            if any(gcd(m, 30) != 1 for m in par):
                continue
            assert vistos.isdisjoint(par)
            vistos.update(par)
            tipo = "".join("P" if primo[m] else "C" for m in par)
            tipos[tipo] += 1
            for m in par:
                capa = primera_marca(m)
                assert capa in (5, None)
                if primo[m]:
                    assert capa is None
                else:
                    primera[capa] += 1
                    con_marca += int(capa is not None)
                    if tipo in ("PC", "CP"):
                        mixta[capa] += 1
                        mixtos += int(capa is not None)
        clases.update(tipos)
        filas.append([r, *cuentas, *pasos, *(tipos[t] for t in ("PP", "PC", "CP", "CC")),
                      con_marca, mixtos])
    assert vistos == {n for n in range(INICIO, FIN + 400)
                       if gcd(n, 30) == 1 and
                       any(INICIO <= m < FIN + 400 and gcd(m, 30) == 1
                           for m in (n - 400, n + 400))}
    print("Clases de pares:", dict(clases))
    print("Restos con al menos un par mixto:", sum(f[9] + f[10] > 0 for f in filas[1:]))
    print("Primera capa con repetición (None = sin marca en las seis):")
    print("Todos los compuestos:", dict(primera), "En pares mixtos:", dict(mixta))
    return texto_csv(filas)


def main():
    if not __debug__:
        raise RuntimeError("Ejecutá sin -O para conservar las comprobaciones.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="regenerar los dos CSV")
    args = parser.parse_args()
    primo = criba(FIN + 399)
    assert all(primo[n] == all(n % d for d in range(2, isqrt(n) + 1))
               for n in range(2, len(primo)))
    for nombre, calcular in (("ejemplos", ejemplos), ("censo", censo)):
        datos = calcular(primo)
        ruta = BASE / (nombre + ".csv")
        if args.generar:
            ruta.write_text(datos, encoding="utf-8")
        elif ruta.read_text(encoding="utf-8") != datos:
            raise ValueError(f"No coincide {ruta.name}")
        print(ruta.name, "OK")


if __name__ == "__main__":
    main()
