"""Estadísticas a partir del CSV crudo. No se necesita FLINT."""

import csv
import random
from collections import defaultdict
from itertools import combinations_with_replacement
from math import gcd
from pathlib import Path
from statistics import correlation, linear_regression, mean, median

from auditar import COLUMNAS, TRAMOS, V, PROTH, LIBRE

NOMBRES = dict(zip(V, "אבגדהוזחטיכלמנסעפצקרשת"))
SUMAS = defaultdict(list)
for largo in (1, 2, 3):
    for c in combinations_with_replacement(V, largo):
        SUMAS[sum(c)].append(c)


def cola(r):
    if r <= 0:
        return ""
    return "".join(NOMBRES[v] for v in (r//100*100, r//10 % 10*10, r % 10) if v)


def guardar(nombre, encabezado, filas):
    with Path(nombre).open("w", encoding="utf8", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow(encabezado.split())
        w.writerows(filas)


def cargar():
    datos = defaultdict(lambda: defaultdict(list))
    with Path("tiempos.csv").open(encoding="utf8") as archivo:
        for fila in csv.DictReader(archivo):
            for c in "cifras base resto exponente tramo posiciones evaluados busqueda_ns prueba_ns total_ns cpu_ns".split():
                fila[c] = int(fila[c])
            datos[fila["fase"], fila["cifras"]][fila["base"], fila["resto"]].append(fila)
    for g, series in datos.items():
        for s, casos in series.items():
            assert [f["tramo"] for f in casos] == list(range(1, TRAMOS[g]+1)), (g, s)
    return datos


def estadisticas(datos):
    filas = []
    for (fase, d), series in datos.items():
        ranking = sorted(series, key=lambda s: (sum(f["estado"] != "primo" for f in series[s]),
                                               sum(f["total_ns"] for f in series[s]), s))
        for puesto, (b, r) in enumerate(ranking, 1):
            casos = series[b, r]
            cuenta = sum(f["estado"] == "primo" for f in casos)
            formula = "" if r < 1 or b == 3 else "+".join(map(str, SUMAS[b][0]))
            tiempos = [round(fn(f[c] for f in casos)/1e6, 6) for c, fn in
                       [("total_ns", mean), ("total_ns", median), ("busqueda_ns", mean),
                        ("prueba_ns", mean), ("cpu_ns", mean)]]
            medias = [round(mean(f[c] for f in casos), 4) for c in ("posiciones", "evaluados")]
            filas.append([fase, d, puesto, b, r, cola(r), formula, casos[0]["exponente"],
                          casos[0]["primos"], len(casos), cuenta, *tiempos, *medias])
    guardar("resumen.csv", "fase cifras puesto base resto cola suma_base exponente primos tramos certificados "
            "media_ms mediana_ms busqueda_ms prueba_ms cpu_ms posiciones evaluados", filas)


def contraste(control, alternativa):
    assert len(control) == len(alternativa)
    if any(f["estado"] != "primo" for f in control+alternativa):
        raise ValueError("Hay ventanas sin certificado. Revisar los fallos antes de interpretar las razones")
    pares = [(x["total_ns"], y["total_ns"]) for x, y in zip(control, alternativa)]
    victorias = sum(x > y for x, y in pares)
    def razon(muestra):
        return sum(x for x, y in muestra) / sum(y for x, y in muestra)
    rng = random.Random(220400)
    razones = sorted(razon(rng.choices(pares, k=len(pares))) for _ in range(10000))
    cpu = sum(x["cpu_ns"] for x in control) / sum(x["cpu_ns"] for x in alternativa)
    orden = sorted(pares, key=lambda par: par[0]-par[1])
    return [len(pares), victorias, *[round(v, 5) for v in
            (razon(pares), razones[249], razones[9749], cpu, razon(orden[:-3]), razon(orden[3:]))]]


def comparar(datos):
    sel = datos["seleccion", 299]
    b, r = elegida = min((s for s in sel if s[1] > 0 and all(f["estado"] == "primo" for f in sel[s])),
                         key=lambda s: (sum(f["total_ns"] for f in sel[s]), s))
    filas = []
    print("Finalista", elegida)
    for d in (299, 1000):
        reserva = datos["reserva", d]
        for ref in dict.fromkeys([PROTH, LIBRE, (b, 0)]):
            casos = reserva.get(ref, reserva[elegida])
            if ref not in reserva:
                assert r == 1 and b**reserva[elegida][0]["exponente"] % 400 == 0
            filas.append([d, b, r, *ref, *contraste(casos, reserva[elegida])])
        filas.append([d, 3, 7, 3, 3, *contraste(reserva[3, 3], reserva[3, 7])])
    guardar("contrastes.csv", "cifras base resto base_control resto_control tramos victorias "
            "razon inferior95 superior95 razon_cpu sin_tres_mas_favorables sin_tres_menos_favorables", filas)


def estabilidad(datos):
    grupos = datos["barrido", 299]
    formas = defaultdict(list)
    rangos = []
    for mitad in (0, 8):
        orden = sorted(COLUMNAS, key=lambda s: sum(f["total_ns"] for f in grupos[s][mitad:mitad+8]))
        rangos.append({s: i for i, s in enumerate(orden, 1)})
    x, y = rangos
    filas = []
    for s in COLUMNAS:
        r = s[1]
        forma = (1 if r % 100 >= 10 else 0) + (2 if r >= 100 else 0) + 1
        formas[forma].extend(grupos[s])
        medias = [round(mean(f["total_ns"] for f in grupos[s][i:i+8])/1e6, 6) for i in (0, 8)]
        filas.append([r, cola(r), forma, *medias, x[s], y[s]])
    guardar("columnas.csv", "resto letras forma primeros_ocho_ms ultimos_ocho_ms puesto_1 puesto_2", filas)
    print("Rangos entre mitades", correlation([x[s] for s in COLUMNAS], [y[s] for s in COLUMNAS]))
    print("Entre los 10 primeros dos veces", [s for s in COLUMNAS if max(x[s], y[s]) <= 10])
    for forma, casos in sorted(formas.items()):
        print("Forma", forma, len(casos)//16, "columnas. Tiempo medio y candidatos",
              round(mean(f["total_ns"] for f in casos)/1e6, 4), round(mean(f["evaluados"] for f in casos), 3))
    todos = [f for s in COLUMNAS for f in grupos[s]]
    print("Correlación entre tiempo y candidatos",
          correlation([f["total_ns"] for f in todos], [f["evaluados"] for f in todos]))
    # Análisis descriptivo posterior. El número de candidatos se conoce al terminar.
    medias = {s: mean(f["total_ns"]/1e6 for f in grupos[s][:8]) for s in COLUMNAS}
    antes = [f for s in COLUMNAS for f in grupos[s][:8]]
    despues = [f for s in COLUMNAS for f in grupos[s][8:]]
    pendiente, ordenada = linear_regression([f["evaluados"] for f in antes],
                                            [f["total_ns"]/1e6 for f in antes])
    print("Ordenada y pendiente por candidato (ms)", ordenada, pendiente)
    comun = mean(medias.values())
    for modelo, estimar in [("Media general", lambda f: comun),
                            ("Media por terminación", lambda f: medias[3, f["resto"]]),
                            ("Con candidatos observados", lambda f: ordenada+pendiente*f["evaluados"])]:
        error = mean(abs(f["total_ns"]/1e6-estimar(f)) for f in despues)
        print(modelo, "error absoluto medio (ms)", error)
    for fase in ("barrido", "seleccion"):
        g = datos[fase, 299]
        print(fase, "exitos", sum(f["estado"] == "primo" for casos in g.values() for f in casos))
    guardar("combinaciones.csv", "suma letras valores resto400 admite_primos_grandes_con_tav",
            ([s, "".join(NOMBRES[v] for v in reversed(c)), "+".join(map(str, c)),
              s % 400, int(gcd(s, 400) == 1)] for s in sorted(SUMAS) for c in SUMAS[s]))


if __name__ == "__main__":
    datos = cargar()
    assert datos.keys() == TRAMOS.keys()
    estadisticas(datos)
    estabilidad(datos)
    comparar(datos)
