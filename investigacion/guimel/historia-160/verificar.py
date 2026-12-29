"""Pruebas ajenas al ajuste y al reloj. Usar --descartes para comprobar prefijos."""

import csv
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from math import gcd, isqrt
from pathlib import Path


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def certificado(n, p, e, a):
    assert 2 <= a <= 256 and (n-1) % p**e == 0 and p**(2*e) > n
    z = pow(a, (n-1)//p, n)
    assert pow(z, p, n) == 1 and gcd(z-1, n) == 1


def descartar(d, f, ini, fin, primos):
    # Cubrir [ini, fin) en índices j. Una base que falla Fermat basta para descartar.
    from flint import fmpz
    tope = 10000 if d == 299 else 65536
    vivos = bytearray([1])*(fin-ini)
    for p in range(5, tope+1, 2):
        if not all(p % a for a in range(3, isqrt(p)+1, 2)):
            continue
        j = (-pow(2*f, -1, p)-ini) % p
        if j < len(vivos):
            vivos[j::p] = bytes(1+(len(vivos)-1-j)//p)
    for j in primos:
        if ini <= j < fin:
            assert vivos[j-ini]
            vivos[j-ini] = 0
    for t, vivo in enumerate(vivos):
        if vivo:
            n = fmpz(2*(ini+t)*f+1)
            assert any(pow(fmpz(a), n-1, n) != 1 for a in (2, 3, 5, 7, 11))
    return sum(vivos)


def verificar_region(args):
    reg, hist, datos, exhaustivo = args
    d, q, b, n = (int(reg[c]) for c in ("cifras", "q0", "region", "filas"))
    e = 600 if d == 299 else 2040
    f = 3**e
    j0 = q*200
    assert f % 400 == 1 and len(hist) == int(reg["certificados"])
    certificados, vistos = set(), set()
    for fila in hist:
        t, r, a = (int(fila[c]) for c in ("fila", "resto", "testigo"))
        assert 0 <= t < n and 1 <= r < 400 and gcd(r,400) == 1
        j = j0+200*t+(r-1)//2
        assert j not in vistos
        vistos.add(j)
        x = 2*j*f+1
        assert len(str(x)) == d
        certificado(x, 3, e, a)
        certificados.add((x,a))
    asc = []
    assert len(datos) == (32 if d == 299 else 6)
    for i, grupo in sorted(datos.items()):
        assert set(grupo) == {"creciente", "conjunto", "proth"}
        assert sorted(int(v["turno"]) for v in grupo.values()) == [1,2,3]
        corte = q+18+4*(i-1)
        x = 400*corte*f
        for metodo, v in grupo.items():
            assert int(v["q"]) == corte and v["estado"] == "primo"
            ex, k, pos, a = (int(v[c]) for c in ("e","k","posicion","testigo"))
            assert 1 <= pos <= 65600 and 1 <= int(v["evaluados"]) <= 65600
            assert int(v["busqueda_ns"])+int(v["prueba_ns"]) == int(v["total_ns"])
            p = 2 if metodo == "proth" else 3
            g = p**ex
            entero = k*g+1
            assert x < entero < 10**d and 10**(d-1) <= x
            assert g <= f < p*g and entero-2*g*pos <= x < entero-2*g*(pos-1)
            if (entero, a) not in certificados:
                certificado(entero, p, ex, a)
                certificados.add((entero, a))
            if p == 2:
                assert k % 2 == 1
            else:
                assert k % 2 == 0
                j = k//2
                if j < j0+200*n:
                    assert j in vistos
                if metodo == "creciente":
                    asc.append((200*corte, j))
                else:
                    assert pos >= int(grupo["creciente"]["posicion"])
    for a, z in asc:
        assert all(j < a or j >= z for j in vistos)
        assert all(y < a or y >= z for _, y in asc)
    fermat = 0
    if exhaustivo:
        # Las aperturas hasta la última ya están cubiertas por la historia.
        # Extender al máximo de los primeros éxitos. Los prefijos pueden solaparse.
        ult = max(z for a,z in asc)
        fermat = descartar(d, f, j0, ult+1, vistos | {z for _,z in asc})
    return d, b, len(certificados), fermat


def main():
    if not __debug__ or sys.argv[1:] not in ([], ["--descartes"]):
        sys.exit("Usar sin -O, opcionalmente --descartes")
    entradas = leer("regiones")
    historia = defaultdict(list)
    datos = defaultdict(lambda: defaultdict(dict))
    for fila in leer("historia"):
        historia[fila["cifras"], fila["region"]].append(fila)
    for fila in leer("tiempos"):
        clave = fila["cifras"], fila["region"]
        grupo = datos[clave][int(fila["consulta"])]
        assert fila["metodo"] not in grupo
        grupo[fila["metodo"]] = fila
    saltos = leer("saltos")
    assert len(saltos) == 608
    for fila in saltos:
        grupo = datos[fila["cifras"], fila["region"]][int(fila["consulta"])]
        assert fila["real"] == grupo["creciente"]["posicion"]
    assert len(entradas) == len(datos) == 16
    tareas = []
    for reg in entradas:
        k = reg["cifras"], reg["region"]
        tareas.append((reg, historia[k], dict(datos[k]), bool(sys.argv[1:])))
    with ProcessPoolExecutor(max_workers=2) as pool:
        resultados = list(pool.map(verificar_region, tareas))
    print("Regiones", len(resultados), "certificados distintos por región", sum(r[2] for r in resultados))
    if sys.argv[1:]:
        print("Compuestos confirmados por Fermat tras la criba", sum(r[3] for r in resultados))


if __name__ == "__main__":
    main()
