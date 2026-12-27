"""Geometría aditiva de los 400 restos, sin datos de entrenamiento ni de prueba.

Ejecutar con Python 3.9 o posterior. El CSV se escribe en el directorio actual
después de contrastar la construcción por déficits con las sumas directas.
"""

import csv
from fractions import Fraction
from math import comb, factorial, gcd, isqrt
from pathlib import Path


TAV = 400
LETRAS = (*range(1, 10), *range(10, 100, 10), 100, 200, 300, TAV)
DEFICITS = tuple(TAV - valor for valor in LETRAS if valor != TAV)
EXCESOS = (0, 1, 2)
GRADO = 5
ESCALA = factorial(GRADO) * TAV**GRADO
CABECERA = ("r", "w", "m0", "m1", "m2", "c0", "c1", "c2", "c3", "c4", "c5", "clave")


def peso(r):
    """Cantidad de posiciones decimales no nulas en el resto."""
    return int(r >= 100) + int(r // 10 % 10 > 0) + int(r % 10 > 0)


def umbral(e):
    """Desde este cociente, sumar una tav es una biyección entre capas de exceso e.

    Si se usan q-d tav, las letras menores que 100 suman 100a+10t+u.
    Reuniendo unidades y decenas sin aumentar la longitud, hacen falta al
    menos a+[t>0]+[u>0] letras de ese tipo. Quedan a lo sumo d+[h>0]+e-a
    letras de 100, 200 o 300. Comparar su suma con 400d+100h-100a da
    d+2a <= 3[h>0]-h+3e <= 2+3e. Por tanto, en el cociente siguiente
    toda escritura de la capa contiene al menos una tav que se puede quitar.
    """
    return 2 + 3 * e


def sin_orden(valores, limite):
    """DP de combinaciones sin orden, admitiendo repetición y cualquier longitud."""
    cuenta = [1] + [0] * limite
    for valor in valores:
        for n in range(valor, limite + 1):
            cuenta[n] += cuenta[n - valor]
    return cuenta


def ordenadas(valores, limite, longitud):
    """DP por última letra. La celda [j][n] cuenta secuencias de j letras de suma n."""
    tabla = [[1] + [0] * limite]
    for _ in range(longitud):
        anterior = tabla[-1]
        actual = [0] * (limite + 1)
        for valor in valores:
            for n in range(valor, limite + 1):
                actual[n] += anterior[n - valor]
        tabla.append(actual)
    return tabla


def caminos(q, w, coef):
    """Elegir las j posiciones de la cola ordenada entre q+w lugares."""
    return sum(c * comb(q + w, j) for j, c in enumerate(coef))


def clave_con_signo(r, w, coef):
    """Calcular 120 * 400**5 * P(-r/400) íntegramente en enteros."""
    total = 0
    producto = 1
    for j, c in enumerate(coef):
        total += c * (factorial(GRADO) // factorial(j)) * TAV ** (GRADO - j) * producto
        producto *= TAV * (w - j) - r
    return total


def construir():
    # Para n=400q+r y longitud q+w+e el déficit respecto de usar solo tav
    # es 400(w+e)-r. Cada combinación de déficits positivos se completa
    # de una única manera con tav cuando q alcanza el umbral.
    maximo = max(TAV * peso(r) - r for r in range(TAV))
    combinaciones = sin_orden(DEFICITS, maximo + TAV * max(EXCESOS))
    colas = ordenadas(DEFICITS, maximo, maximo // min(DEFICITS))
    filas = []
    for r in range(TAV):
        w = peso(r)
        deficit = TAV * w - r
        cantidades = [combinaciones[deficit + TAV * e] for e in EXCESOS]
        # En el mínimo, j=w+d <= 3+2. Se comprueban también los grados
        # superiores hasta el máximo posible por el menor déficit.
        assert not any(fila[deficit] for fila in colas[GRADO + 1 :])
        coef = [fila[deficit] for fila in colas[: GRADO + 1]]
        clave = abs(clave_con_signo(r, w, coef))
        filas.append((r, w, *cantidades, *coef, clave))
    return filas


def sumas_directas(limite, longitud):
    """Control independiente con los 22 valores originales, incluida la tav."""
    minimo = [0] + [limite + 1] * limite
    for n in range(1, limite + 1):
        minimo[n] = 1 + min(minimo[n - v] for v in LETRAS if v <= n)
    con_orden = ordenadas(LETRAS, limite, longitud)
    sin_permutar = [[0] * (limite + 1) for _ in range(longitud + 1)]
    sin_permutar[0][0] = 1
    for v in LETRAS:
        for j in range(1, longitud + 1):
            anterior, actual = sin_permutar[j - 1], sin_permutar[j]
            for n in range(v, limite + 1):
                actual[n] += anterior[n - v]
    return minimo, con_orden, sin_permutar


def validar(filas):
    # Se comparan cinco cocientes consecutivos desde el mayor umbral, además
    # de todos los casos anteriores. El cero representa la escritura vacía.
    q_max = umbral(max(EXCESOS)) + 4
    limite = TAV * (q_max + 1) - 1
    longitud = q_max + 3 + max(EXCESOS)
    minimo, orden, formas = sumas_directas(limite, longitud)
    assert len(filas) == TAV and len(LETRAS) == 22
    for r, w, m0, m1, m2, *resto in filas:
        coef, clave = resto[:-1], resto[-1]
        assert len(coef) == GRADO + 1 and coef[0] == int(r == 0)
        # Suma directa de colas sin tav. El objetivo para j letras es
        # r+400(j-w). Si es negativo, la cola no existe.
        for j, c in enumerate(coef):
            objetivo = r + TAV * (j - w)
            esperadas = 0
            if objetivo >= 0:
                for i in range(j + 1):
                    # Inclusión-exclusión sobre i lugares forzados a ser tav.
                    saldo = objetivo - i * TAV
                    if saldo >= 0:
                        esperadas += (-1) ** i * comb(j, i) * orden[j - i][saldo]
            assert c == esperadas, (r, j, c, esperadas)
        suma = Fraction(0)
        binomial = Fraction(1)
        for j, c in enumerate(coef):
            suma += c * binomial
            binomial *= (w - Fraction(r, TAV) - j) / (j + 1)
        firmado = clave_con_signo(r, w, coef)
        assert ESCALA * suma == firmado and abs(firmado) == clave
        for q in range(q_max + 1):
            n = TAV * q + r
            L = q + w
            assert minimo[n] == L
            assert orden[L][n] == caminos(q, w, coef)
            if n:
                assert (ESCALA * orden[L][n] - firmado) % n == 0
                if gcd(n, ESCALA) == 1:
                    assert gcd(n, orden[L][n]) == gcd(n, clave)
            for e, estable in zip(EXCESOS, (m0, m1, m2)):
                if q >= umbral(e):
                    assert formas[L + e][n] == estable, (n, e)
    for e in EXCESOS:
        # En el resto 111, la cola de 3+4e letras de 300, una de 10 y
        # una de 1 alcanza el umbral sin tav. La capa crece en ese paso.
        q = umbral(e)
        n = TAV * q + 111
        L = q + 3 + e
        assert n == 300 * (3 + 4 * e) + 11 and L == 3 + 4 * e + 2
        assert formas[L - 1][n - TAV] < formas[L][n] == filas[111][2 + e]
    primo, compuesto = 911, 1_202_111
    assert all(primo % i for i in range(2, isqrt(primo) + 1))
    assert compuesto == 19 * 63_269 and compuesto - primo == TAV * 3003
    assert divmod(primo, TAV) == (2, 111) and divmod(compuesto, TAV) == (3005, 111)
    assert formas[3][111] == 9 and formas[4][511] == 14 and formas[5][911] == 19
    fila = filas[111]
    assert fila[2] == 19
    for n in (primo, compuesto):
        q = n // TAV
        L = q + fila[1]
        cantidad = caminos(q, fila[1], fila[5:-1])
        assert gcd(n, 3003) == gcd(n, L) == gcd(n, cantidad) == gcd(n, fila[-1]) == 1
    print(f"DP directa de 0 a {limite}. Longitudes y caminos comprobados sin discrepancias.")
    print("400 restos. Coeficientes por inclusión-exclusión y claves por aritmética racional.")
    print("Umbrales óptimos de q para excesos 0, 1 y 2 comprobados en 2, 5 y 8.")
    print("911 es primo y 1.202.111 = 19 × 63.269. Ambos tienen 19 formas mínimas.")
    print("Ambos pasan los filtros de MCD con 3.003, la longitud y los caminos.")
    print(f"Máximo de m2 = {max(f[4] for f in filas)}. Máximo de clave = {max(f[-1] for f in filas)}.")


def main():
    if not __debug__:
        raise SystemExit("Ejecutar sin -O para mantener activas las comprobaciones.")
    filas = construir()
    validar(filas)
    salida = Path("geometria.csv")
    with salida.open("w", encoding="utf-8", newline="") as archivo:
        escritor = csv.writer(archivo, lineterminator="\n")
        escritor.writerow(CABECERA)
        escritor.writerows(filas)
    print(f"{salida} generado con {len(filas)} filas.")


if __name__ == "__main__":
    main()
