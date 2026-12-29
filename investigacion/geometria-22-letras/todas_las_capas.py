"""Perpendicularidad en cada longitud y copias enteras de triángulos rectos.

Python 3.9+. El bit n de una fila indica si el valor n es alcanzable.
La prueba de las longitudes altas está en TODAS-LAS-CAPAS.md.
"""

import argparse
from collections import Counter
from functools import lru_cache
from itertools import combinations
from math import gcd

from verificar import BASE, VALORES, criba, formas, minimo, texto_csv

MAXIMO = 47999
UMBRAL = 200
# Cada máscara especifica un lado de una división del alfabeto, desde álef (bit 0).
# Son atajos para certificar positivos. Todos los casos restantes se resuelven
# exhaustivamente, por lo que la elección de cortes no afecta la respuesta.
CORTES = (1782118, 1795225, 1628521, 1612951, 1599448, 1268014, 1516785, 1664227,
          1235665, 1158502, 1734278, 1726065, 1452878, 1142361, 1747612, 1421498,
          1689365, 1103292, 1423969, 1484339, 1144433, 1275164, 1658282, 2074721,
          1194079, 1890754, 1182587, 1139103, 1954968, 1108093, 1326359, 1262569,
          1209189, 1920624, 1453199, 1299060)


def intervalo(a, b):
    return (1 << (b + 1)) - (1 << a)


def avanzar(fila, alfabeto):
    resultado = 0
    for v in alfabeto:
        resultado |= fila << v
    return resultado


@lru_cache(None)
def alcanzables(letras, largo):
    fila = 1
    for _ in range(largo):
        fila = avanzar(fila, letras)
    return fila


def indices(bits):
    while bits:
        primero = bits & -bits
        yield primero.bit_length() - 1
        bits -= primero


def existe_sin_cortes(n, largo):
    # Uno de los dos vectores no contiene tav. Probar todas esas escrituras
    # contra el complemento de las letras que realmente usan.
    for x in formas(n, largo, len(VALORES) - 2):
        libres = tuple(v for v in VALORES if v not in x)
        if alcanzables(libres, largo) & (1 << n):
            return True
    return False


def filas_exactas():
    grupos = []
    for corte in CORTES:
        a = tuple(v for i, v in enumerate(VALORES) if corte >> i & 1)
        b = tuple(v for v in VALORES if v not in a)
        grupos.append((a, b, 1, 1))
    sin_tav = 1
    filas = [0]
    for largo in range(1, UMBRAL + 1):
        sin_tav = avanzar(sin_tav, VALORES[:-1])
        posibles = sin_tav & intervalo(2*largo, 300*largo)
        probados = 0
        for i, (a, b, x, y) in enumerate(grupos):
            x, y = avanzar(x, a), avanzar(y, b)
            grupos[i] = (a, b, x, y)
            probados |= x & y
        assert not (probados & ~posibles)
        for n in indices(posibles & ~probados):
            if existe_sin_cortes(n, largo):
                probados |= 1 << n
        filas.append(probados)
    formas.cache_clear()
    return filas


def certificar_continuidad(filas):
    # Una transición sí → no cuando todavía quedan al menos dos unidades
    # por letra es una interrupción. Se conservan todos los n, incluso > 47.999.
    cortes = [(n, l+1) for l in range(1, UMBRAL)
              for n in indices(filas[l] & ~filas[l+1] & intervalo(2*(l+1), 300*l))]
    assert cortes == [(1200, 5)]
    a = (2, 3, 7, 10, 20, 40, 80, 200, 300)
    b = tuple(v for v in VALORES if v not in a)
    for letras, inicio in [(a, 2*UMBRAL), (b, UMBRAL+6)]:
        assert not (intervalo(inicio, 240*UMBRAL) & ~alcanzables(letras, UMBRAL))
    # Comprobar los ingredientes finitos de la construcción de la zona alta.
    for prohibida in range(1, 10):
        unidades = tuple(i for i in range(1, 10) if i != prohibida)
        assert not (intervalo(4, 16) & ~alcanzables(unidades, 2))
    for d in range(60*UMBRAL):
        r = d % 100
        piso = 0 if not r else (200 if r % 10 == 0 or r >= 91 else 500) + r
        assert (d >= piso) == bool(filas[UMBRAL] & (1 << (300*UMBRAL-d)))
    return cortes


def rangos(filas):
    # Desde L=200, todo n del censo cumple n<240L. Extender hasta piso(n/2).
    primero = [0]*(MAXIMO+1)
    transiciones = 0
    for largo, fila in enumerate(filas):
        candidatos = fila & intervalo(0, MAXIMO)
        transiciones += bin(candidatos).count("1")
        nuevos = candidatos & ~filas[largo-1] if largo else 0
        for n in indices(nuevos):
            if not primero[n]:
                primero[n] = largo
    perfil = [()] * (MAXIMO+1)
    for n in range(4, MAXIMO+1):
        assert minimo(n) <= primero[n] <= min(n//2, UMBRAL)
        perfil[n] = ((primero[n], n//2),)
    perfil[1200] = ((4, 4), (6, 600))
    assert transiciones == sum(max(0, min(UMBRAL, hi)-lo+1)
                               for tramos in perfil for lo, hi in tramos)
    return perfil


def verificar_pares(filas):
    # Control directo desde las formas, sin cortes ni sumas por bits.
    casos = [(1200, 4), (1200, 5), (1200, 6), (4003, 14), (4003, 15)]
    casos.extend((n, l) for n in range(2, 36) for l in range(1, n+1))
    simetricos = set()
    for n, l in casos:
        formas_l = formas(n, l)
        pares = [(x, y) for x, y in combinations(formas_l, 2) if set(x).isdisjoint(y)]
        assert bool(pares) == bool(filas[l] & (1 << n))
        if any(sorted(Counter(x).values()) == sorted(Counter(y).values()) for x, y in pares):
            simetricos.add(n)
        if n == 1200 and l == 5:
            assert len(formas_l) == 11 and not pares
        if (n, l) == (4003, 15):
            assert len(pares) == 48
    assert set(range(5, 36)) <= simetricos and not {2, 3, 4} & simetricos
    # Base para prolongar la familia 5s + 7t sumando grupos de valor 5.
    assert all(any((m-7*t) % 5 == 0 for t in range(m//7+1)) for m in range(24, 29))
    formas.cache_clear()


def verificar_triangulos():
    # Pares con columnas disjuntas. Los valores del diccionario son multiplicidades.
    pares = {
        4002: ({400: 9, 60: 6, 8: 3, 6: 3}, {300: 9, 200: 6, 30: 3, 4: 3}),
        4003: ({400: 9, 60: 6, 8: 4, 7: 1, 4: 1}, {300: 9, 200: 6, 1: 4, 90: 1, 9: 1})
    }
    for n, (x, y) in pares.items():
        assert x.keys().isdisjoint(y.keys())
        assert sorted(x.values()) == sorted(y.values())
        for p in (x, y):
            assert p.keys() <= set(VALORES)
            assert sum(p.values()) == 21 and sum(v*c for v, c in p.items()) == n
            assert sum(c*c for c in p.values()) == 135
        a, b = gcd(*x.values()), gcd(*y.values())
        enteros = [(i, j) for i in range(a+1) for j in range(b+1) if b*i+a*j <= a*b]
        interiores = [(i, j) for i, j in enteros if i*j and b*i+a*j < a*b]
        assert (len(enteros), len(interiores)) == ((10, 1) if n == 4002 else (3, 0))
        print(n, "· enteros en el triángulo", len(enteros), "· interiores", len(interiores))


def dilataciones(perfil):
    """Largos con una copia entera de un par perpendicular más chico.

    Los intervalos de cada m se trasladan por la tabla de multiplicar.
    Se guarda una unión de posiciones, no el número de formas de repetirlas.
    """
    copias = [[] for _ in perfil]
    for m in range(4, MAXIMO//2 + 1):
        for k in range(2, MAXIMO//m + 1):
            copias[k*m].append((m, k))
    for n in range(2, MAXIMO+1):
        ocupados = bytearray(n//2 + 1)
        for m, k in copias[n]:
            for a, b in perfil[m]:
                ocupados[a*k:b*k+1:k] = bytes([1])*(b-a+1)
        yield n, ocupados


def generar():
    filas = filas_exactas()
    print("Interrupciones:", certificar_continuidad(filas))
    verificar_pares(filas)
    verificar_triangulos()
    perfil = rangos(filas)
    primo = criba(MAXIMO)
    salida = [["n", "clase", "minimo", "capas_totales", "primera_L90", "primera_capa90",
               "ultima_L90", "tramos_L90", "capas_con_90", "capas_con_triangulo_dilatado",
               "primera_L_dilatada"]]
    totales = {True: Counter(), False: Counter()}
    for n, ocupados in dilataciones(perfil):
        tramos = perfil[n]
        minimo_n = minimo(n)
        primera = tramos[0][0] if tramos else ""
        ultima = tramos[-1][1] if tramos else ""
        ortogonales = sum(b-a+1 for a, b in tramos)
        escaladas = ocupados.count(1)
        assert bool(escaladas) == (not primo[n] and n not in (4, 6, 9))
        assert escaladas == sum(ocupados.count(1, a, b+1) for a, b in tramos)
        total = n-minimo_n+1
        totales[primo[n]].update(numeros=1, capas=total, con_90=ortogonales,
                                  con_dilatacion=escaladas, con_algun_90=int(bool(tramos)))
        salida.append((n, "primo" if primo[n] else "compuesto", minimo_n, total, primera,
                       primera-minimo_n if tramos else "", ultima,
                       " | ".join(f"{a}..{b}" for a, b in tramos), ortogonales,
                       escaladas, ocupados.index(1) if escaladas else ""))
    for tipo in (True, False):
        print("Primos" if tipo else "Compuestos", dict(totales[tipo]))
    assert perfil[4002] == perfil[4003] == ((15, 2001),)
    print("Primos desde 5 con el mismo perfil que el entero anterior:",
          sum(perfil[n] == perfil[n-1] for n in range(5, MAXIMO+1) if primo[n]))
    return texto_csv(salida)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Ejecutá sin -O para conservar las comprobaciones.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generar", action="store_true", help="regenerar el CSV de todas las capas")
    argumentos = parser.parse_args()
    ruta = BASE / "todas-las-capas.csv"
    datos = generar()
    if argumentos.generar:
        ruta.write_text(datos, encoding="utf-8")
    assert ruta.read_text(encoding="utf-8") == datos
    print(ruta.name, "OK")
