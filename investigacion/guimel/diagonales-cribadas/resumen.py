"""Resumir el pronóstico y el tiempo mediante remuestreo emparejado."""

import csv
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean, median

import numpy as np

from ordinarios import intervalos


def leer(n):
    with Path(n+".csv").open() as f:
        return list(csv.DictReader(f))


def escribir(n, header, datos):
    with Path(n+".csv").open("w",newline="") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(header.split())
        w.writerows(datos)


def pronosticos():
    grupos=defaultdict(lambda:defaultdict(list))
    for r in leer("pronosticos"):
        grupos[r["criba"]][r["modelo"]].append(
            [float(r[c]) for c in ("casos","aciertos","suma_error","suma_brier")])
    gs=defaultdict(list)
    for r in leer("saltos"):
        h,med,moda,real=map(int,(r[c] for c in ("horizonte","mediana","moda","salto")))
        gs[r["cifras"],r["modelo"],r["region"]].append(
            [1,int(moda==real),abs(med-real),(float(r["probabilidad"])-(real<=h))**2])
    for (d,m,b),rows in gs.items():
        grupos[d+" cifras"][m].append(np.sum(rows,axis=0))
    salida=[]
    for g,variantes in grupos.items():
        control=np.asarray(variantes["criba"])
        for m,rs in variantes.items():
            x=np.asarray(rs)
            n,a,e,b=x.sum(axis=0)
            assert np.array_equal(x[:,0],control[:,0])
            intv=[u for c in (1,2,3) for u in intervalos(x[:,[c,0]],control[:,[c,0]])[2:]]
            salida.append([g,m,int(n),int(a),a/n,e/n,b/n,*intv])
    escribir("resumen-pronostico","serie modelo casos aciertos tasa error brier li_tasa ls_tasa li_error ls_error li_brier ls_brier",salida)


def velocidades():
    datos=defaultdict(dict)
    for r in leer("busquedas"):
        clave=(r["region"],r["consulta"])
        datos[r["cifras"],r["metodo"]][clave]=r
    costo=json.loads(Path("ajuste.json").read_text())["ns"]
    origenes=leer("origenes")
    salida=[]
    for d in ("299","1000"):
        grupos={m:datos[d,m] for m in ("creciente","diagonales","proth")}
        claves=sorted(grupos["creciente"])
        control=grupos["diagonales"]
        assert all(set(g)==set(claves) for g in grupos.values())
        def valores(g,c):
            return [int(g[k][c]) for k in claves]
        def acumular(g):
            return np.array([sum(int(v["total_ns"]) for (b,_),v in g.items() if int(b)==i)
                             for i in range(1,9)])
        ii=np.random.default_rng(20806).integers(0,8,(10000,8))
        h=sum(int(r["tiempo_ns"]) for r in origenes if r["cifras"]==d)
        for m,g in grupos.items():
            t=valores(g,"total_ns")
            costo_fijo=(h+costo if m=="diagonales" else h)
            n=len(t)
            assert n==(256 if d=="299" else 48)
            if m=="diagonales":
                victorias, razon, li, ls = [""]*4
            else:
                x,y=acumular(g),acumular(control)
                razon=x.sum()/y.sum()
                li,ls=np.quantile(x[ii].sum(axis=1)/y[ii].sum(axis=1),[.025,.975])
                victorias=sum(v>u for v,u in zip(t,valores(control,"total_ns")))
            siguiente=sum(g[k]["k"]==grupos["creciente"][k]["k"] for k in claves) if m!="proth" else ""
            salida.append([d,m,n,mean(valores(g,"evaluados")),mean(t)/1e6,median(t)/1e6,
                           (sum(t)+costo_fijo)/n/1e6,siguiente,victorias,razon,li,ls])
    escribir("resumen-tiempos","cifras metodo casos evaluados media_ms mediana_ms con_origen_y_ajuste_ms siguiente victorias_diagonales razon li ls",salida)


if __name__=="__main__":
    pronosticos()
    velocidades()
