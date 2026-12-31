"""Preparar el resumen de la reserva y auditar sus certificados."""

import csv
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from math import gcd, isqrt
from pathlib import Path
from statistics import mean, median

import numpy as np
from flint import fmpz

from banco import CORRIDAS, LIMITES, METODOS, UMBRALES, cortes

REF = {299:10000, 1000:65536}


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def clave(r):
    return int(r["tramo"]), int(r["corte"])


def resumen():
    tabla = {(int(r["cifras"]), int(r["limite"])): r for r in leer("preparacion")}
    resultados = defaultdict(list)
    for r in leer("banco"):
        resultados[int(r["cifras"]),r["fase"],int(r["limite"]),r["metodo"]].append(r)
    rng = np.random.default_rng(20806)
    jj = rng.integers(0,8,(10000,8))
    with Path("resumen.csv").open("w",newline="") as f:
        w = csv.writer(f,lineterminator="\n")
        w.writerow("cifras limite metodo seleccionado consultas media_ms mediana_ms regla_ms criba_ms "
                   "evaluados frio_medio_estimado_ms amortizado_ms victorias razon li ls".split())
        for d in LIMITES:
            def media(etapa,limite):
                rs = resultados[d,etapa,limite,"fases"]
                assert len(rs)==3*CORRIDAS[d]
                return mean(int(r["total_ns"]) for r in rs)
            ganador = min(UMBRALES,key=lambda limite:media("ajuste",limite))
            control = sorted(resultados[d,"reserva",REF[d],"directa"],key=clave)
            tiempo = lambda rs: np.array([int(r["total_ns"]) for r in rs],dtype=np.int64)
            grupos = lambda rs: tiempo(rs).reshape(8,CORRIDAS[d]).sum(axis=1)
            referencia = grupos(control)
            for limite, metodo in METODOS:
                rs = sorted(resultados[d,"reserva",limite,metodo],key=clave)
                assert len(rs)==8*CORRIDAS[d]
                assert list(map(clave,rs))==list(map(clave,control))
                prepara = tabla[d,limite]
                coste = int(prepara["tabla_ns"])+(int(prepara["fases_ns"]) if metodo=="fases" else 0)
                datos = tiempo(rs)
                seleccionado = int(limite==ganador and metodo=="fases")
                medidas = [mean(int(r[c]) for r in rs)/1e6 for c in ("reglas_ns","criba_ns")]
                acumulado = grupos(rs)
                razon = referencia.sum()/acumulado.sum()
                li,ls = np.quantile(referencia[jj].sum(axis=1)/acumulado[jj].sum(axis=1),[.025,.975])
                w.writerow([d,limite,metodo,seleccionado,len(rs),datos.mean()/1e6,float(median(datos))/1e6,
                            *medidas,mean(int(r["evaluados"]) for r in rs),(datos.mean()+coste)/1e6,
                            (datos.mean()+coste/len(rs))/1e6,
                            int((datos<tiempo(control)).sum()),razon,li,ls])


def auditar(tarea):
    d, origen, destino, testigo = tarea
    e = 600 if d==299 else 2040
    f = 3**e
    n = 2*destino*f+1
    z = pow(testigo, (n-1)//3,n)
    assert len(str(n))==d and f*f>n and (n-1)%f==0
    assert pow(z,3,n)==1 and gcd(z-1,n)==1
    ancho = destino-origen
    vivos = bytearray([1])*ancho
    for p in range(5,65537 if d==1000 else 10001,2):
        if all(p%k for k in range(3,isqrt(p)+1,2)):
            t = (-pow(2*f,-1,p)-origen)%p
            if t<ancho:
                vivos[t::p]=bytes(1+(ancho-1-t)//p)
    for i,v in enumerate(vivos):
        if v:
            candidato = fmpz(2*(origen+i)*f+1)
            assert any(pow(fmpz(a),candidato-1,candidato)!=1 for a in (2,3,5,7,11))
    return ancho, sum(vivos)


def verificar():
    anterior = defaultdict(list)
    for f in leer("banco"):
        anterior[int(f["cifras"]),int(f["tramo"]),int(f["corte"])].append(f)
    tareas = []
    for d in LIMITES:
        for etapa,b,js in cortes(d):
            for i,j in enumerate(js,1):
                rs = anterior.pop((d,b,i))
                assert {(int(r["limite"]),r["metodo"]) for r in rs}==set(METODOS)
                assert all(r["fase"]==etapa and int(r["j"])==j for r in rs)
                assert len({(r["j_primo"],r["testigo"]) for r in rs})==1
                for u in UMBRALES:
                    assert len({r["evaluados"] for r in rs if int(r["limite"])==u})==1
                primero = int(rs[0]["j_primo"])
                assert all(int(r["posiciones"])==primero-j+1 for r in rs)
                tareas.append((d,j,primero,int(rs[0]["testigo"])))
    assert not anterior
    with ProcessPoolExecutor(max_workers=2) as pool:
        rs = list(pool.map(auditar,tareas))
    print(len(tareas),"certificados y prefijos verificados",sum(x for x,_ in rs),"descartes",
          sum(y for _,y in rs),"por Fermat tras la criba")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    resumen()
    verificar()
