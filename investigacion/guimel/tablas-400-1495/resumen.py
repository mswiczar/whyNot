"""Resúmenes por bloque y por región, con intervalos emparejados."""

import csv
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean, median

import numpy as np

from pronostico import intervalos


def leer(n):
    with Path(n+".csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def guardar(n,header,filas):
    with Path(n+".csv").open("w",newline="",encoding="utf8") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(header.split())
        w.writerows(filas)


def ordenar(xs):
    return sorted(xs,key=lambda r:int(r["bloque"]))


def resumen_pronosticos():
    grupos=defaultdict(list)
    for r in leer("ruedas"):
        grupos[r["rueda"]].append(r)
    base=ordenar(grupos["400"])
    y=ordenar(grupos["1495"])
    z=ordenar(grupos["400+13+23"])
    assert all(all(a[k]==b[k] for k in ("bloque","casos","aciertos","evaluados")) for a,b in zip(y,z))
    def pares(rs,c):
        return [[float(r[c]),int(r["casos"])] for r in rs]
    datos=[]
    for clave,fs in grupos.items():
        x=ordenar(fs)
        n=sum(int(r["casos"]) for r in x)
        a=sum(int(r["aciertos"]) for r in x)
        assert len(x)==32 and [r["casos"] for r in x]==[r["casos"] for r in base]
        tasa,_,li,ls=intervalos(pares(x,"aciertos"),pares(base,"aciertos"))
        v,_,ve_li,ve_ls=intervalos(pares(x,"evaluados"),pares(base,"evaluados"))
        datos.append([clave,n,a,tasa,li,ls,v,ve_li,ve_ls])
    guardar("resumen-ruedas","rueda casos aciertos tasa li_tasa ls_tasa evaluados li_evaluados ls_evaluados",datos)
    grupos.clear()
    for r in leer("pronosticos"):
        grupos[int(r["limite"]),r["modelo"]].append(r)
    datos=[]
    for (b,m),fs in grupos.items():
        x=ordenar(fs)
        control=ordenar(grupos[b,"comun"])
        n=sum(int(r["casos"]) for r in x)
        a=sum(int(r["aciertos"]) for r in x)
        assert len(x)==32 and [r["casos"] for r in x]==[r["casos"] for r in control]
        ref=ordenar(grupos[b,"400-"+m.split("-")[-1]]) if m.startswith("1495-") else control
        comps=[intervalos(pares(x,c),pares(ref,c)) for c in ("aciertos","suma_error","suma_brier")]
        datos.append([b,m,n,a, *[t for u in comps for t in [u[0],u[0]-u[1],*u[2:]]],
                      "400-"+m.split("-")[-1] if m.startswith("1495-") else "comun"])
    guardar("resumen-pronosticos","limite modelo casos aciertos tasa dif_tasa li_tasa ls_tasa "
            "mae dif_mae li_mae ls_mae brier dif_brier li_brier ls_brier referencia",datos)


def resumen_grandes(d):
    casos=defaultdict(dict)
    for r in leer(f"grandes-{d}"):
        k=int(r["region"]),int(r["corte"])
        assert r["metodo"] not in casos[k]
        casos[k][r["metodo"]]=r
    n=len(casos)
    assert n=={1000:64,5000:4}[d]
    for filas in casos.values():
        assert set(filas)=={"comun","400","1495"}
        for k in ("j","j_primo","posiciones","evaluados","testigo","pruebas_comunes_ns","certificado_ns"):
            assert len({r[k] for r in filas.values()})==1
    t_ini={r["metodo"]:sum(int(r[c]) for c in ("comun_ns","rueda_ns","procesos_ns"))
           for r in leer(f"inicial-{d}")}
    datos={}
    for modo in ("comun","400","1495"):
        filas=[rs[modo] for rs in casos.values()]
        etapas=np.array([[int(f[c]) for c in ("reglas_ns","marcado_ns","pruebas_comunes_ns","certificado_ns")]
                         for f in filas],dtype=float)/1e6
        total=etapas.sum(axis=1)
        datos[modo]=(filas,etapas,total)
    salida=[]
    for modo,(filas,etapas,total) in datos.items():
        frio=t_ini[modo]/1e6
        salida.append([modo,n,mean(int(r["evaluados"]) for r in filas),frio,*etapas.mean(axis=0),
                       total.mean()+frio, total.mean()+frio/n,median(total)])
    guardar(f"resumen-grandes-{d}","metodo casos evaluados inicial_ms reglas_ms marcado_ms pruebas_ms certificado_ms "
            "frio_reconstruido_ms tanda_reconstruida_ms mediana_busqueda_ms",salida)
    control,otro=(datos[m][2] for m in ("400","1495"))
    x=np.column_stack((control,np.ones(n)))
    y=np.column_stack((otro,np.ones(n)))
    zonas={k[0] for k in casos}
    agrupados=[np.stack([v[[k[0]==z for k in casos]].sum(axis=0) for z in sorted(zonas)]) for v in (x,y)]
    d_grande=intervalos(*agrupados)
    if d==1000:
        print("1000 diferencia por consulta reconstruida 400 menos 1495, ms",d_grande)
    else:
        print("5000 diferencia por consulta reconstruida 400 menos 1495, ms",float(np.mean(control-otro)))
    fr=leer(f"frio-{d}")
    assert len(fr)==2 and {f["metodo"] for f in fr}=={"400","1495"}
    for r in fr:
        molde=casos[1,1][r["metodo"]]
        for c in ("j","j_primo","posiciones","evaluados","testigo"):
            assert molde[c]==r[c]
        partes=("comun_ns","rueda_ns","procesos_ns","reglas_ns","marcado_ns","pruebas_ns","certificado_ns")
        assert sum(int(r[k]) for k in partes)<=int(r["total_ns"])
    print(d, "primer corte en frío", [(r["metodo"],int(r["total_ns"])/1e6) for r in fr])


if __name__=="__main__":
    if sys.argv[1:] not in (["ordinarios"],["1000"],["5000"]):
        sys.exit("Usar con ordinarios, 1000 o 5000")
    if sys.argv[1]=="ordinarios":
        resumen_pronosticos()
    else:
        resumen_grandes(int(sys.argv[1]))
