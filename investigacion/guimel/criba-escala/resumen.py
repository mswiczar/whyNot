"""Separar tiempos observados, preparación y totales reconstruidos."""

import csv
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from math import gcd
from pathlib import Path
from statistics import mean, median
from time import perf_counter_ns

import numpy as np

from ampliar import EXPONENTES, cortes

MODOS = ("directa","fases")


def leer(n):
    with Path(n+".csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def entero(r,c):
    return int(r[c])


def escribir(nombre,header,datos):
    with Path(nombre+".csv").open("w",encoding="utf8",newline="") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(header.split())
        w.writerows(datos)


def validar_pares(d,filas):
    grp=defaultdict(dict)
    for f in filas:
        v=entero(f,"ventana") if d==1000 else 1
        grp[entero(f,"region"),v][f["metodo"]]=f
    validos={(b,i):j for b,i,j in cortes(d)}
    assert len(filas)==2*len(validos) and set(grp)==set(validos)
    datos=[]
    for c,rs in sorted(grp.items()):
        a,b=(rs[m] for m in MODOS)
        for k in ("j","final","posiciones","evaluados","testigo"):
            assert a[k]==b[k]
        if d==5000:
            for k in ("bloques","pruebas_comunes_ns","prueba_ns"):
                assert a[k]==b[k]
        assert entero(a,"j")==validos[c]
        assert entero(a,"posiciones")==entero(a,"final")-entero(a,"j")+1
        assert 1<=entero(a,"posiciones")<=65600
        datos.append((d,*c,entero(a,"final"),entero(a,"testigo")))
    return datos


def replica_mil():
    costo={(entero(f,"region"),f["metodo"]):entero(f,"ns") for f in leer("preparacion-mil")}
    registros=leer("mil")
    confirmados=validar_pares(1000,registros)
    selecciones={}
    for m in MODOS:
        filas=sorted((f for f in registros if f["metodo"]==m),
                     key=lambda f:(entero(f,"region"),entero(f,"ventana")))
        total=np.array([entero(f,"total_busqueda_ns") for f in filas]).reshape(12,8)
        prep=np.array([costo[b,m] for b in range(1,13)])
        selecciones[m]=(filas,total,prep)
    jj=np.random.default_rng(655361000).integers(0,12,(10000,12))
    variantes={}
    for m,(filas,t,p) in selecciones.items():
        variantes[m]=np.stack((t.sum(axis=1),t.sum(axis=1)+8*p,t.sum(axis=1)+p),axis=0)
    a,b=(variantes[m] for m in MODOS)
    resultados=[]
    for i,nombre in enumerate(("busqueda","frio_estimado","tanda_de_8")):
        x,y=a[i],b[i]
        li,ls=np.quantile(x[jj].sum(axis=1)/y[jj].sum(axis=1),[.025,.975])
        resultados.append((nombre,x.sum()/96e6,y.sum()/96e6,x.sum()/y.sum(),li,ls))
    escribir("comparacion-mil","escenario directa_ms fases_ms razon li ls",resultados)
    medir=[]
    for m,(filas,t,p) in selecciones.items():
        g=np.array([entero(f,"reglas_ns") for f in filas]).reshape(12,8)
        s=np.array([entero(f,"criba_ns") for f in filas]).reshape(12,8)
        c=np.array([entero(f,"prueba_ns") for f in filas]).reshape(12,8)
        r=t-g-s-c
        assert (r>=0).all()
        victorias=int((t<selecciones["directa"][1]).sum())
        medir.append([m,p.mean()/1e6,g.mean()/1e6,s.mean()/1e6,r.mean()/1e6,c.mean()/1e6,
                      float(median(t.ravel()))/1e6,victorias,mean(entero(f,"evaluados") for f in filas)])
    escribir("etapas-mil","metodo preparacion_ms reglas_ms criba_ms descartes_y_otros_ms "
             "certificado_ms mediana_busqueda_ms victorias_vs_directa evaluados",medir)
    return confirmados


def escala_cinco_mil():
    prep={f["metodo"]:entero(f,"ns") for f in leer("preparacion-cinco-mil")}
    registros=leer("cinco-mil")
    validados=validar_pares(5000,registros)
    datos=[]
    for r in registros:
        m=r["metodo"]
        regla,criba,pruebas,cert=(entero(r,k) for k in ("reglas_ns","criba_ns","pruebas_comunes_ns","prueba_ns"))
        t=regla+criba+pruebas+cert
        inicial=prep[m]+prep["procesos"]
        datos.append([entero(r,"region"),m,entero(r,"evaluados"),entero(r,"posiciones"),
                      regla/1e6,criba/1e6,pruebas/1e6,cert/1e6,inicial/1e6,t/1e6,
                      (t+inicial)/1e6,(t+inicial/4)/1e6])
    escribir("comparacion-cinco-mil","region metodo evaluados posiciones regla_ms criba_ms "
             "pruebas_comunes_ms certificado_ms inicial_ms subtotal_ms frio_estimado_ms tanda_de_4_ms",datos)
    fr = leer("frio-cinco-mil")
    assert len(fr)==2 and {f["metodo"] for f in fr}==set(MODOS)
    for r in fr:
        referencia=next(f for f in registros if f["region"]=="1" and f["metodo"]==r["metodo"])
        for c in ("j","final","posiciones","evaluados","testigo"):
            assert r[c]==referencia[c]
        ns=sum(entero(r,c) for c in ("preparacion_ns","arranque_ns","reglas_ns",
                                      "criba_ns","pruebas_ns","certificado_ns"))
        assert ns<=entero(r,"pared_ns")
    return validados


def comprobar(tarea):
    d,b,i,j,testigo=tarea
    t=perf_counter_ns()
    f=3**EXPONENTES[d]
    n=2*j*f+1
    assert 10**(d-1)<=n<10**d
    assert f*f>n and (n-1)%f==0
    z=pow(testigo,(n-1)//3,n)
    assert pow(z,3,n)==1 and gcd(z-1,n)==1
    return [d,b,i,j,testigo,perf_counter_ns()-t]


def verificar(tareas,nombre):
    # La auditoría queda fuera del reloj del banco y se registra por separado.
    with ProcessPoolExecutor(max_workers=2) as pool:
        r=list(pool.map(comprobar,tareas))
    escribir("certificados-"+nombre,"cifras region ventana j testigo auditoria_ns",r)
    print("Certificados comprobados",len(r),flush=True)


if __name__=="__main__":
    if not __debug__ or sys.argv[1:] not in (["1000"],["5000"]):
        raise SystemExit("Usar sin -O con argumento 1000 o 5000")
    if sys.argv[1]=="1000":
        verificar(replica_mil(),"mil")
    else:
        verificar(escala_cinco_mil(),"cinco-mil")
