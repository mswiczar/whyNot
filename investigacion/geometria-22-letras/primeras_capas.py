"""Primeras repeticiones en la muestra y el intervalo completo de 2 a 47.999.

No modifica el estudio previo. Requiere Python 3.9+ y solo la biblioteca estándar.
"""

import argparse
import csv
from collections import Counter, defaultdict
from itertools import accumulate
from math import gcd, isqrt
from statistics import median

from verificar import BASE, FIN, INICIO, VALORES, criba, formas, marca, minimo, texto_csv


LIMITE = FIN + 399
CABECERA = ("numero", "letras_minimas", "primera_capa", "letras_en_primera",
            "rayos_distintos", "cantidades_de_grupos", "repartos_por_rayo")


def minimos_y_cantidades():
    """Mínimo y empates por suma de letras, independientemente de la regla de 400."""
    largos = [0] + [LIMITE + 1] * LIMITE
    maneras = [1] + [0] * LIMITE
    for v in VALORES:
        for n in range(v, LIMITE + 1):
            nuevo = 1 + largos[n - v]
            if nuevo < largos[n]:
                largos[n] = nuevo
                maneras[n] = maneras[n - v]
            elif nuevo == largos[n]:
                maneras[n] += maneras[n - v]
    assert all(minimo(n) == largos[n] for n in range(1, LIMITE + 1))
    return largos, maneras


def tabla_de_productos(largos):
    """Usar ambas orientaciones de los productos escolares. Cada bloque vale al menos 2."""
    tabla = defaultdict(list)
    for valor in range(2, LIMITE // 2 + 1):
        for copias in range(2, LIMITE // valor + 1):
            tabla[copias * valor].append((copias * largos[valor], copias, valor))
    return tabla


def escribir(grupos, bloque):
    piezas = [str(v) if k == 1 else f"{k}×{v}" for v, k in bloque]
    return f"{grupos}×({'+'.join(piezas)})"


def primeras(n, opciones, largos, maneras):
    """Identificar cada punto por el número máximo de copias y un bloque indivisible."""
    largo = min(x[0] for x in opciones)
    rayos = set()
    cantidades = set()
    # Control de la longitud por otra vía, usando la fórmula para cada lado.
    alternativas = [k * minimo(n // k) for d in range(2, isqrt(n) + 1)
                    if n % d == 0 for k in (d, n // d)]
    assert largo == min(alternativas)
    for longitud, copias, valor in opciones:
        if longitud != largo:
            continue
        cantidades.add(copias)
        bloques = formas(valor, largos[valor])
        assert len(bloques) == maneras[valor]
        for b in bloques:
            cuenta = Counter(b)
            assert b[0] > 1 and sum(b) == valor
            g = gcd(*cuenta.values())
            bloque = tuple((v, cantidad // g) for v, cantidad in cuenta.items())
            grupos = copias * g
            assert grupos * sum(v * c for v, c in bloque) == n
            assert grupos * sum(c for _, c in bloque) == largo
            assert gcd(*(c for _, c in bloque)) == 1
            rayos.add((grupos, bloque))
    assert rayos and {k for k, _ in rayos} <= cantidades
    return largo - largos[n], largo, sorted(rayos), sorted(cantidades)


def contar_por_intersecciones(n, largo, cantidades, largos, maneras):
    """Control sin enumerar vectores. Dos repartos coinciden en los múltiplos del mcm."""
    from math import lcm

    coeficientes = Counter()
    for k in cantidades:
        cambios = Counter({k: 1})
        for otro, signo in coeficientes.items():
            cambios[lcm(k, otro)] -= signo
        coeficientes.update(cambios)
    return sum(signo * maneras[n // k] for k, signo in coeficientes.items()
               if k * largos[n // k] == largo)


def muestra_anterior(primo):
    """Volver a formar los pares y controlar las seis columnas previas por resto."""
    pareja = {}
    tipos = defaultdict(Counter)
    for n in range(INICIO, FIN):
        m = n + 400
        if gcd(n, 30) != 1 or gcd(m, 30) != 1:
            continue
        assert n not in pareja and m not in pareja
        pareja[n], pareja[m] = m, n
        tipos[n % 400]["".join("P" if primo[i] else "C" for i in (n, m))] += 1
    with (BASE / "censo.csv").open(encoding="utf-8") as f:
        datos = {int(fila["resto"]): fila for fila in csv.DictReader(f)}
    assert len(pareja) == 11520 and tipos.keys() == datos.keys()
    for r, t in tipos.items():
        assert all(t[k] == int(datos[r][k]) for k in ("PP", "PC", "CP", "CC"))
    return pareja, datos


def control_pequenos(resultados):
    """Enumerar todos los puntos de todas las longitudes hasta 35, sin usar productos."""
    for n in range(2, 36):
        por_largo = {}
        for largo in range(1, n + 1):
            total = sum(map(marca, formas(n, largo)))
            if total:
                por_largo[largo] = total
        if por_largo:
            l = min(por_largo)
            assert resultados[n][3:5] == (l, por_largo[l])
        else:
            assert n not in resultados


def comprobar_ejemplos(resultados):
    """Comparar las marcas iniciales con la enumeración de puntos del trabajo previo."""
    with (BASE / "ejemplos.csv").open(encoding="utf-8") as f:
        for fila in csv.DictReader(f):
            n = int(fila["n"])
            if fila["clase"] == "primo":
                assert n not in resultados
                continue
            e, _, rayos = resultados[n][2:5]
            marcas = [int(fila[f"repetibles_{j}"]) for j in range(6)]
            assert not any(marcas[:e])
            if e < 6:
                assert marcas[e] == rayos


def resumen(filas, titulo):
    hist = Counter(f[2] for f in filas)
    print(titulo, "· compuestos", len(filas), "· capas ocupadas", len(hist))
    print("Capas mín./mediana/máx.", min(hist), median(f[2] for f in filas), max(hist))
    print("Moda", hist.most_common(1), "· longitudes, mediana", median(f[3] for f in filas))
    print("Con varios rayos", sum(f[4] > 1 for f in filas), "· rayos", sum(f[4] for f in filas))
    print("Con varios repartos de grupos", sum("|" in f[5] for f in filas))
    return hist


def censo():
    primo = criba(LIMITE)
    pareja, anterior = muestra_anterior(primo)
    largos, maneras = minimos_y_cantidades()
    opciones = tabla_de_productos(largos)
    assert set(opciones) == {n for n in range(2, LIMITE + 1) if not primo[n]}
    resultados = {}
    tempranos, mixtos = Counter(), Counter()
    for n in sorted(opciones):
        e, l, rayos, cantidades = primeras(n, opciones[n], largos, maneras)
        assert len(rayos) == contar_por_intersecciones(n, l, cantidades, largos, maneras)
        resultados[n] = (n, largos[n], e, l, len(rayos), " | ".join(map(str, cantidades)),
                         " | ".join(escribir(k, b) for k, b in rayos))
        if n in pareja:
            assert e >= 5
            if e == 5:
                tempranos[n % 400] += 1
                mixtos[n % 400] += int(primo[pareja[n]])
    formas.cache_clear()
    for r, fila in anterior.items():
        assert tempranos[r] == int(fila["compuestos_marca_hasta_5"])
        assert mixtos[r] == int(fila["mixtos_marca_hasta_5"])
    control_pequenos(resultados)
    comprobar_ejemplos(resultados)
    muestra = [f for n, f in resultados.items() if n in pareja]
    todos = list(resultados.values())
    assert len(muestra) == 7216 and len(todos) == 43052
    assert resultados[28][2:5] == (2, 4, 4)  # 7+7+7+7 admite dos y cuatro grupos
    assert resultados[23177][2:6] == (17, 77, 22, "7 | 11")
    assert resultados[44521][2:5] == (519, 633, 5)
    a = resumen(muestra, "Muestra")
    b = resumen(todos, "Intervalo entero")
    capas = range(max(b) + 1)
    ha = list(accumulate(a[c] for c in capas))
    hb = list(accumulate(b[c] for c in capas))
    assert ha[-1] == len(muestra) and hb[-1] == len(todos)
    hist = [("capa", "muestra", "acumulado_muestra", "intervalo", "acumulado_intervalo")]
    hist.extend((c, a[c], ha[c], b[c], hb[c]) for c in capas)
    return {"primera-capa-muestra.csv": [CABECERA, *muestra],
            "primera-capa-intervalo.csv": [CABECERA, *todos], "distribucion.csv": hist}


def main():
    if not __debug__:
        raise RuntimeError("Ejecutá sin -O para conservar las comprobaciones.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="regenerar los tres CSV")
    args = parser.parse_args()
    for nombre, filas in censo().items():
        ruta = BASE / nombre
        texto = texto_csv(filas)
        if args.generar:
            ruta.write_text(texto, encoding="utf-8")
        elif ruta.read_text(encoding="utf-8") != texto:
            raise ValueError(f"No coincide {nombre}")
        print(nombre, len(filas) - 1, "filas OK")


if __name__ == "__main__":
    main()
