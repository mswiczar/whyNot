"""Cronometrar dos motores de enteros con el mismo certificado de Pocklington."""

import csv
import sys
from math import gcd
from pathlib import Path
from statistics import median
from time import perf_counter_ns

from flint import fmpz

FUENTE = Path(__file__).resolve().parent.parent/"613-columnas"/"certificados.csv"


def comprobar(coeficiente, exponente, testigo, motor):
    if min(coeficiente, exponente)<1 or testigo<2:
        return False,None
    entero = int if motor=="python" else fmpz
    potencia = entero(3)**exponente
    n = coeficiente*potencia+1
    if potencia*potencia<=n:
        return False,None
    z = pow(entero(testigo),(n-1)//3,n)
    coprimo = gcd(z-1,n)==1 if motor=="python" else (z-1).gcd(n)==1
    return pow(z,3,n)==1 and coprimo,z


def medir():
    motores = ("python","flint")
    for motor in motores:
        assert comprobar(2,2,2,motor)[0]   # 19
        assert not comprobar(6,2,2,motor)[0]  # 55
    with FUENTE.open(encoding="utf8") as f:
        certificados = [r for r in csv.DictReader(f)
                        if r["fase"]=="reserva" and int(r["corte"]) in (1,5)]
    assert [(r["corte"],r["resto"]) for r in certificados]==[("1","1"),("1","7"),("5","1"),("5","7")]
    tiempos={m:[] for m in motores}
    with Path("tiempos.csv").open("x",newline="",encoding="utf8") as f:
        w=csv.writer(f,lineterminator="\n")
        w.writerow(["corte","resto","coeficiente","exponente","testigo","repeticion","motor","ns"])
        for i,r in enumerate(certificados):
            args=tuple(int(r[k]) for k in ("coeficiente","exponente","testigo"))
            trazas=[]
            for rep in (1,2):
                orden=motores if (i+rep)%2 else motores[::-1]
                for motor in orden:
                    t=perf_counter_ns()
                    valido,z=comprobar(*args,motor)
                    ns=perf_counter_ns()-t
                    assert valido
                    trazas.append(int(z))
                    tiempos[motor].append(ns)
                    w.writerow([r["corte"],r["resto"],*args,rep,motor,ns])
                f.flush()
            assert len(set(trazas))==1
            print("Certificado",r["corte"],r["resto"],"· comprobaciones iguales",flush=True)
    print("Medianas en ms", {m:median(xs)/1e6 for m,xs in tiempos.items()})


def verificar_archivo(ruta):
    inicio=perf_counter_ns()
    cantidad=0
    with ruta.open(encoding="utf8") as archivo:
        for fila in csv.DictReader(archivo):
            args=tuple(int(fila[k]) for k in ("coeficiente","exponente","testigo"))
            valido,_=comprobar(*args,"flint")
            if not valido:
                raise ValueError(f"Certificado inválido en la fila {cantidad+2}")
            cantidad+=1
    if cantidad==0:
        raise ValueError("El archivo no contiene certificados")
    segundos=(perf_counter_ns()-inicio)/1e9
    print(f"{cantidad} certificados verificados en {segundos:.3f} segundos")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Usar sin -O")
    if len(sys.argv)==1:
        medir()
    elif len(sys.argv)==3 and sys.argv[1]=="--verificar":
        verificar_archivo(Path(sys.argv[2]))
    else:
        raise SystemExit("Usar sin argumentos para medir, o --verificar ARCHIVO.csv")
