"""Estadísticas emparejadas por región. Se regeneran solo las tablas derivadas."""

import csv
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean, median

import numpy as np
from verificar import leer


def guardar(nombre, nombres, filas):
    with Path(nombre+".csv").open("w", newline="") as archivo:
        w = csv.writer(archivo, lineterminator="\n")
        w.writerow(nombres.split())
        for fila in filas:
            w.writerow([round(float(x), 9) if isinstance(x,(float,np.floating)) else x for x in fila])


def intervalo(x, y, cociente=True):
    """Razón de totales o diferencia de proporciones, sobre las mismas regiones."""
    assert len(x) == len(y) and len(x) in (8,20,32)
    ii = np.random.default_rng(160440).integers(0, len(x), (10000,len(x)))
    x, y = np.asarray(x, dtype="d"), np.asarray(y, dtype="d")
    def medida(a, b):
        if cociente:
            return a/b
        return a[...,0]/a[...,1]-b[...,0]/b[...,1]
    valor = medida(x.sum(axis=0), y.sum(axis=0))
    estimaciones = medida(x[ii].sum(axis=1), y[ii].sum(axis=1))
    return [valor, *np.quantile(estimaciones,[.025,.975])]


def distancias():
    datos = defaultdict(lambda: defaultdict(list))
    for f in leer("ordinarios"):
        datos[f["corte"]][f["modelo"]].append(f)
    for f in leer("tres-columnas"):
        datos["tres_"+f["filtro"]][f["modelo"]].append(f)
    sal = leer("saltos")
    for f in leer("replica"):
        sal.append(dict(f,cifras="replica299"))
    for d in ("299","1000","replica299"):
        for metodo in ("criba","conjunto"):
            for b in range(1,33 if d == "replica299" else 9):
                casos = [f for f in sal if f["cifras"] == d and int(f["region"]) == b and f["modelo"] == metodo]
                assert len(casos) == {"299":32,"1000":6,"replica299":64}[d]
                datos[d][metodo].append(dict(
                    bloque=b, casos=len(casos), salto=sum(int(f["real"]) for f in casos),
                    error=sum(abs(int(f["real"])-int(f["mediana"])) for f in casos),
                    aciertos=sum(f["real"] == f["moda"] for f in casos),
                    brier=sum((float(f["probabilidad"])-int(int(f["real"]) <= int(f["horizonte"])))**2
                              for f in casos)))
    filas = []
    for serie, metodos in datos.items():
        base = metodos["base" if serie.startswith("tres_") else "criba"]
        for m, bloques in metodos.items():
            assert [(int(f["bloque"]),int(f["casos"]),int(f["salto"])) for f in bloques] == [
                (int(f["bloque"]),int(f["casos"]),int(f["salto"])) for f in base]
            n, salto, errores, aciertos, brier = [sum(float(f[k]) for f in bloques)
                for k in ("casos","salto","error","aciertos","brier")]
            def dif(k):
                return intervalo(*[[(float(f[k]), int(f["casos"])) for f in parte]
                                   for parte in (bloques,base)], False)
            filas.append([serie, m, int(n), salto/n, errores/n, int(aciertos), aciertos/n,
                          brier/n, *dif("error"), *dif("aciertos"), *dif("brier")])
    guardar("pronosticos", "serie modelo casos salto error aciertos tasa brier dif_error li ls "
            "dif_tasa li_tasa ls_tasa dif_brier li_brier ls_brier", filas)


def tiempos():
    crudos = leer("tiempos")
    assert len(crudos) == 912 and all(f["estado"] == "primo" for f in crudos)
    ajuste = json.loads(Path("modelo-grandes.json").read_text())["ajuste_ns"]
    resultados = []
    for d in ("299","1000"):
        h = sum(int(f["tiempo_ns"]) for f in leer("regiones") if f["cifras"] == d)
        datos = {m: [f for f in crudos if f["metodo"] == m and f["cifras"] == d]
                 for m in ("creciente","conjunto","proth")}
        def totales(m):
            return [sum(int(f["total_ns"]) for f in datos[m] if int(f["region"]) == i) for i in range(1,9)]
        for m, casos in datos.items():
            assert [(f["region"],f["q"]) for f in casos] == [(f["region"],f["q"]) for f in datos["conjunto"]]
            n = len(casos)
            t = [int(f["total_ns"]) for f in casos]
            ms = [mean(int(f[k]) for f in casos)/1e6 for k in ("prioridad_ns","busqueda_ns","prueba_ns")]
            if m == "conjunto":
                contraste = [""]*4
                amortizado = (sum(t)+h+ajuste)/n
            else:
                contraste = [sum(a > int(f["total_ns"]) for a,f in zip(t,datos["conjunto"])),
                              *intervalo(totales(m),totales("conjunto"))]
                amortizado = mean(t)
            iguales = sum(f["k"] == a["k"] for f,a in zip(casos,datos["creciente"])) if m != "proth" else ""
            resultados.append([d,m,n,mean(int(f["evaluados"]) for f in casos),*ms,
                               mean(t)/1e6, median(t)/1e6, amortizado/1e6, iguales, *contraste])
    guardar("velocidad", "cifras metodo casos evaluados prioridad_ms busqueda_ms prueba_ms media_ms "
            "mediana_ms amortizado_ms mismo_primero victorias_conjunto razon li ls", resultados)


def evolucion():
    datos = leer("retardos")
    filas = []
    for a in ("fila","altura"):
        for lag in (1,2,4,8,16):
            for grupo in ("todas","repite"):
                fs = [f for f in datos if f["alineacion"] == a and int(f["retardo"]) == lag and f["grupo"] == grupo]
                c,s,p = [sum(int(f[k]) for f in fs) for k in ("celdas","sobrevivientes","primos")]
                filas.append([a,lag,grupo,c,s,p,p/c,p/s])
    guardar("evolucion", "alineacion retardo grupo celdas sobrevivientes primos tasa tasa_filtrada",filas)
    datos = leer("diagonales")
    filas = []
    for paso in (798,800,802):
        fs = [f for f in datos if int(f["paso"]) == paso]
        ref = [f for f in datos if f["paso"] == "802"]
        assert [(f["bloque"],f["origenes"]) for f in fs] == [(f["bloque"],f["origenes"]) for f in ref]
        c,s,p = [sum(int(f[k]) for f in fs) for k in ("origenes","sobrevivientes","primos")]
        def diferencia(den):
            return intervalo(*[[(int(f["primos"]),int(f[den])) for f in t] for t in (fs,ref)], False)
        filas.append([paso,c,s,p,p/c,p/s,*diferencia("origenes"),*diferencia("sobrevivientes")])
    guardar("contrastes", "paso origenes sobrevivientes primos tasa tasa_filtrada diferencia_con_802 li ls "
            "diferencia_filtrada li_filtrada ls_filtrada",filas)


if __name__ == "__main__":
    distancias()
    tiempos()
    evolucion()
