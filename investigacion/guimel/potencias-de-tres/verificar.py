"""Control independiente con enteros de Python. No necesita FLINT ni listas de primos."""

import argparse
import csv
from math import gcd
from pathlib import Path
from statistics import median


CARPETA = Path(__file__).resolve().parent


def verificar_potencia(n, k, e, a):
    """Criterio clásico de Pocklington para la potencia conocida de 3."""
    f = 3**e
    assert 0 < k < f and n == k*f + 1
    assert f*f > n and e % 20 == 0 and k % 400 == 2 and n % 400 == 3
    assert 1 < a < n
    assert pow(a, n-1, n) == 1
    assert gcd(pow(a, (n-1)//3, n) - 1, n) == 1


def verificar_ejemplos():
    import json

    assert pow(3, 20, 400) == 1
    assert [e for e in range(1, 21) if pow(3, e, 200) == 1] == [20]
    assert (402*3**20+1) % 7 == 0
    verificar_potencia(19532966214403, 5602, 20, 2)
    datos = json.loads((CARPETA / "certificado-5000.json").read_text(encoding="utf-8"))
    u, k, e, a = (datos[c] for c in ("u", "coeficiente", "exponente", "testigo"))
    assert (u, k, e, a) == (516282, 206512802, 10460, 7)
    f = 3**e
    n = k*f+1
    assert k == 400*u+2 and 10**4999 <= n < 10**5000
    primero = (400*datos["u_inicial"]+2)*f+1
    assert primero - 400*f < 10**4999 <= primero
    assert (n-primero)//(400*f)+1 == datos["posicion"] == 3875
    # Leer en bloques para no cambiar el límite global de conversión decimal.
    cifras = (CARPETA / "guimel-5000.txt").read_text(encoding="ascii").strip()
    assert len(cifras) == datos["cifras"] == 5000 and cifras.isdigit()
    valor = 0
    for i in range(0, len(cifras), 500):
        valor = valor*10**500 + int(cifras[i:i+500])
    assert valor == n
    assert int("112101120221022022", 3)*f+1 == n
    assert n == 400*(u*f + (f-1)//200) + 3
    verificar_potencia(n, k, e, a)
    print("Período, ejemplos de control y certificado de 5000 cifras verificados.")


def main():
    if not __debug__:
        raise SystemExit("Ejecutar sin -O para que se apliquen las comprobaciones")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--anteriores", action="store_true", help="recorrer las posiciones anteriores de las 73 filas del CSV (requiere FLINT)")
    args = parser.parse_args()
    if args.anteriores:
        from flint import fmpz
    recorridos = 0
    with (CARPETA / "resultados.csv").open(encoding="utf-8") as archivo:
        filas = list(csv.DictReader(archivo))
    grupos = ("guimel", "control", "potencia")
    esperadas = {(i, g) for i in range(1, 25) for g in grupos} | {(0, "potencia")}
    assert len(filas) == len(esperadas)
    por_tramo = {}
    for fila in filas:
        i, g = int(fila["tramo"]), fila["serie"]
        esperadas.remove((i, g))
        por_tramo[i, g] = fila
        n, inicio = int(fila["primo"]), int(fila["inicio"])
        assert inicio == ((25+9*i)*10**298//25 if i else 10**999)
        assert len(str(n)) == int(fila["cifras"]) == (299 if i else 1000)
        assert n % 400 == 3 and n >= inicio
        if g == "potencia":
            k, e, a = (int(fila[col]) for col in ("coeficiente", "exponente", "testigo"))
            assert e == (600 if i else 2080)
            verificar_potencia(n, k, e, a)
            paso = 400*3**e
        elif g == "control":
            paso = 1200
            assert n % paso == 403
        else:
            paso = 400
        assert int(fila["posiciones"]) == 1+(n-inicio)//paso
        if args.anteriores:
            for j in range(1, int(fila["posiciones"])):
                previo = fmpz(n - j*paso)
                assert pow(fmpz(2), previo-1, previo) != 1, (i, g, j)
                recorridos += 1
    assert not esperadas
    grande = por_tramo[0, "potencia"]
    assert int(grande["primo"]) == 4151602 * 3**2080 + 1
    assert int(grande["primo"]) == int("21210220221001", 3)*3**2080 + 1
    assert (CARPETA / "guimel-1000.txt").read_text().strip() == grande["primo"]
    print("Verificados 25 certificados de Pocklington y la estructura de las 73 filas.")
    if args.anteriores:
        print("Posiciones anteriores que fallaron Fermat en base 2:", recorridos)
    verificar_ejemplos()
    for g in grupos:
        lote = [por_tramo[i, g] for i in range(1, 25)]
        for campo in ("posiciones", "pruebas_probables", "busqueda_ms", "flint_ms",
                      "pocklington_ms", "total_flint_ms", "total_pocklington_ms"):
            valores = [float(f[campo]) for f in lote if f[campo] != ""]
            if valores:
                print(g, campo, "mediana", round(median(valores), 6), "total", round(sum(valores), 6))


if __name__ == "__main__":
    main()
