"""Control de los certificados, las poblaciones ensayadas y los saltos en j."""

import csv
import sys
from collections import defaultdict
from math import gcd, isqrt
from pathlib import Path


def leer(nombre):
    with Path(nombre+".csv").open(encoding="utf8") as archivo:
        return list(csv.DictReader(archivo))


def certificado(n, p, e, a):
    f = p**e
    assert (n-1) % f == 0 and f*f > n and 2 <= a <= 256
    z = pow(a, (n-1)//p, n)
    assert pow(z, p, n) == 1 and gcd(z-1, n) == 1


def criba_independiente(tope):
    return [i for i in range(2, tope+1) if all(i % p for p in range(2, isqrt(i)+1))]


def descartar(ini, fin, f, primos):
    # Índices j en [ini,fin). Otro tamiz y Fermat, sin llamar al buscador.
    from flint import fmpz
    vivos = bytearray([1])*(fin-ini)
    for p in primos:
        if p in (2, 3):
            continue
        indice = (-pow(2*f, -1, p)-ini) % p
        if indice < len(vivos):
            vivos[indice::p] = bytes(1+(len(vivos)-1-indice)//p)
    for offset, v in enumerate(vivos):
        if v:
            n = fmpz(2*(ini+offset)*f+1)
            assert any(pow(fmpz(a), n-1, n) != 1 for a in (2, 3, 5, 7, 11))
    return sum(vivos)


def main(completo):
    datos = leer("entrenamiento")
    assert len(datos) == 4097
    ks = [int(f["k"]) for f in datos]
    assert all(k % 2 == 0 for k in ks) and all(b > a for a, b in zip(ks, ks[1:]))
    for k, fila in zip(ks, datos):
        certificado(k*3**600+1, 3, 600, int(fila["testigo"]))
    assert sum(int(f["evaluados"]) for f in datos[1:]) == int(leer("ajuste")[0]["evaluados"])
    print("Verificados los 4.097 primos de ajuste", flush=True)
    grupos = defaultdict(dict)
    for fila in leer("busquedas"):
        d, i = int(fila["cifras"]), int(fila["tramo"])
        assert fila["metodo"] not in grupos[d, i]
        grupos[d, i][fila["metodo"]] = fila
    origenes = {(int(f["cifras"]), int(f["tramo"])): f
                for f in leer("../combinaciones-tiempo/tiempos")
                if f["fase"] == "reserva" and f["base"] == "3" and f["resto"] == "0"}
    assert grupos.keys() == origenes.keys() and len(grupos) == 304
    assert ks[-1] < min(int(f["k"]) for (d, _), f in origenes.items() if d == 299)
    saltos = leer("saltos-grandes")
    assert len(saltos) == 912
    assert {(int(f["cifras"]), int(f["tramo"]), f["modelo"]) for f in saltos} == {
        (d, i, m) for d, i in grupos for m in ("criba", "desplazamiento", "pares")}
    for f in saltos:
        d, i = int(f["cifras"]), int(f["tramo"])
        v = grupos[d, i]["creciente"]
        assert int(f["distancia"]) == int(v["posicion"])
        assert int(f["origen"]) == (int(v["k_inicial"])+1) % 400
        assert int(f["destino"]) == (int(v["k_final"])+1) % 400
    for (d, i), ensayos in sorted(grupos.items()):
        assert set(ensayos) == {"creciente", "pares", "azar", "proth"}
        assert sorted(int(r["turno"]) for r in ensayos.values()) == [1, 2, 3, 4]
        e3 = 600 if d == 299 else 2040
        f = 3**e3
        k = int(origenes[d, i]["k"])
        comienzo = k*f+1
        certificado(comienzo, 3, e3, int(origenes[d, i]["testigos"]))
        for metodo, r in ensayos.items():
            assert r["estado"] == "primo" and int(r["k_inicial"]) == k
            e, fin, j, a = (int(r[c]) for c in ("exponente", "k_final", "posicion", "testigo"))
            assert 1 <= j <= 65536 and 1 <= int(r["evaluados"]) <= 65536
            p = 2 if metodo == "proth" else 3
            g = p**e
            assert g <= f < g*p
            n = fin*g+1
            assert comienzo < n and len(str(n)) == d
            assert int(r["busqueda_ns"])+int(r["prueba_ns"]) == int(r["total_ns"])
            if p == 2:
                assert fin % 2 == 1 and n-2*g*j <= comienzo < n-2*g*(j-1)
            else:
                assert fin == k+2*j and j >= int(ensayos["creciente"]["posicion"])
            certificado(n, p, e, a)
    print("Verificados 304 inicios, 1.216 certificados nuevos y 912 pronósticos con su distancia", flush=True)
    if completo:
        ps = criba_independiente(65536)
        assert len(ps) == 6542
        chicos = [p for p in ps if p <= 10000]
        f = 3**600
        j0 = (10**298-2)//(2*f)+1
        n = 0
        # Para no incluir en la lista a los propios primos entrenados, recorrer las brechas.
        for k, r in zip(ks, datos):
            intentos = descartar(j0, k//2, f, chicos)
            assert intentos+1 == int(r["evaluados"])
            n += intentos
            j0 = k//2+1
        print("Descartes de ajuste por Fermat", n, flush=True)
        for d in (299, 1000):
            f = 3**(600 if d == 299 else 2040)
            brutos = n = 0
            for (cifras, _), ensayos in grupos.items():
                if cifras != d:
                    continue
                r = ensayos["creciente"]
                j0, j1 = int(r["k_inicial"])//2+1, int(r["k_final"])//2
                intentos = descartar(j0, j1, f, chicos if d == 299 else ps)
                assert intentos+1 == int(r["evaluados"])
                brutos += j1-j0
                n += intentos
            print(d, "descartes por criba", brutos-n, "por Fermat", n, flush=True)


if __name__ == "__main__":
    if not __debug__ or sys.argv[1:] not in ([], ["--descartes"]):
        sys.exit("Usar sin -O, opcionalmente con --descartes")
    main(bool(sys.argv[1:]))
