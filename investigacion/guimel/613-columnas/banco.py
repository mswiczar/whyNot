"""Comparar la búsqueda de primos de 5000 cifras en columnas de ancho 613."""

import csv
import json
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from itertools import islice
from math import gcd, prod
from pathlib import Path
from statistics import mean
from time import perf_counter_ns

from flint import fmpz

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ/"combinaciones-tiempo"))
from medir import probar, tabla


ANCHO = 613
EXPONENTE = 10460
F = 3**EXPONENTE
PASO = 2*ANCHO*F
TOPE = 1_000_000
BLOQUE = 3200
LIMITE = 20_000
PROCESOS = 8
LOTE = 2*PROCESOS
RESTOS = (1,3,7,301)
RESERVA = 6


def fase_columna(r):
    return ((r-1)*pow(2*F,-1,ANCHO))%ANCHO


def leer(archivo):
    with archivo.open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def cortes():
    rng = random.Random(613_5000_2027)
    dato = json.loads((RAIZ/"potencias-de-tres/certificado-5000.json").read_text())
    assert dato["exponente"]==EXPONENTE
    lo = 200*dato["u_inicial"]+1
    hi = lo+200*(dato["limite"]-1)
    previos = [(lo,hi)]
    for r in leer(RAIZ/"criba-escala/cinco-mil.csv")+leer(RAIZ/"tablas-400-1495/grandes-5000.csv"):
        j = int(r["j"])
        previos.append((j,j+65600))
    for r in leer(RAIZ/"tablas-400-1495/columna-1-613.csv"):
        if r["cifras"]=="5000":
            j = ANCHO*int(r["u_inicial"])
            previos.append((j,j+ANCHO*(65600-1)))
    ancho = 9*10**4999//(1+RESERVA)
    for zona in range(1+RESERVA):
        for _ in range(1000):
            x = 10**4999+zona*ancho+rng.randrange(ancho//10,9*ancho//10)
            u = (x-1)//PASO+1
            a,b = ANCHO*u, ANCHO*(u+LIMITE)-1
            assert 10**4999 <= 2*a*F+1 and 2*b*F+1 < 10**5000 and 2*b < F
            if all(a > hi or b < lo for lo,hi in previos):
                previos.append((a,b))
                yield zona,u
                break
        else:
            raise RuntimeError("No se encontró un corte con ventana disjunta")


def control_periodo():
    ps = (5,7,11,13,17)
    periodo = prod(ps)
    esperados = prod(p-1 for p in ps)
    reglas = [(p,pow(PASO%p,-1,p)) for p in ps]
    for r in range(1,ANCHO):
        a = fase_columna(r)
        n = 2*a*F+1
        assert n%ANCHO==r
        candidatos=bytearray([1])*periodo
        for p,inv in reglas:
            i=(-n*inv)%p
            candidatos[i::p]=bytes(1+(periodo-1-i)//p)
        assert sum(candidatos)==esperados
    return periodo,esperados


def preparar():
    t=perf_counter_ns()
    reglas=[]
    for p in tabla(TOPE):
        if p in (2,3,ANCHO):
            continue
        inverso=pow(ANCHO,-1,p)
        reglas.append((p,inverso,(-pow((2*F)%p,-1,p))%p))
    return reglas,perf_counter_ns()-t


def reglas_corte(u,a,ruedas):
    return [(p,((j0-a)*inv-u)%p) for p,inv,j0 in ruedas]


def auditar_reglas(u,ruedas):
    # Referencia directa en N, independiente de la fórmula que traslada índices j.
    for resto in RESTOS:
        a=fase_columna(resto)
        n0=PASO*u+2*a*F+1
        for p,h in reglas_corte(u,a,ruedas):
            assert (n0%p+(PASO%p)*h)%p==0
    print("Reglas del primer corte cotejadas por divisibilidad directa",flush=True)


def probable(n):
    return bool(fmpz(n).is_probable_prime())


def ping(_):
    return 1


def buscar(u, r, ruedas, pool, zona):
    inicio=perf_counter_ns()
    a=fase_columna(r)
    n0=PASO*u+2*a*F+1
    assert n0%ANCHO==r
    reglas=reglas_corte(u,a,ruedas)
    prepara=perf_counter_ns()-inicio
    marcado=pruebas=certificado=evaluados=0
    siguiente_aviso=480
    for inicio_bloque in range(0,LIMITE,BLOQUE):
        t=perf_counter_ns()
        largo=min(BLOQUE,LIMITE-inicio_bloque)
        marcas=bytearray([1])*largo
        for p,i in reglas:
            j=(i-inicio_bloque)%p
            if j<largo:
                marcas[j::p]=bytes(1+(largo-1-j)//p)
        indices=(inicio_bloque+i for i,vivo in enumerate(marcas) if vivo)
        marcado+=perf_counter_ns()-t
        while True:
            t=perf_counter_ns()
            lote=list(islice(indices,LOTE))
            if not lote:
                break
            ns=[n0+PASO*i for i in lote]
            probables=list(pool.map(probable,ns))
            pruebas+=perf_counter_ns()-t
            evaluados+=len(lote)
            for i,n,si in zip(lote,ns,probables):
                if si:
                    t=perf_counter_ns()
                    testigo=probar(fmpz(n),[3])
                    certificado+=perf_counter_ns()-t
                    if testigo:
                        return ("primo",u+i,i+1,evaluados,testigo[0],prepara,marcado,
                                pruebas,certificado,perf_counter_ns()-inicio)
            if evaluados>=siguiente_aviso:
                print("Corte",zona,"· resto",r,"· candidatos",evaluados,flush=True)
                siguiente_aviso+=480
    return ("agotado","",LIMITE,evaluados,"",prepara,marcado,pruebas,certificado,perf_counter_ns()-inicio)


def medir():
    print("Control de la criba en los 612 restos",control_periodo(),flush=True)
    ventanas=list(cortes())
    with (Path("busquedas.csv").open("x",newline="",encoding="utf8") as salida,
          Path("preparacion.csv").open("x",newline="",encoding="utf8") as inicial):
        w,p=(csv.writer(f,lineterminator="\n") for f in (salida,inicial))
        w.writerow("fase corte orden resto a u_inicial estado u_primo posicion evaluados testigo reglas_ns marcado_ns pruebas_ns certificado_ns total_ns".split())
        p.writerow("tope primos procesos inversos_ns arranque_ns".split())
        ruedas,t_criba=preparar()
        auditar_reglas(ventanas[0][1],ruedas)
        t0=perf_counter_ns()
        with ProcessPoolExecutor(max_workers=PROCESOS) as pool:
            assert sum(pool.map(ping,range(PROCESOS*2)))==PROCESOS*2
            p.writerow([TOPE,len(ruedas),PROCESOS,t_criba,perf_counter_ns()-t0])
            inicial.flush()
            rng=random.Random(6613)
            orden_explora=list(RESTOS)
            rng.shuffle(orden_explora)
            exploradas={}
            for zona,u in ventanas:
                if zona==0:
                    orden=orden_explora
                    fase="exploracion"
                else:
                    orden=(1,finalista) if zona%2 else (finalista,1)
                    fase="reserva"
                for lugar,r in enumerate(orden,1):
                    fila=buscar(u,r,ruedas,pool,zona)
                    w.writerow([fase,zona,lugar,r,fase_columna(r),u,*fila])
                    salida.flush()
                    print("Corte",zona,"· resto",r,"·",fila[0],"· segundos",round(fila[-1]/1e9,3),flush=True)
                    if zona==0 and r!=1:
                        exploradas[r]=fila
                if zona==0:
                    finalista=min(exploradas,key=lambda r:(exploradas[r][0]!="primo",exploradas[r][-1],r))
                    print("Finalista fijada para reserva",finalista,flush=True)


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Usar sin -O")
    medir()
