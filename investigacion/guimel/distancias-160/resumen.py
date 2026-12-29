"""Resúmenes de las distancias y de la comparación emparejada de tiempos."""

import csv
import random
from collections import defaultdict
from pathlib import Path
from statistics import mean, median


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def escribir(nombre, encabezado, filas):
    with Path(nombre+".csv").open("w", encoding="utf8", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow(encabezado.split())
        w.writerows(filas)


def intervalo(pares):
    # Cociente de sumas. Para diferencias de error, el denominador es el número de casos.
    rng = random.Random(160400)
    valores = []
    for i in range(10000):
        x = y = 0
        for a, b in rng.choices(pares, k=len(pares)):
            x += a
            y += b
        valores.append(x/y)
    valores.sort()
    return (sum(a for a, b in pares)/sum(b for a, b in pares), valores[249], valores[9749])


def redondear(xs):
    return [round(x, 8) for x in xs]


def distancias():
    datos = defaultdict(lambda: defaultdict(dict))
    for f in leer("ordinarios"):
        s, m, i = f["serie"], f["modelo"], int(f["bloque"])
        assert i not in datos[s][m]
        datos[s][m][i] = tuple(float(f[c]) for c in
                                "casos suma_error aciertos suma_brier suma_saltos".split())
    for f in leer("saltos-grandes"):
        s, m, i = f["cifras"], f["modelo"], int(f["tramo"])
        verdad = int(f["distancia"])
        assert i not in datos[s][m]
        datos[s][m][i] = (1, abs(verdad-int(f["pronostico_mediana"])),
                          int(int(f["pronostico_moda"]) == verdad),
                          (float(f["probabilidad"])-int(verdad <= int(f["horizonte"])))**2, verdad)
    filas = []
    for serie, metodos in datos.items():
        assert len(metodos) == {"columna": 6, "union": 5, "299": 3, "1000": 3}[serie]
        for m, bloques in metodos.items():
            assert len(bloques) == {"columna": 20, "union": 20, "299": 256, "1000": 48}[serie]
            control = metodos["criba"]
            assert all(v[0] == control[i][0] and v[4] == control[i][4] for i, v in bloques.items())
            n, err, ac, br, saltos = map(sum, zip(*bloques.values()))
            dif = [(v[1]-control[i][1], v[0]) for i, v in bloques.items()]
            IC = intervalo(dif) if m != "criba" else (0, 0, 0)
            filas.append([serie, m, int(n), int(ac), *redondear([ac/n, saltos/n, err/n, br/n, *IC])])
    escribir("pronosticos", "serie modelo casos aciertos proporcion media_salto error_medio brier "
             "error_menos_criba inferior95 superior95", filas)


def rendimiento():
    datos = defaultdict(lambda: defaultdict(dict))
    for f in leer("busquedas"):
        d, m, i = int(f["cifras"]), f["metodo"], int(f["tramo"])
        assert f["estado"] == "primo" and i not in datos[d][m]
        datos[d][m][i] = {k: int(f[k]) for k in "evaluados posicion ordenar_ns busqueda_ns prueba_ns total_ns".split()}
    t = int(leer("ajuste")[0]["tiempo_ns"])
    filas = []
    for d, metodos in datos.items():
        elegido = metodos["pares"]
        asc = metodos["creciente"]
        for m, bloques in metodos.items():
            assert len(bloques) == (256 if d == 299 else 48)
            tiempos = [v["total_ns"] for v in bloques.values()]
            pares = [(v["total_ns"], elegido[i]["total_ns"]) for i, v in bloques.items()]
            iguales = sum(v["posicion"] == asc[i]["posicion"] for i, v in bloques.items())
            if m == "pares":
                ganadas, razon = "", [""]*3
            else:
                ganadas, razon = sum(x > y for x, y in pares), redondear(intervalo(pares))
            medias = [mean(v[c] for v in bloques.values())/1e6
                      for c in ("ordenar_ns", "busqueda_ns", "prueba_ns")]
            carga = t if m == "pares" else 0
            medidas = [mean(v["evaluados"] for v in bloques.values()), *medias,
                       mean(tiempos)/1e6, median(tiempos)/1e6, (sum(tiempos)+carga)/len(tiempos)/1e6]
            filas.append([d, m, len(bloques), *redondear(medidas), iguales if m != "proth" else "",
                          ganadas, *razon])
    escribir("rendimiento", "cifras metodo casos evaluados orden_ms busqueda_ms prueba_ms total_ms "
             "mediana_ms con_ajuste_ms mismo_primero victorias_pares razon_control_pares inferior95 superior95", filas)


if __name__ == "__main__":
    distancias()
    rendimiento()
