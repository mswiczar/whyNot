"""Prueba finita para los cubos de whyNot. Python 3.9 o posterior, sin paquetes.

python3 verificar_cubos.py
python3 verificar_cubos.py --csv > testigos.csv

El CSV entrega un vértice compuesto y un divisor propio para cada cubo.
Las tres parejas se leen por columnas en ABC | DEF. Para la semilla 537679,
las opciones son 5 y 6, 3 y 7, 7 y 9, respectivamente.
"""
import csv
import sys
from collections import Counter
from itertools import combinations, product
from math import isqrt


def vertices(pares):
    # Para cada eje se elige qué cifra va a la izquierda y cuál a la derecha.
    a, b, c = pares
    for i, j, k in product((0, 1), repeat=3):
        x = 100*a[i] + 10*b[j] + c[k]
        y = 100*a[1-i] + 10*b[1-j] + c[1-k]
        yield 1000*x + y


def cubos():
    # El cero como primera cifra y las terminaciones pares o en 5 impedirían
    # de entrada que los ocho números fuesen primos de seis cifras.
    return product(combinations(range(1, 10), 2),
                   combinations(range(10), 2),
                   combinations((1, 3, 7, 9), 2))


def testigo(vs):
    # Basta un solo divisor propio de un vértice para eliminar cada cubo.
    # Se prueban incluso los impares compuestos. No hace falta una tabla.
    for d in range(3, 728, 2):
        for n in vs:
            if n % d == 0:
                return n, d, n // d
    raise ArithmeticError(f"Cubo sin testigo hasta 727: {vs}")


def primo(n):
    # Verificación independiente de los recuentos y los ejemplos.
    return n >= 2 and all(n % d for d in range(2, isqrt(n) + 1))


def verificar_puente():
    # Tabla clásica del proyecto restringida a los valores que aparecen aquí.
    def letras(x):
        return ({3:"ש", 5:"תק", 7:"תש", 9:"תתק"}[x // 100]
                + {4:"מ", 6:"ס"}[x // 10 % 10] + {7:"ז", 9:"ט"}[x % 10])

    # Mover 200, 400, 20 y 2 del bloque derecho al izquierdo.
    t = {}
    for a, b, c, d in product((0, 1), repeat=4):
        x = 347 + 200*a + 400*b + 20*c + 2*d
        y = 1316 - x
        n = 1000*x + y
        assert sorted(letras(x) + letras(y)) == sorted("שמזתתקסט")
        t[a, b, c, d] = n
    assert len(set(t.values())) == 16
    compuestos = sorted(n for n in t.values() if not primo(n))
    assert compuestos == [567749, 747569, 749567, 949367]
    decimal = sorted(n for (a, b, c, d), n in t.items() if a == b)
    bloques = sorted(n for (a, b, c, d), n in t.items() if b == c)
    assert decimal == sorted(vertices(((3, 9), (4, 6), (7, 9))))
    assert [n for n in decimal if not primo(n)] == [949367]
    assert 949367 == 193*4919 and all(map(primo, (193, 4919)))
    assert len(bloques) == 8 and all(map(primo, bloques))
    assert bloques == sorted(1000*x+(1316-x)
                             for h, m, u in product((300, 500), (40, 460), (7, 9))
                             for x in [h + m + u])
    print("Puente de 347969. Compuestos entre los 16 vértices", compuestos)
    print("Intercambios decimales", decimal)
    print("Intercambios de bloques de letras", bloques)


def verificar(volcar_csv=False):
    histograma = Counter()
    por_divisor = Counter()
    ultimos = []
    if volcar_csv:
        salida = csv.writer(sys.stdout)
        salida.writerow(["semilla", "A", "D", "B", "E", "C", "F", "vertice_compuesto", "divisor", "cociente"])
    for pares in cubos():
        vs = tuple(vertices(pares))
        assert len(set(vs)) == 8 and all(100000 <= n <= 999999 for n in vs)
        n, d, q = testigo(vs)
        assert n in vs and 1 < d < n and d*q == n
        por_divisor[d] += 1
        histograma[sum(map(primo, vs))] += 1
        if d > 199:
            ultimos.append((d, n, q, vs))
        if volcar_csv:
            salida.writerow([min(vs), *pares[0], *pares[1], *pares[2], n, d, q])

    assert sum(por_divisor.values()) == 9720
    assert [histograma[i] for i in range(9)] == [3805,1283,1911,1519,837,276,78,11,0]
    assert len(ultimos) == 8
    if volcar_csv:
        return
    print("Histograma de vértices primos por cubo", sorted(histograma.items()))
    print("Cubos con ocho vértices primos", histograma[8])
    print("Límite de la criba y cantidad de cubos que quedan")
    for limite in (1, 3, 7, 11, 13, 31, 97, 199, 419, 467, 726, 727):
        quedan = sum(k for d, k in por_divisor.items() if d > limite)
        print(f"{limite:4} {quedan:6}")
    print("Ocho casos que sobreviven hasta 199. Se indica el menor vértice de cada cubo.")
    for d, n, q, vs in sorted(ultimos):
        print(f"{min(vs)}   {n} = {d} × {q}")
    print("Último cubo", max(ultimos)[-1])
    verificar_puente()

    # Controles para precisar el alcance de la afirmación.
    seis = tuple(vertices(((6, 9), (8, 9), (3, 7))))
    siete = tuple(4000000 + n for n in seis)
    assert all(n % 3 == 0 for n in seis) and all(map(primo, siete))
    print("Con el prefijo fijo 4", siete)
    # Tres intercambios distintos, en posiciones 1↔3, 2↔4 y 5↔6.
    otros = []
    for giros in product((False, True), repeat=3):
        cifras = list("239597")
        for giro, (i, j) in zip(giros, ((0, 2), (1, 3), (4, 5))):
            if giro:
                cifras[i], cifras[j] = cifras[j], cifras[i]
        otros.append(int("".join(cifras)))
    assert len(set(otros)) == 8 and all(map(primo, otros))
    print("Seis cifras con otros intercambios", otros)


if __name__ == "__main__":
    verificar("--csv" in sys.argv)
