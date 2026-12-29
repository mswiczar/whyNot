"""Distribución en el símplex y en triángulos perpendiculares. Python 3.9+."""

import argparse
import gzip
from collections import Counter
from itertools import combinations
from math import gcd

from verificar import BASE, VALORES, criba, formas, minimo, particiones, texto_csv

TOPE = 47999
SUMA = sum(VALORES)
EJEMPLOS = (8, 9, 10, 11, 97, 403, 803, 911, 1495, 2990, 4002, 4003, 4009,
            4403, 4803, 5621, 8003, 10000, 23177, 44521, 47999)


def por_soporte():
    """Cuenta sumas con exactamente j letras distintas, permitiendo repeticiones."""
    tabla = [[0] * (TOPE + 1) for _ in range(len(VALORES) + 1)]
    tabla[0][0] = 1
    for i, v in enumerate(VALORES, 1):
        for j in range(i, 0, -1):
            anterior, actual = tabla[j-1], tabla[j]
            con_v = [0] * (TOPE + 1)
            for n in range(v, TOPE+1):
                con_v[n] = anterior[n-v] + con_v[n-v]
                actual[n] += con_v[n]
    return tabla


def primitivos(cantidades):
    """Separar las copias enteras de puntos menores según su dirección primitiva."""
    visibles = cantidades.copy()
    for m in range(1, TOPE//2 + 1):
        for n in range(2*m, TOPE+1, m):
            visibles[n] -= visibles[m]
    assert all(0 <= a <= b for a, b in zip(visibles, cantidades))
    return visibles


def interior_triangulo(g, h):
    """Puntos estrictos en el plano con vértices (0,0), (g,0), (0,h)."""
    return (g*h - g - h - gcd(g, h) + 2)//2


def control_triangulos():
    """Comparar la fórmula de Pick con conteos directos en ejemplos."""
    for g in range(1, 65):
        for h in range(1, 65):
            cuenta = sum(1 for i in range(1, g) for j in range(1, h) if i*h + j*g < g*h)
            assert cuenta == interior_triangulo(g, h)
    filas = [["n", "pares_perpendiculares", "con_puntos_en_interior", "puntos_interiores_con_multiplicidad"]]
    for n in range(2, 25):
        pares = positivos = puntos = 0
        for l in range(1, n+1):
            vectores = [(set(x), gcd(*Counter(x).values())) for x in formas(n, l)]
            for (x, g), (y, h) in combinations(vectores, 2):
                if x.isdisjoint(y):
                    cantidad = interior_triangulo(g, h)
                    pares += 1
                    positivos += int(cantidad > 0)
                    puntos += cantidad
        filas.append([n, pares, positivos, puntos])
    formas.cache_clear()
    return filas


def triangulos_con_interior():
    # Repetir al menos tres veces un par de valor m>=4 basta. El único
    # caso positivo restante, 8, se comprueba con el par de escalas 4 y 2.
    presentes = [False]*(TOPE+1)
    presentes[8] = interior_triangulo(4, 2) == 1
    for m in range(4, TOPE//3+1):
        for n in range(3*m, TOPE+1, m):
            presentes[n] = True
    return presentes


def control_arista():
    # Visibilidad directa en las coordenadas álef y bet. Sin etiquetas previas.
    return [False, False] + [
        all(gcd(n - 2*j, j) == 1 for j in range(1, n//2+1)) for n in range(2, TOPE+1)
    ]


def estudio():
    arista = control_arista()
    triangulo = triangulos_con_interior()
    pequenos = control_triangulos()
    for n, _, con_puntos, _ in pequenos[1:]:
        assert bool(con_puntos) == triangulo[n]
    total = particiones(VALORES, TOPE)
    interior = [0]*SUMA + total[:TOPE+1-SUMA]
    visibles = primitivos(interior)
    tabla = por_soporte()
    assert SUMA == 1495 and tabla[-1] == interior
    assert all(sum(fila[n] for fila in tabla) == total[n] for n in range(TOPE+1))
    # Contraste independiente al final.
    primo = criba(TOPE)
    assert primo == arista
    datos = [["n", "clase", "total", "frontera", "interior", "interior_no_visible",
              "moda_letras_distintas", "triangulo_con_interior", "arista_toda_visible"]]
    for n in range(2, TOPE+1):
        excepcion = n == 9 or (n % 2 == 0 and primo[n//2])
        assert triangulo[n] == (not primo[n] and not excepcion)
        if primo[n]:
            assert visibles[n] == interior[n]
        mayor = max(fila[n] for fila in tabla)
        modas = " | ".join(str(j) for j, fila in enumerate(tabla) if fila[n] == mayor)
        datos.append([n, "primo" if primo[n] else "compuesto", total[n], total[n]-interior[n],
                      interior[n], interior[n]-visibles[n], modas, int(triangulo[n]), int(arista[n])])
    soportes = [["n", "letras_distintas", "escrituras", "porcentaje"]]
    for n in EJEMPLOS:
        for j in range(1, 23):
            soportes.append([n, j, tabla[j][n], f"{100*tabla[j][n]/total[n]:.12g}"])
    print("Control arista y criba:", TOPE-1, "enteros,", sum(primo), "primos")
    print("Compuestos con triángulo que tiene interior:", sum(triangulo))
    print("Compuestos sin tal triángulo:", TOPE-1-sum(primo)-sum(triangulo))
    print("Compuestos con interior no vacío y todos esos puntos visibles:",
          sum(not primo[n] and visibles[n] == interior[n] for n in range(SUMA, TOPE+1)))
    return {"puntos-enteros.csv.gz": datos, "soportes.csv": soportes,
            "triangulos-pequenos.csv": pequenos}


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Ejecutá sin -O para conservar las comprobaciones.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="regenerar las tres tablas")
    args = parser.parse_args()
    for nombre, filas in estudio().items():
        ruta = BASE / nombre
        referencia = texto_csv(filas).encode("utf-8")
        if args.generar:
            ruta.write_bytes(gzip.compress(referencia, compresslevel=6, mtime=0)
                             if nombre.endswith(".gz") else referencia)
        contenido = ruta.read_bytes()
        if nombre.endswith(".gz"):
            contenido = gzip.decompress(contenido)
        assert contenido == referencia
        print(nombre, len(filas)-1, "filas OK")
