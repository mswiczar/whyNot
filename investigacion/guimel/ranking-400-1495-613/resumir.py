"""Ordenar por columna y comprobar la permanencia de los líderes."""

import csv
from math import gcd
from pathlib import Path

import numpy as np

from censo_comparado import ANCHOS, ESCALAS, TRAMO, TRAMOS, tabla

TOP = 10
RESTOS = {m:np.array([r for r in range(m) if gcd(r,m)==1]) for m in ANCHOS}


def cargar():
    datos={(a,e):np.zeros((3,TRAMOS,a),dtype=np.int64) for a in ANCHOS for e in ESCALAS}
    vistos=set()
    with Path("bloques.csv").open(encoding="utf8") as f:
        for r in csv.DictReader(f):
            a,e,b,k=(int(r[c]) for c in ("ancho","escala","bloque","resto"))
            n,x,c=(int(r[z]) for z in ("primos","impares","pasan_997"))
            assert (a,e,b,k) not in vistos and 1<=b<=TRAMOS and gcd(k,a)==1
            assert 0<n<=c<=x and int(r["fin_exclusivo"])-int(r["inicio"])==TRAMO
            datos[a,e][:,b-1,k]=n,x,c
            vistos.add((a,e,b,k))
    assert len(vistos)==len(ESCALAS)*TRAMOS*sum(map(len,RESTOS.values()))
    for e in ESCALAS:
        totales=[datos[a,e][0].sum(axis=1) for a in ANCHOS]
        assert all(np.array_equal(totales[0],z) for z in totales)
    return {(a,e):x[:,:,RESTOS[a]] for (a,e),x in datos.items()}


def guardar(nombre,encabezado,filas):
    with Path(nombre+".csv").open("w",newline="",encoding="utf8") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(encabezado.split())
        w.writerows(filas)


def ordenar(v):
    # El índice ya está en el orden numérico de los restos.
    return np.argsort(-v,kind="stable")


def top(v):
    return set(ordenar(v)[:TOP])


def top_con_empates(v):
    limite=v[ordenar(v)[TOP-1]]
    return set(np.flatnonzero(v>=limite))


def rangos(v):
    _,inv,n=np.unique(v,return_inverse=True,return_counts=True)
    return (np.cumsum(n)-(n-1)/2)[inv]


def razon(p,exposicion,seleccion):
    resto=np.ones(p.shape[1],dtype=bool)
    resto[seleccion]=False
    xs,ys=p[:,seleccion].sum(axis=1),p[:,resto].sum(axis=1)
    a,b=exposicion[:,seleccion].sum(axis=1),exposicion[:,resto].sum(axis=1)
    ii=np.random.default_rng(4001495613).integers(0,len(p),(10000,len(p)))
    v=[arr[ii].sum(axis=1) for arr in (xs,ys,a,b)]
    muestra=(v[0]/v[2])/(v[1]/v[3])
    return [(xs.sum()/a.sum())/(ys.sum()/b.sum()),*np.quantile(muestra,[.025,.975])]


def resumir():
    datos=cargar()
    ranking,lideres,pares,mitades,traslado=[],[],[],[],[]
    for a in ANCHOS:
        rs=RESTOS[a]
        bandas={}
        for e in ESCALAS:
            p,x,c=datos[a,e]
            total,disponibles,cribados=(z.sum(axis=0) for z in (p,x,c))
            tasa=total/disponibles
            puesto_tasa=np.empty(len(rs),dtype=int)
            puesto_tasa[ordenar(tasa)]=np.arange(1,len(rs)+1)
            for pos,j in enumerate(ordenar(total),1):
                ranking.append([a,e,pos,int(rs[j]),int(total[j]),int(disponibles[j]),int(cribados[j]),
                                tasa[j],total[j]/cribados[j],int(puesto_tasa[j])])
            orden=ordenar(total)
            elegido=orden[0]
            empate=rs[np.flatnonzero(total==total[elegido])]
            lideres.append([a,e,int(rs[elegido])," ".join(map(str,empate)),int(total[elegido]),
                            int(disponibles[elegido]),int(total.sum()),float(total.mean()),
                            int(rs[ordenar(tasa)[0]]),int(disponibles.min()),int(disponibles.max())])
            i=TRAMOS//2
            primera,segunda=p[:i].sum(axis=0),p[i:].sum(axis=0)
            sel=ordenar(primera)[:TOP]
            mitades.append([a,e,len(top(primera)&top(segunda)),
                            len(top_con_empates(primera)&top_con_empates(segunda)),
                            len(top(primera/x[:i].sum(axis=0))&top(segunda/x[i:].sum(axis=0))),
                            *razon(p[i:],x[i:],sel),*razon(p[i:],c[i:],sel)])
            bandas[e]=(total,tasa)
        for i,e in enumerate(ESCALAS):
            total,tasa=bandas[e]
            for otro in ESCALAS[i+1:]:
                u,v=bandas[otro]
                comparten=top(total)&top(u)
                pares.append([a,e,otro,len(comparten)," ".join(str(rs[j]) for j in sorted(comparten)),
                              len(top_con_empates(total)&top_con_empates(u)),len(top(tasa)&top(v)),
                              np.corrcoef(rangos(total),rangos(u))[0,1]])
            if i+1<len(ESCALAS):
                proximo=ESCALAS[i+1]
                sel=ordenar(total)[:TOP]
                p,x,c=datos[a,proximo]
                traslado.append([a,e,proximo,*razon(p,x,sel),*razon(p,c,sel)])
    mediciones="razon_impar li_impar ls_impar razon_criba li_criba ls_criba"
    guardar("ranking","ancho escala puesto resto primos impares pasan_997 tasa_impar tasa_post_criba puesto_tasa",ranking)
    guardar("lideres","ancho escala resto empates primos impares total_banda media_columna lider_tasa min_impares max_impares",lideres)
    guardar("concordancia","ancho escala_1 escala_2 comunes_top10 restos comunes_con_empates comunes_por_tasa rho_spearman",pares)
    guardar("mitades","ancho escala comunes_top10 comunes_con_empates comunes_por_tasa "+mediciones,mitades)
    guardar("traslado","ancho escala_origen escala_prueba "+mediciones,traslado)


def acumulados():
    primos=tabla(10**7)
    filas=[]
    for limite in (10**5,10**6,10**7):
        chicos=primos[primos<=limite]
        for ancho in ANCHOS:
            restos=RESTOS[ancho]
            p=np.bincount(chicos%ancho,minlength=ancho)[restos]
            filas.extend([ancho,limite,i,int(restos[j]),int(p[j])]
                         for i,j in enumerate(ordenar(p),1))
    guardar("acumulados","ancho hasta puesto resto primos",filas)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    resumir()
    acumulados()
