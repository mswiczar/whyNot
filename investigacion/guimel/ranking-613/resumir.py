"""Ordenar columnas de 613 y comprobar si conservan su ventaja en otra muestra."""

import csv
from pathlib import Path

import numpy as np

from contar import ESCALAS, MODULO, TRAMO, TRAMOS, primer_entero, tabla


RESTOS = np.arange(1,MODULO)
TOP = 10
EXPOSICION = TRAMO//(2*MODULO)


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def guardar(nombre, encabezado, datos):
    with Path(nombre+".csv").open("w",newline="",encoding="utf8") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(encabezado.split())
        w.writerows(datos)


def cargar():
    grupos={e:np.zeros((2,TRAMOS,MODULO-1),dtype=np.int64) for e in ESCALAS}
    vistos=set()
    for r in leer("bloques"):
        e,b,c,n,m=(int(r[k]) for k in ("escala","bloque","resto","primos","pasan_997"))
        assert e in grupos and 1<=b<=TRAMOS and 1<=c<MODULO
        assert 0<n<=m<=EXPOSICION and (e,b,c) not in vistos
        inicio=primer_entero(e)+(b-1)*TRAMO
        assert int(r["inicio"])==inicio and int(r["fin_exclusivo"])==inicio+TRAMO
        grupos[e][:,b-1,c-1]=n,m
        vistos.add((e,b,c))
    assert len(vistos)==len(ESCALAS)*TRAMOS*(MODULO-1)
    return grupos


def orden(x):
    return np.lexsort((RESTOS,-x))


def rangos(v):
    _, inverso, n=np.unique(v,return_inverse=True,return_counts=True)
    return (np.cumsum(n)-(n-1)/2)[inverso]


def tasa_relativa(verdad, exposicion, seleccion):
    resto=np.ones(verdad.shape[1],dtype=bool)
    resto[seleccion]=False
    x=verdad[:,seleccion].sum(axis=1)
    y=verdad[:,resto].sum(axis=1)
    a=exposicion[:,seleccion].sum(axis=1)
    b=exposicion[:,resto].sum(axis=1)
    def cociente(x0,y0,a0,b0):
        return (x0/a0)/(y0/b0)
    rr=np.random.default_rng(613).integers(0,len(x),size=(10000,len(x)))
    muestras=cociente(*[v[rr].sum(axis=1) for v in (x,y,a,b)])
    return [cociente(x.sum(),y.sum(),a.sum(),b.sum()), *np.quantile(muestras,[.025,.975])]


def resumen():
    grupos=cargar()
    acumulados={}
    primos=tabla(10**7)
    for limite in (10**5,10**6,10**7):
        c=np.bincount(primos[primos<=limite]%MODULO,minlength=MODULO)
        assert c[0]==1
        acumulados[limite]=c[1:]
    chicos=np.array([int(f["primos"]) for f in leer("pequenos")])
    assert np.array_equal(chicos[1:],acumulados[10**6])

    filas=[]
    lideres=[]
    for e,(p,c) in grupos.items():
        todo=p.sum(axis=0)
        filtro=c.sum(axis=0)
        ranking=orden(todo)
        for pos,i in enumerate(ranking,1):
            filas.append([e,pos,i+1,int(todo[i]),int(filtro[i]),
                          int(todo[i])/(TRAMOS*EXPOSICION),int(todo[i])/int(filtro[i])])
        for i in ranking[:3]:
            lideres.append([e,i+1,int(todo[i]),int(todo.sum()),float(todo.mean())])
    guardar("ranking","escala puesto resto primos pasan_997 tasa_impar tasa_post_criba",filas)
    guardar("lideres","escala resto primos total_banda media_columna",lideres)
    guardar("acumulados","hasta puesto resto primos",
           ([limite,pos,i+1,int(c[i])] for limite,c in acumulados.items() for pos,i in enumerate(orden(c),1)))
    comparaciones=[]
    for i,e in enumerate(ESCALAS):
        x=grupos[e][0].sum(axis=0)
        for otro in ESCALAS[i+1:]:
            y=grupos[otro][0].sum(axis=0)
            comunes=set(orden(x)[:TOP]) & set(orden(y)[:TOP])
            comparaciones.append([e,otro,len(comunes)," ".join(str(r+1) for r in sorted(comunes)),
                                  np.corrcoef(rangos(x),rangos(y))[0,1]])
    guardar("concordancia","escala_1 escala_2 comunes_top10 restos rho_spearman",comparaciones)
    mitades=[]
    arrastres=[]
    for i,e in enumerate(ESCALAS):
        p,c=grupos[e]
        a,b=np.split(p,2)
        cb=c[TRAMOS//2:]
        primeros=orden(a.sum(axis=0))[:TOP]
        segundos=orden(b.sum(axis=0))[:TOP]
        crudos=tasa_relativa(b,np.full_like(b,EXPOSICION),primeros)
        ajustados=tasa_relativa(b,cb,primeros)
        mitades.append([e," ".join(str(j+1) for j in primeros),len(set(primeros)&set(segundos)),
                        *crudos,*ajustados])
        if i+1<len(ESCALAS):
            prox=ESCALAS[i+1]
            próximos,pasan=grupos[prox]
            líderes=orden(p.sum(axis=0))[:TOP]
            arrastres.append([e,prox," ".join(str(j+1) for j in líderes),
                              *tasa_relativa(próximos,np.full_like(próximos,EXPOSICION),líderes),
                              *tasa_relativa(próximos,pasan,líderes)])
    medidas="razon_impar li_impar ls_impar razon_criba li_criba ls_criba"
    guardar("mitades","escala top10_primera comunes_top10 "+medidas,mitades)
    guardar("traslado","escala_origen escala_prueba top10_origen "+medidas,arrastres)
    dos_restos=np.array([6,0])
    guardar("restos-1-y-7","escala primos_1 primos_7 razon_7_a_1 li_95 ls_95 "
            "razon_7_a_1_criba li_criba ls_criba",
            ([e,int(p[:,0].sum()),int(p[:,6].sum()),
              *tasa_relativa(p[:,dos_restos],np.full_like(p[:,dos_restos],EXPOSICION),[0]),
              *tasa_relativa(p[:,dos_restos],c[:,dos_restos],[0])] for e,(p,c) in grupos.items()))


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    resumen()
