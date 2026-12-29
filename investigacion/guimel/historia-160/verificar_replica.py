"""Comprobar las ventanas independientes de la réplica mediante enteros y Fermat."""

import sys
from bisect import bisect_left
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor

from verificar import certificado, descartar, leer


def verificar_region(datos):
    origen, primos, pred = datos
    f = 3**600
    inicio = 200*origen
    js = []
    for v in primos:
        j = inicio+int(v["j_relativo"])
        n = 2*j*f+1
        assert int(v["q0"]) == origen and len(str(n)) == 299
        assert inicio <= j < inicio+302*200
        certificado(n, 3, 600, int(v["testigo"]))
        js.append(j)
    assert sorted(set(js)) == js
    assert len(pred) == 128 and {(int(v["consulta"]),v["modelo"]) for v in pred} == {
        (i,m) for i in range(1,65) for m in ("criba","conjunto")}
    for fila in pred:
        q = origen+18+4*(int(fila["consulta"])-1)
        assert int(fila["q"]) == q
        j = js[bisect_left(js, 200*q)]
        assert j-200*q+1 == int(fila["real"])
    return descartar(299, f, inicio, inicio+302*200, set(js))


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Ejecutar sin -O")
    ps, casos = defaultdict(list), defaultdict(list)
    for p in leer("replica-primos"):
        ps[int(p["region"])].append(p)
    for f in leer("replica"):
        casos[int(f["region"])].append(f)
    assert set(ps) == set(casos) == set(range(1,33))
    tareas = [(int(ps[i][0]["q0"]),ps[i],casos[i]) for i in range(1,33)]
    comienzos = sorted([q for q,_,_ in tareas]+[int(f["q0"]) for f in leer("regiones") if f["cifras"]=="299"])
    assert min(b-a for a,b in zip(comienzos, comienzos[1:])) > 500
    with ProcessPoolExecutor(max_workers=2) as pool:
        n = sum(pool.map(verificar_region,tareas))
    print("Comprobados 2.048 saltos en 32 regiones y",sum(map(len,ps.values())),"primos")
    print("Descartes por Fermat después de la criba", n)
