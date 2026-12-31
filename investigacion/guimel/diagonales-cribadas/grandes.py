"""Medir saltos en j y tiempos de búsqueda a partir de un primo certificado."""

import csv
import json
import random
import sys
from pathlib import Path
from time import perf_counter_ns
from math import log, prod

import numpy as np
from flint import fmpz

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0,str(RAIZ/"historia-160"))
from historia import LIMITES, FILTROS, LOTE, LIMITE, anteriores, tamiz, tabla, probar
from medir import PROTH, entradas, parametros
from modelos import pronosticar

CONSULTAS = {299: 32, 1000: 6}
RADIO = 3200
METODOS = ("creciente","diagonales","proth")


def leer(path):
    with Path(path).open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def entrenar(ps):
    t = perf_counter_ns()
    f = LIMITES[299]
    js = np.array([int(r["k"])//2 for r in leer(RAIZ/"distancias-160/entrenamiento.csv")],
                  dtype=np.int64)
    assert len(js)==4097
    j0, ultimo = int(js[0]),int(js[-1])
    candidatos = np.zeros(ultimo-j0+1,bool)
    for lote in tamiz(2*j0*f+1,2*f,ps,4000,len(candidatos)):
        candidatos[lote]=True
    assert candidatos[js-j0].all()
    qs = np.flatnonzero(candidatos)+j0
    exp = np.zeros(RADIO+1,np.int64)
    exito = np.zeros_like(exp)
    for a,b in zip(js[:-1],js[1:]):
        lim = min(a+RADIO,b)
        ix = np.searchsorted(qs,[a,lim],side="right")
        exp[qs[ix[0]:ix[1]]-a] += 1
        if b-a<=RADIO:
            exito[b-a]+=1
    tasa = (len(js)-1)/(len(qs)-1)
    pred = (exito[1:]+2048*tasa)/(exp[1:]+2048)
    return tasa,pred, int(exp.sum()), int(exito.sum()),perf_counter_ns()-t


def origenes(d):
    f = LIMITES[d]
    previos = anteriores(d)
    for (fase,cifras), xs in entradas().items():
        if cifras == d:
            previos.update(xs)
    for r in leer(RAIZ/"historia-160/regiones.csv"):
        if int(r["cifras"])==d:
            previos.add(400*int(r["q0"])*f)
    if d == 299:
        previos.update(400*int(r["q0"])*f for r in leer(RAIZ/"historia-160/replica-primos.csv"))
    intervalos = [(int(r["inicio"]),int(r["primo"]))
                  for r in leer(RAIZ/"potencias-de-tres/resultados.csv")
                  if r["cifras"]==str(d)]
    margen = 60_000_000*(3**2060 if d==1000 else f)
    ancho = 9*10**(d-1)//8
    rng = random.Random(20806+d)
    for i in range(8):
        for _ in range(10000):
            a = 10**(d-1)+i*ancho+rng.randrange(ancho//10,9*ancho//10)
            j = a//(2*f)
            n = 2*j*f+1
            if (all(abs(n-x)>margen for x in previos)
                    and all(n < x-margen or n > y+margen for x,y in intervalos)):
                previos.add(n)
                yield i+1,j
                break
        else:
            raise ValueError(f"No hay un origen separado para {d} cifras, región {i+1}")


def buscar(d,j,metodo,primos,prioridades):
    t0 = perf_counter_ns()
    ref = LIMITES[d]
    inicio = 2*j*ref+1
    if metodo=="proth":
        e,f,_,_ = parametros(*PROTH,d)
        k0=(inicio-1)//f+1
        k0 += 1-k0%2
        p=2
    else:
        e,f,_,_ = parametros(3,0,d)
        k0=2*(j+1)
        p=3
    n0=k0*f+1
    assert inicio<n0 and k0+2*LIMITE<f
    cuenta=0
    for lote in tamiz(n0,2*f,primos,LOTE,LIMITE):
        if metodo=="diagonales":
            lote.sort(key=lambda i:prioridades[i] if i<RADIO else 0.)
        for i in lote:
            n=fmpz(n0+2*i*f)
            cuenta+=1
            tp=perf_counter_ns()
            a=probar(n,[p])
            if a:
                fin=perf_counter_ns()
                return [e,k0+2*i,i+1,cuenta,a[0],tp-t0,fin-tp,fin-t0]
    raise ArithmeticError(f"Ventana agotada {d} {j} {metodo}")


def pronostico(d,j,primos,tasa,modelo):
    f=LIMITES[d]
    js=[]
    for lote in tamiz(2*(j+1)*f+1,2*f,primos,4000,LIMITE):
        js.extend(lote)
        if len(js)>=2048:
            break
    idx=np.asarray(js,dtype=int)
    h=round(log(2*j*f)/3)
    z=np.full(len(idx),tasa)
    dentro=idx<RADIO
    z[dentro]=modelo[idx[dentro]]
    return h,[pronosticar(idx+1,np.full(len(idx),tasa),h),pronosticar(idx+1,z,h)]


def main():
    primos={d:tabla(b) for d,b in FILTROS.items()}
    tasa,pred,exp,n,ns=entrenar(primos[299])
    t=perf_counter_ns()
    prioridades=(tasa-pred).tolist()
    ns+=perf_counter_ns()-t
    print("Ajuste",exp,n,tasa,ns/1e9,flush=True)
    with Path("ajuste.json").open("x",encoding="utf8") as f:
        json.dump(dict(tasa=tasa,tasas=pred.tolist(),exp=exp,primos=n,ns=ns),f)
        f.write("\n")
    with (Path("busquedas.csv").open("x",newline="") as a,
          Path("saltos.csv").open("x",newline="") as b,
          Path("origenes.csv").open("x",newline="") as c):
        w,v,z=(csv.writer(f,lineterminator="\n") for f in (a,b,c))
        w.writerow("cifras region consulta j metodo exponente k posicion evaluados testigo busqueda_ns prueba_ns total_ns".split())
        v.writerow("cifras region consulta modelo horizonte mediana moda probabilidad salto".split())
        z.writerow("cifras region intento_inicio j testigo tiempo_ns".split())
        rng=random.Random(16020806)
        for d in LIMITES:
            escala = (1. if d==299 else 298.5/999.5 *
                       prod(1-1/p for p in primos[299])/prod(1-1/p for p in primos[1000]))
            for reg, j_base in origenes(d):
                base=buscar(d,j_base,"creciente",primos[d],prioridades)
                j=base[1]//2
                z.writerow([d,reg,j_base,j,base[4],base[-1]])
                for i in range(1,CONSULTAS[d]+1):
                    h,pf=pronostico(d,j,primos[d],tasa*escala,pred*escala)
                    orden=list(METODOS)
                    rng.shuffle(orden)
                    for m in orden:
                        fila=buscar(d,j,m,primos[d],prioridades)
                        w.writerow([d,reg,i,j,m,*fila])
                        if m=="creciente":
                            nuevo,real=fila[1]//2,fila[2]
                    for m, valores in zip(("criba","diagonales"),pf):
                        v.writerow([d,reg,i,m,h,*valores,real])
                    j=nuevo
                for archivo in (a,b,c):
                    archivo.flush()
                print(d,reg,flush=True)


if __name__=="__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
