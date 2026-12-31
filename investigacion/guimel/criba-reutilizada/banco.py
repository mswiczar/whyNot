"""Comparar la reconstrucción y la reutilización de fases en las mismas ventanas."""

import csv
import random
import statistics
import sys
from pathlib import Path
from time import perf_counter_ns

from flint import fmpz

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ/"historia-160"))
from historia import LIMITES, LOTE, LIMITE, anteriores, tabla, probar
from medir import entradas

UMBRALES = (997, 10000, 65536)
METODOS = [(umbral, uso) for umbral in UMBRALES for uso in ("directa", "fases")]
CORRIDAS = {299: 12, 1000: 4}


def leer(nombre):
    with (RAIZ/(nombre+".csv")).open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def exclusiones(d):
    f = LIMITES[d]
    puntos = anteriores(d)
    for (_, cifras), xs in entradas().items():
        if cifras == d:
            puntos.update(xs)
    for r in leer("historia-160/regiones"):
        if r["cifras"] == str(d):
            puntos.add(400*int(r["q0"])*f)
    if d == 299:
        puntos.update(400*int(r["q0"])*f for r in leer("historia-160/replica-primos"))
    puntos.update(2*int(r["intento_inicio"])*f+1 for r in leer("diagonales-cribadas/origenes")
                  if r["cifras"] == str(d))
    rangos = [(int(r["inicio"]), int(r["primo"])) for r in leer("potencias-de-tres/resultados")
              if r["cifras"] == str(d)]
    for r in leer("diagonales-cribadas/busquedas"):
        if r["cifras"] == str(d):
            a = 2*int(r["j"])*f+1
            p = 2 if r["metodo"] == "proth" else 3
            b = int(r["k"])*p**int(r["exponente"])+1
            rangos.append((a,b))
    return puntos, rangos


def cortes(d):
    f = LIMITES[d]
    rng = random.Random(2080620+d)
    puntos, rangos = exclusiones(d)
    ancho = 9*10**(d-1)//11
    margen = 60_000_000*(3**2060 if d==1000 else f)
    for b in range(11):
        qs = []
        sector = ancho//CORRIDAS[d]
        for i in range(CORRIDAS[d]):
            for _ in range(10000):
                x = 10**(d-1)+b*ancho+i*sector+rng.randrange(sector//10,9*sector//10)
                j = (x-1)//(2*f)+1
                a = 2*j*f+1
                if (all(abs(a-z)>margen for z in puntos) and
                    all(a<lo-margen or a>hi+margen for lo,hi in rangos)):
                    assert 2*(j+LIMITE)<f and a+2*LIMITE*f<10**d
                    puntos.add(a)
                    qs.append(j)
                    break
            else:
                raise RuntimeError(f"No se encontró corte separado en {d}, {b+1}, {i+1}")
        yield ("ajuste" if b<3 else "reserva"), b+1, qs


def fases(f, primos):
    paso = 2*f
    return [(p,-pow(m,-1,p)%p) for p in primos if (m:=paso%p)]


def buscar(f, j, metodo, primos, fase):
    inicio = perf_counter_ns()
    paso = 2*f
    n0 = paso*j+1
    if metodo=="directa":
        reglas = [(p,(-n0%p)*pow(m,-1,p)%p) for p in primos if (m:=paso%p)]
    else:
        reglas = [(p,(r-j)%p) for p,r in fase]
    preparado = perf_counter_ns()
    tiempo_criba = evaluados = 0
    for bloque in range(0,LIMITE,LOTE):
        t = perf_counter_ns()
        largo = min(LOTE,LIMITE-bloque)
        vivos = bytearray([1])*largo
        for p,r in reglas:
            i = (r-bloque)%p
            if i<largo:
                vivos[i::p] = bytes(1+(largo-1-i)//p)
        supervivientes = [i for i,queda in enumerate(vivos) if queda]
        tiempo_criba += perf_counter_ns()-t
        for i in supervivientes:
            k = j+bloque+i
            evaluados += 1
            t = perf_counter_ns()
            prueba = probar(fmpz(paso*k+1),[3])
            if prueba:
                fin = perf_counter_ns()
                return [k,k-j+1,evaluados,prueba[0],preparado-inicio,tiempo_criba,fin-t,fin-inicio]
    raise RuntimeError(f"Ventana agotada en j={j}")


def medir():
    rng = random.Random(99720806)
    with (Path("banco.csv").open("x",newline="") as registro,
          Path("preparacion.csv").open("x",newline="") as costos):
        w,p = (csv.writer(f,lineterminator="\n") for f in (registro,costos))
        w.writerow("cifras fase tramo corte j limite metodo j_primo posiciones evaluados testigo reglas_ns criba_ns prueba_ns total_ns".split())
        p.writerow("cifras limite primos tabla_ns fases_ns".split())
        for d,f in LIMITES.items():
            primos, pre = {}, {}
            for umbral in UMBRALES:
                t = perf_counter_ns()
                primos[umbral] = tabla(umbral)
                t1 = perf_counter_ns()
                pre[umbral] = fases(f,primos[umbral])
                p.writerow([d,umbral,len(primos[umbral]),t1-t,perf_counter_ns()-t1])
                buscar(f,10**(d-1)//(2*f)+100000,"directa",primos[umbral],pre[umbral])
            exploracion = []
            for etapa,b,qs in cortes(d):
                for i,j in enumerate(qs,1):
                    resultados = {}
                    orden = METODOS.copy()
                    rng.shuffle(orden)
                    for umbral,uso in orden:
                        r = buscar(f,j,uso,primos[umbral],pre[umbral])
                        resultados[umbral,uso] = r
                        w.writerow([d,etapa,b,i,j,umbral,uso,*r])
                        if etapa=="ajuste" and uso=="fases":
                            exploracion.append((umbral,r[-1]))
                    assert len({r[0] for r in resultados.values()})==1
                    for umbral in UMBRALES:
                        assert resultados[umbral,"directa"][:4]==resultados[umbral,"fases"][:4]
                registro.flush()
                costos.flush()
                if b==3:
                    elegido=min(UMBRALES,key=lambda u:statistics.mean(t for x,t in exploracion if x==u))
                    print(d,"límite elegido",elegido,flush=True)
                print(d,etapa,b,flush=True)


if __name__=="__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    medir()
