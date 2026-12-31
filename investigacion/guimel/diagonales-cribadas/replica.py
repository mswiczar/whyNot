"""Réplica en bloques nuevos. Comparación también sobre orígenes comunes."""

import csv
from collections import defaultdict
from math import isqrt
from pathlib import Path

import numpy as np

from ordinarios import NUCLEO, bloque, familias, intervalos, primos_hasta


def main():
    # Además de repetir el grupo, revisamos el pequeño exceso nominal de 798
    # a 997. Estos bloques nunca se usaron para elegir ese salto.
    ps = primos_hasta(isqrt(2*10**11+4*10**8))
    grupo = familias(ps)
    datos = defaultdict(list)
    for i in range(48):
        base = 2*10**11+2*10**8+2000000*i
        verdad, (chica,grande) = bloque(base,ps)
        orig = np.flatnonzero(verdad[:NUCLEO])
        idx = np.arange(len(chica),dtype=np.int64)
        intermedia = chica & ((base+1+2*idx)%101 != 0) & ((base+1+2*idx)%103 != 0)
        for b,filtro in [(97,chica),(103,intermedia),(997,grande)]:
            comparaciones = [("798",399,[400,401]), ("20806",10403,grupo[10403])]
            grupos = {"grupo": np.zeros((2,2),dtype=np.int64),
                      "grupo_interseccion": np.zeros((2,2),dtype=np.int64)}
            for nombre,k,ks in comparaciones+[("grupo",k,ks) for k,ks in grupo.items()]:
                for modo in ("separados","interseccion"):
                    res = np.zeros((2,2),dtype=np.int64)
                    for j in ks:
                        a,c = filtro[orig+k],filtro[orig+j]
                        assert bool(a.any()) and bool(c.any())
                        if modo=="interseccion":
                            a=c=a & c
                        res += [[np.count_nonzero(a & verdad[orig+k]),a.sum()],
                                [np.count_nonzero(c & verdad[orig+j]),c.sum()]]
                    if nombre=="grupo":
                        grupos["grupo" if modo=="separados" else "grupo_interseccion"]+=res
                    else:
                        datos[b,nombre,modo].append(res)
            for nombre,res in grupos.items():
                datos[b,"grupo",nombre.removeprefix("grupo_") if nombre!="grupo" else "separados"].append(res)
    with (Path("replica-bloques.csv").open("x",newline="") as a,
          Path("replica-diagonales.csv").open("x",newline="") as b):
        w,v=(csv.writer(f,lineterminator="\n") for f in (a,b))
        w.writerow("criba caso modo bloque primos exp primos_control exp_control".split())
        v.writerow("criba caso modo primos exp primos_control exp_control tasa tasa_control li ls".split())
        for clave,rs in datos.items():
            x,y=zip(*rs)
            for i,(u,t) in enumerate(rs,1):
                w.writerow([*clave,i,*u,*t])
            v.writerow([*clave,*np.sum(x,axis=0),*np.sum(y,axis=0),*intervalos(x,y)])


if __name__=="__main__":
    main()
