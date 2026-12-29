"""Réplica de los aciertos a 299 cifras con el ajuste congelado de la primera prueba."""

import csv
import json
import random
import sys
from pathlib import Path

import numpy as np
from flint import fmpz

from grandes import leer
from historia import LIMITES, PASADO, anteriores, probar, tabla, tamiz
from modelos import IND, puntuar, sigmoide, pronosticar

REGIONES, CASOS, EXTRA = 32, 64, 32
FILAS = PASADO+4*(CASOS-1)+EXTRA
F = LIMITES[299]


def zonas():
    rng = random.Random(798800802)
    evitar = anteriores(299)
    evitar.update(400*int(r["q0"])*F for r in leer("regiones.csv") if r["cifras"] == "299")
    ancho = 9*10**298//REGIONES
    for i in range(REGIONES):
        while True:
            q = (10**298+i*ancho+rng.randrange(ancho//10, 9*ancho//10))//(400*F)
            inicio = 400*q*F
            if all(abs(inicio-y) > 60000000*F for y in evitar):
                evitar.add(inicio)
                yield i+1, q
                break


def main():
    modelo = json.loads(Path("modelo-grandes.json").read_text())
    control = dict(modo="criba", tasa=modelo["tasa"])
    primos = tabla(10000)
    with (Path("replica.csv").open("x", newline="") as a,
          Path("replica-primos.csv").open("x", newline="") as b):
        w, h = (csv.writer(f, lineterminator="\n") for f in (a,b))
        w.writerow("region consulta q modelo horizonte mediana moda probabilidad real".split())
        h.writerow(["region","q0","j_relativo","testigo"])
        for region, q0 in zonas():
            x = 400*q0*F
            candidatos = [j for lote in tamiz(x+1, 2*F, primos, 4000, 200*FILAS) for j in lote]
            panel = np.zeros((FILAS,160), bool)
            aceptados = []
            for j in candidatos:
                prueba = probar(fmpz(x+1+2*j*F), [3])
                if prueba:
                    h.writerow([region,q0,j,prueba[0]])
                    panel[j//200, IND[(2*j+1) % 400]] = True
                    aceptados.append(j)
            v = np.array(candidatos)
            for i in range(CASOS):
                t = PASADO+4*i
                js = v[(v >= t*200) & (v < (t+EXTRA)*200)]-t*200
                cols = IND[(2*js+1) % 400]
                estimaciones = []
                for m in (control, modelo):
                    # El modelo recibe solo el pasado y el patrón de divisibilidad.
                    p = sigmoide(puntuar(panel[t-PASADO:t].copy(), m)[0])
                    estimaciones.append([m["modo"], 229, *pronosticar(js+1, p[cols], 229)])
                real = next(j for j in aceptados if j >= t*200)-t*200+1
                for pred in estimaciones:
                    w.writerow([region, i+1, q0+t, *pred, real])
            a.flush()
            b.flush()
            if region % 4 == 0:
                print("Región", region, flush=True)


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    main()
