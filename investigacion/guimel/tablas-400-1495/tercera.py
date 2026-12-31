"""Probar el ancho 613 y certificar un ejemplo por tamaño en la columna 1."""

import csv
import random
import sys
from collections import defaultdict
from contextlib import ExitStack
from math import isqrt
from pathlib import Path
from time import perf_counter_ns

import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent))
from grandes import RAIZ, EXPONENTES, LIMITE, armar, buscar, cortes, iniciar_pool, leer
from ampliar import cortes as cortes_escala
from pronostico import DISPONIBLES, bloque, intervalos, primos_hasta, rueda

ANCHO=613


def tabla_ordinarios():
    assert 613 in primos_hasta(613)
    ps=primos_hasta(isqrt(3*10**11+2*10**8))
    datos=defaultdict(list)
    with Path("rueda-613.csv").open("x",newline="",encoding="utf8") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow("bloque modelo casos aciertos evaluados".split())
        for i in range(32):
            base=3*10**11+10**8+2000000*i
            verdad,(corta,completa)=bloque(base,ps)
            ns=base+1+2*np.arange(len(verdad),dtype=np.int64)
            t=ns%ANCHO
            q=t!=0
            directa=corta & (ns%613!=0)
            assert np.array_equal(directa,corta & q)
            assert np.array_equal(completa,completa & q)
            opciones={
                "400":DISPONIBLES[400][ns%400],
                "1495":DISPONIBLES[1495][ns%1495],
                "613":q,
                "97":corta,
                "97+613":corta & q,
                "997":completa,
                "997+613":completa & q,
            }
            for nombre,filtro in opciones.items():
                assert not (verdad & ~filtro).any()
                r=rueda(verdad,filtro)
                datos[nombre].append(r)
                w.writerow([i+1,nombre,*r])
    with Path("resumen-613.csv").open("x",newline="",encoding="utf8") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow("modelo casos aciertos tasa diferencia li ls evaluados referencia".split())
        referencias={"400":"400","1495":"400","613":"400","97":"97",
                     "97+613":"97","997":"997","997+613":"997"}
        for etiqueta,fs in datos.items():
            ref=referencias[etiqueta]
            n,a,c=map(sum,zip(*fs))
            tasa,tasa_ref,lo,hi=intervalos([[y,x] for x,y,_ in fs],[[y,x] for x,y,_ in datos[ref]])
            w.writerow([etiqueta,n,a,tasa,tasa-tasa_ref,lo,hi,c/n,ref])


def elegir(d,f):
    # Intervalos en j para la misma potencia F. Agregamos margen para que
    # la ventana nueva completa de 613·LIMITE no se solape con un estudio previo.
    previos={(j,j+LIMITE) for _,_,j in cortes(d)}
    previos.update((j,j+LIMITE) for _,_,j in cortes_escala(d))
    rangos=[]
    if d==1000:
        from banco import exclusiones
        puntos,rangos=exclusiones(d)
        margen=60_000_000*3**2060
        for r in leer(RAIZ/"criba-reutilizada/banco.csv"):
            if int(r["cifras"])==d:
                j=int(r["j"])
                previos.add((j,j+LIMITE))
    else:
        puntos=set()
        margen=0
        previos.add((102481601,109035001))
    rng=random.Random(6131495+d)
    ancho=9*10**(d-1)
    for _ in range(10000):
        x=10**(d-1)+rng.randrange(ancho//10,9*ancho//10)
        u=(x-1)//(2*ANCHO*f)+1
        j=u*ANCHO
        ultimo=j+ANCHO*(LIMITE-1)
        n_min,n_max=2*j*f+1,2*ultimo*f+1
        if (2*ultimo < f and n_max < 10**d
                and all(ultimo<a or j>z for a,z in previos)
                and all(n_max<a-margen or n_min>z+margen for a,z in rangos)
                and all(n_max<x-margen or n_min>x+margen for x in puntos)):
            return u
    raise RuntimeError("No se encontró ventana inédita para la columna 1")


def certificado(n,f,a):
    assert f*f>n and (n-1)%f==0
    z=pow(a,(n-1)//3,n)
    from math import gcd
    assert pow(z,3,n)==1 and gcd(z-1,n)==1


def ejemplos():
    with Path("columna-1-613.csv").open("x",newline="",encoding="utf8") as archivo:
        w=csv.writer(archivo,lineterminator="\n")
        w.writerow("cifras exponente u_inicial u_primo coeficiente posicion evaluados testigo "
                   "tabla_ns procesos_ns reglas_ns marcado_ns pruebas_ns certificado_ns total_ns".split())
        for d,e in EXPONENTES.items():
            f=3**e
            u=elegir(d,f)
            t=perf_counter_ns()
            with ExitStack() as pila:
                estados,inicial,comun=armar(f*ANCHO,("comun",))
                procesos,ns_proc=iniciar_pool(pila,d)
                ultimo,pos,n,a,reglas,marcar,pruebas,cert=buscar(f*ANCHO,u,estados,("comun",),
                                                               procesos,random.Random(d+ANCHO),d==5000)
                ns=perf_counter_ns()-t
            k=2*ANCHO*ultimo
            numero=k*f+1
            assert numero%ANCHO==1 and 10**(d-1)<=numero<10**d
            certificado(numero,f,a)
            w.writerow([d,e,u,ultimo,k,pos,n,a,comun+inicial["comun"],ns_proc,
                        reglas["comun"],marcar["comun"],pruebas,cert,ns])
            archivo.flush()
            print(d,"cifras, columna 1, coeficiente",k,"testigo",a,flush=True)


if __name__=="__main__":
    if not __debug__ or sys.argv[1:] not in (["ordinarios"],["grandes"]):
        sys.exit("Usar sin -O, con ordinarios o grandes")
    (tabla_ordinarios if sys.argv[1]=="ordinarios" else ejemplos)()
