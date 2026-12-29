"""Distancias y ángulos de la primera capa repetible, con 22 ejes ortonormales.

Python 3.9+. Entradas fijas: los dos CSV de primeras_capas.py.
Por defecto compara. Con --generar escribe solo los resultados geométricos.
"""

import argparse
import csv
import gzip
from collections import Counter
from fractions import Fraction
from itertools import combinations
from math import atan2, degrees, gcd, sqrt
from statistics import median

from verificar import BASE, VALORES, formas, minimo, texto_csv


def producto(x, y):
    return sum(a * b for a, b in zip(x, y))


def resta(x, y):
    return tuple(a - b for a, b in zip(x, y))


def leer_rayo(texto):
    escala, piezas = texto[:-1].split("×(")
    x = [0] * len(VALORES)
    for pieza in piezas.split("+"):
        *cantidad, v = pieza.split("×")
        x[VALORES.index(int(v))] += int(escala) * (int(cantidad[0]) if cantidad else 1)
    assert gcd(*x) == int(escala)
    return int(escala), tuple(x)


def dimension(puntos):
    """Rango exacto de los desplazamientos respecto del primer punto."""
    pivotes = {}
    for p in puntos[1:]:
        fila = resta(p, puntos[0])
        for i in range(len(fila)):
            if not fila[i]:
                continue
            if i not in pivotes:
                pivotes[i] = fila
                break
            pivote = pivotes[i]
            fila = tuple(pivote[i] * a - fila[i] * b for a, b in zip(fila, pivote))
            divisor = gcd(*fila)
            if divisor > 1:
                fila = tuple(a // divisor for a in fila)
    return len(pivotes)


def espectro():
    """Certificado finito: mínimos de 1..3999. Ver el argumento en ANGULOS.md."""
    # Segundo recuento independiente por particiones sin orden. No usa la
    # normalización por centenas ni la enumeración recursiva de verificar.py.
    longitudes, cantidades = [0] + [4000]*3999, [1] + [0]*3999
    for v in VALORES:
        for i in range(v, 4000):
            nuevo = longitudes[i-v]+1
            if nuevo < longitudes[i]:
                longitudes[i], cantidades[i] = nuevo, cantidades[i-v]
            elif nuevo == longitudes[i]:
                cantidades[i] += cantidades[i-v]
    conteo = Counter()
    testigos = {}
    anteriores = {}
    for n in range(1, 4000):
        alternativas = formas(n, minimo(n))
        assert longitudes[n] == minimo(n) and len(set(alternativas)) == cantidades[n]
        assert alternativas and not formas(n, minimo(n) - 1)
        if n > 400:
            trasladadas = {(400,) + x for x in anteriores[n % 400]}
            assert trasladadas <= set(alternativas)
        anteriores[n % 400] = alternativas
        if n < 3600:
            continue
        vectores = [tuple(x.count(v) for v in VALORES) for x in alternativas]
        for x, y in combinations(vectores, 2):
            cambio = resta(x, y)
            d2 = producto(cambio, cambio)
            conteo[d2, n % 2] += 1
            testigos.setdefault(d2, n)
    formas.cache_clear()
    assert set(testigos) == set(range(4, 21, 2))
    assert {d for d, impar in conteo if impar} == {4, 6, 8, 10, 14, 16, 18}
    return conteo, testigos


def angulo(c2):
    # coseno no negativo. La clave racional evita agrupar por redondeo.
    return degrees(atan2(sqrt(c2.denominator - c2.numerator), sqrt(c2.numerator)))


def decimal(n):
    return f"{n:.9f}"


class Resumen:
    def __init__(self):
        self.angulos = Counter()
        self.distancias = Counter()
        self.bloques = Counter()
        self.rangos = Counter()
        self.regulares = Counter()
        self.sin_tav = []
        self.tav = Counter()
        self.con_pares = 0
        self.tres_o_mas = 0

    def agregar(self, pares, dim, cuantos, regular):
        self.rangos[dim] += 1
        self.con_pares += int(cuantos > 1)
        self.tres_o_mas += int(cuantos > 2)
        if regular:
            self.regulares[cuantos] += 1
        for _, _, c2, d2, b2, proy, ambos in pares:
            self.angulos[c2] += 1
            self.distancias[d2] += 1
            self.bloques[b2] += 1
            if proy is not None:
                self.sin_tav.append(angulo(proy))
                if ambos:
                    self.tav["sube" if proy < c2 else "igual" if proy == c2 else "baja"] += 1

    def mostrar(self, nombre):
        print(nombre, sum(self.rangos.values()), "números,", self.con_pares, "con pares,",
              sum(self.angulos.values()), "pares")
        print("Dimensiones afines", sorted(self.rangos.items()))
        print("Ángulos y distancias diferentes", len(self.angulos), len(self.distancias))
        print("Grados mín. y máx.", angulo(max(self.angulos)), angulo(min(self.angulos)))
        print("Mediana con y sin tav", median(map(angulo, self.angulos.elements())),
              median(self.sin_tav), "proyecciones definidas", len(self.sin_tav))
        print("Ambos con tav. Efecto de omitirla", dict(self.tav))
        print("Con tres o más rayos", self.tres_o_mas, "regulares por tamaño", dict(self.regulares))
        print("Casos 70,529°, 60°, 90°", *(self.angulos[x] for x in (Fraction(1, 9), Fraction(1, 4), 0)))
        print("Pares de diferente escala", self.bloques[None])


def medir(g, x, h, y):
    producto_xy = producto(x, y)
    xx, yy = producto(x, x), producto(y, y)
    c2 = Fraction(producto_xy**2, xx * yy)
    delta = resta(x, y)
    d2 = producto(delta, delta)
    assert 0 <= c2 < 1 and d2 == xx + yy - 2 * producto_xy
    assert d2 % 2 == 0 and sum(delta) == producto(VALORES, delta) == 0
    b2 = None
    if g == h:
        b2, resto = divmod(d2, g * g)
        assert not resto and 4 <= b2 <= 20 and b2 % 2 == 0
    # Control de sensibilidad. Un vector de puras tav perdería su dirección.
    norma_proy = (xx - x[-1]**2) * (yy - y[-1]**2)
    proy = Fraction((producto_xy - x[-1]*y[-1])**2, norma_proy) if norma_proy else None
    return c2, d2, b2, proy, bool(x[-1] and y[-1])


def ejemplo_23177(puntos, pares):
    # Filas 1–5, 6–10 y 15–19. Se verifican los 15 vértices del producto cartesiano.
    filas = [puntos[:5], puntos[5:10], puntos[14:19]]
    for f in filas + [puntos[10:14] + [puntos[18]]]:
        assert dimension(f) == 4
        assert all(sum(t*t for t in resta(x, y)) == 196 for x, y in combinations(f, 2))
    for f in filas[1:]:
        for i in range(5):
            assert resta(f[i], f[0]) == resta(filas[0][i], filas[0][0])
            assert producto(resta(f[i], f[0]), resta(f[0], filas[0][0])) == 0
    assert dimension(sum(filas, [])) == 6
    assert (dimension(puntos[:19]), dimension(puntos[19:]), dimension(puntos)) == (10, 2, 11)
    for i, j in combinations(range(3), 2):
        assert tuple(t*11 for t in resta(filas[i][0], filas[j][0])) == tuple(
            t*7 for t in resta(puntos[19+i], puntos[19+j]))
    assert len(pares) == 231 and min(p[3] for p in pares) == 82
    assert len({p[2] for p in pares}) == 32 and len({p[3] for p in pares}) == 27
    assert {sum(v*v for v in resta(a[0], b[0]))
            for a, b in combinations(filas, 2)} == {196, 294, 686}


def calcular():
    cuenta, testigos = espectro()
    with (BASE / "primera-capa-muestra.csv").open(encoding="utf-8") as f:
        muestra = {int(r["numero"]): r for r in csv.DictReader(f)}
    total, filtro = Resumen(), Resumen()
    nubes = [["numero", "en_muestra", "rayos", "dimension_afin", "pares",
              "angulos_distintos", "distancias_distintas", "angulo_min_grados",
              "angulo_max_grados", "distancia_min", "distancia_max", "regular_3_o_mas"]]
    cab = ["numero", "rayo_a", "rayo_b", "copias_a", "copias_b", "norma_a_cuadrado",
           "norma_b_cuadrado", "producto_interno", "angulo_grados", "distancia_cuadrado",
           "distancia", "distancia_unitaria", "distancia_bloque_cuadrado"]
    detalle, ejemplo = [cab], [cab]
    with (BASE / "primera-capa-intervalo.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            n = int(r["numero"])
            rayos = [leer_rayo(s) for s in r["repartos_por_rayo"].split(" | ")]
            puntos = [p for _, p in rayos]
            assert len(set(puntos)) == len(puntos) == int(r["rayos_distintos"])
            assert all(producto(VALORES, p) == n and sum(p) == int(r["letras_en_primera"]) for p in puntos)
            dim = dimension(puntos)
            assert dim <= 20
            pares = []
            for i, j in combinations(range(len(puntos)), 2):
                g, x = rayos[i]
                h, y = rayos[j]
                par = medir(g, x, h, y)
                pares.append((i, j, *par))
                c2, d2, b2 = par[:3]
                if b2 is not None:
                    assert cuenta[b2, (n // g) % 2] > 0
                fila = (n, i+1, j+1, g, h, producto(x, x), producto(y, y), producto(x, y),
                        decimal(angulo(c2)), d2, decimal(sqrt(d2)),
                        decimal(sqrt(2 - 2*sqrt(c2))), b2 if b2 is not None else "")
                detalle.append(fila)
                if n == 23177:
                    ejemplo.append(fila)
            if n == 23177:
                ejemplo_23177(puntos, pares)
            if n in (119, 5719, 47719):
                t = (n - 119) // 400
                assert len(pares) == 1 and pares[0][3] == 196
                assert pares[0][2] == Fraction(t*t, t*t + 98)**2
            if n in (8003, 44521):
                assert all(p[2] == Fraction(1, 9) and p[3] == (106 if n == 8003 else 422)**2
                           for p in pares)
            ang, dist = {p[2] for p in pares}, {p[3] for p in pares}
            regular = len(puntos) >= 3 and len(dist) == 1
            if regular:
                assert dim == len(puntos) - 1
            extremos = [decimal(angulo(max(ang))), decimal(angulo(min(ang))),
                        decimal(sqrt(min(dist))), decimal(sqrt(max(dist)))] if pares else [""] * 4
            nubes.append((n, int(n in muestra), len(puntos), dim, len(pares), len(ang), len(dist),
                          *extremos, int(regular)))
            total.agregar(pares, dim, len(puntos), regular)
            if n in muestra:
                assert r == muestra[n]
                filtro.agregar(pares, dim, len(puntos), regular)
    assert len(nubes)-1 == 43052 and sum(filtro.rangos.values()) == len(muestra) == 7216
    assert len(detalle)-1 == 208836 and len(ejemplo)-1 == 231
    assert sum(filtro.angulos.values()) == 27307
    total.mostrar("Intervalo")
    filtro.mostrar("Muestra")
    certificado = [["d2_bloque", "pares_bloque_par_3600_3999", "pares_bloque_impar_3600_3999",
                    "ejemplo_bloque", "pares_intervalo", "pares_muestra"]]
    for d in sorted(testigos):
        certificado.append([d, cuenta[d, 0], cuenta[d, 1], testigos[d], total.bloques[d], filtro.bloques[d]])
    return {"geometria-por-numero.csv": nubes, "distancias-bloques.csv": certificado,
            "pares-23177.csv": ejemplo, "pares-22.csv.gz": detalle}


def main():
    if not __debug__:
        raise RuntimeError("Ejecutá sin -O para conservar las comprobaciones.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="regenerar solo las tablas geométricas")
    args = parser.parse_args()
    for nombre, filas in calcular().items():
        ruta = BASE / nombre
        contenido = texto_csv(filas).encode("utf-8")
        if args.generar:
            ruta.write_bytes(gzip.compress(contenido, compresslevel=6, mtime=0)
                             if nombre.endswith(".gz") else contenido)
        datos = ruta.read_bytes()
        if nombre.endswith(".gz"):
            datos = gzip.decompress(datos)
        if datos != contenido:
            raise ValueError(f"No coincide {nombre}")
        print(nombre, len(filas) - 1, "filas OK")


if __name__ == "__main__":
    main()
