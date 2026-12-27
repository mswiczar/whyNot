"""Verificador independiente por división entera exacta de los nuevos récords 5D y 4D.

Python 3.9 o superior, sin paquetes externos. Ejecutar sin -O desde la raíz:
    python3 -B investigacion/rango-12-a-18-cifras/verificar_records_5d_4d.py

Con --csv regenera determinísticamente records_5d.csv y teseractos_4d_estrictos_12cifras.csv.

Comprueba por división entera directa hasta floor(sqrt(n)) inclusive (cero pruebas
probabilísticas, incluso en los vértices de 17 cifras donde sqrt(n) <= 143.002.474):
1. Récord estricto 5D en 6 bloques (< 10^18, 11 a 17 cifras): 26/32 primos con
   las mismas 14 letras clásicas (אבזטיכמצקרשתתת) y 5/5 movimientos fijos de letras
   en las 80 aristas (origen 21.619.742.597, máximo 20.449.707.590.002.211).
2. Récord estricto 5D en 4 bloques (< 10^12, 11 a 12 cifras): 25/32 primos con
   las mismas 13 letras clásicas (אגזטיכנעקרתתת) y 5/5 movimientos fijos (origen
   11.023.959.677, máximo 959.673.011.027, con eje acoplado centenas+unidades).
3. Récord estricto 5D en 5 bloques (< 10^15, 12 a 15 cifras): 25/32 primos con
   las mismas 13 letras clásicas (גוזטכלפקרשתתת) y 5/5 movimientos fijos (origen
   227.706.489.533, máximo 400.489.136.627.303).
4. Extensión 5D de bolsa fija 26/32 (16 + 10 primos, 3/5 ejes fijos) construida
   sobre el teseracto 16/16 de 12 cifras uniformes 207.581.713.429.
5. Los 17 hipercubos 4D estrictos (16/16 primos con 4/4 movimientos fijos) hallados
   por debajo de 10^12, incluidos los 11 primeros casos de longitud decimal uniforme
   (12 cifras exactas en los 16 vértices, desde 123.831.797.179) y el caso mixto
   de origen de 9 cifras 661.779.197 (< 823.251.199), verificando además que los
   17 se parten en entre 2 y 7 multiconjuntos distintos de dígitos en base 10.
"""
import csv
import math
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent

U_T = ("", *"אבגדהוזחט")
T_T = ("", *"יכלמנסעפצ")
H_T = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")
VAL = dict(zip("אבגדהוזחטיכלמנסעפצקרשת", [*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400]))

# (id_caso, bloques, primos_esperados, ejes_fijos_esperados, origen, [5 pasos ordenados])
RECORDS_5D = [
    (
        "estricto_6bloques_26de32",
        6,
        26,
        5,
        21619742597,
        [79999920, 299999700, 299999700000, 399600000000, 20448985990559994],
    ),
    (
        "estricto_4bloques_25de32",
        4,
        25,
        5,
        11023959677,
        [8399592000, 40049959950, 100199899800, 399999600000, 399999999600],
    ),
    (
        "estricto_5bloques_25de32",
        5,
        25,
        5,
        227706489533,
        [29999970, 1999998000, 59999940000, 199999800000, 399999400399800],
    ),
    (
        "bolsa_fija_6bloques_26de32_16mas10",
        6,
        26,
        3,
        207581713429,
        [1999999998, 9999990000, 200099999700, 399999600000, 20302999500097080],
    ),
]

# Los 17 hipercubos 4D de 16/16 primos con 4/4 movimientos fijos estrictos en las 10.000 bolsas más ricas < 10^12 (+ < 10^10)
STRICT_4D_16 = [
    (661779197, [5999994, 8999991000, 70029989910, 300299499900]),
    (823251199, [5999994, 69969960, 99800100, 999999000]),
    (11237908783, [699699600, 6995993004, 20049999930, 399999600000]),
    (13344979607, [399999600, 60002935002, 200099600100, 399999600000]),
    (13637708549, [10029960, 5001994998, 299600100000, 399899600100]),
    (21267819943, [399999600, 25946002026, 399999600000, 400299799500]),
    (123831797179, [99999900, 6041993958, 199999800000, 399200000400]),
    (141896669353, [1999999998, 10002977010, 399200000400, 399999600000]),
    (207581713429, [1999999998, 9999990000, 200099999700, 399999600000]),
    (211857129983, [25999974, 7999992000, 9999990000, 599400399600]),
    (233318987459, [39999960, 49998951000, 200399599800, 399999600000]),
    (271593364817, [3999996, 399999600, 19969950060, 299700399600]),
    (303587641459, [1999998, 79969999950, 200199999600, 399999400200]),
    (337043869991, [99900, 47999952, 399999600, 500299200000]),
    (357011983969, [49999950, 99999900, 24001974000, 399999600000]),
    (387601863599, [299999700, 12085937964, 99999900000, 399999600000]),
    (449217574783, [69999930, 399999600, 27996969006, 199800199800]),
]


def letras_bloque(x: int) -> str:
    assert 0 <= x <= 999
    h, r = divmod(x, 100)
    t, u = divmod(r, 10)
    return H_T[h] + {15: "טו", 16: "טז"}.get(r, T_T[t] + U_T[u])


def division_directa_exacta(n: int):
    """Devuelve (True, None) si n es primo o (False, menor_divisor_primo) por división entera hasta floor(sqrt(n))."""
    assert n >= 2
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if n == p:
            return True, None
        if n % p == 0:
            return False, p
    limite = math.isqrt(n)
    d = 41
    while d <= limite:
        if n % d == 0:
            return False, d
        if n % (d + 2) == 0:
            return False, d + 2
        d += 6
    return True, None


def descomponer_bloques(n: int, nb: int):
    assert 0 < n < 1000 ** nb
    digs = [(n // (1000 ** j)) % 1000 for j in range(nb - 1, -1, -1)]
    hebs = [letras_bloque(b) for b in digs]
    return digs, hebs


def contar_ejes_fijos(palabras, dim: int) -> int:
    n_verts = 1 << dim
    assert len(palabras) == n_verts
    inv = [Counter((j, ch) for j, s in enumerate(w) for ch in s) for w in palabras]
    fijos = 0
    for bit in range(dim):
        salto = 1 << bit
        difs = []
        for i in range(n_verts):
            if not (i & salto):
                c = inv[i + salto].copy()
                c.subtract(inv[i])
                difs.append({k: v for k, v in c.items() if v})
        if difs[0] and all(x == difs[0] for x in difs):
            fijos += 1
    return fijos


def auditar_todo(escribir_csv: bool = False):
    if not __debug__:
        raise SystemExit("Ejecutar Python sin la opción -O.")

    filas_5d = []
    print("=== 1. Verificación por división entera exacta de los récords 5D (128 vértices) ===")
    for cid, nb, esp_primos, esp_fijos, origen, pasos in RECORDS_5D:
        assert pasos == sorted(pasos) and all(s > 0 for s in pasos)
        verts = [origen + sum(pasos[b] for b in range(5) if (m >> b) & 1) for m in range(32)]
        assert len(set(verts)) == 32

        palabras = []
        bolsas = set()
        sumas_bloques = set()
        familias_dec = set()
        primos = 0

        for m, v in enumerate(verts):
            digs, hebs = descomponer_bloques(v, nb)
            palabras.append(hebs)
            bolsa = "".join(sorted("".join(hebs)))
            bolsas.add(bolsa)
            sumas_bloques.add(sum(digs))
            assert sum(VAL[ch] for ch in bolsa) == sum(digs)
            familias_dec.add("".join(sorted(str(v))))

            es_p, div = division_directa_exacta(v)
            if es_p:
                primos += 1
                factor_str = ""
            else:
                assert div is not None and div > 1 and v % div == 0
                q = v // div
                assert div * q == v
                factor_str = f"{div} * {q}"

            coords = [(m >> b) & 1 for b in range(5)]
            filas_5d.append({
                "caso": cid,
                "indice": m,
                "e1": coords[0],
                "e2": coords[1],
                "e3": coords[2],
                "e4": coords[3],
                "e5": coords[4],
                "numero": v,
                "cifras": len(str(v)),
                "bloques_dec": "|".join(f"{b:03d}" for b in digs),
                "bloques_hebreo": "|".join(h if h else "—" for h in hebs),
                "es_primo": 1 if es_p else 0,
                "factorizacion_compuesto": factor_str,
            })

        assert len(bolsas) == 1, f"Bolsa no constante en {cid}"
        assert len(sumas_bloques) == 1, f"Suma de bloques no constante en {cid}"
        fijos = contar_ejes_fijos(palabras, 5)
        assert primos == esp_primos, f"{cid}: primos {primos} != {esp_primos}"
        assert fijos == esp_fijos, f"{cid}: ejes fijos {fijos} != {esp_fijos}"
        bolsa_unica = next(iter(bolsas))
        print(
            f"  OK {cid}: {primos}/32 primos | ejes fijos {fijos}/5 | "
            f"{origen:,} -> {max(verts):,} | {len(bolsa_unica)} letras ({bolsa_unica}) | "
            f"{len(familias_dec)} multiconjuntos base-10".replace(",", ".")
        )

    filas_4d = []
    uniformes_12 = 0
    print("\n=== 2. Verificación por división entera exacta de los 17 teseractos 4D estrictos (272 primos) ===")
    for idx_c, (origen, pasos) in enumerate(STRICT_4D_16, start=1):
        assert pasos == sorted(pasos) and all(s > 0 for s in pasos)
        verts = [origen + sum(pasos[b] for b in range(4) if (m >> b) & 1) for m in range(16)]
        assert len(set(verts)) == 16

        palabras = []
        bolsas = set()
        sumas_bloques = set()
        familias_dec = set()
        for v in verts:
            digs, hebs = descomponer_bloques(v, 4)
            palabras.append(hebs)
            bolsas.add("".join(sorted("".join(hebs))))
            sumas_bloques.add(sum(digs))
            familias_dec.add("".join(sorted(str(v))))
            es_p, _ = division_directa_exacta(v)
            assert es_p, f"Fallo de primalidad en {v}"

        assert len(bolsas) == 1 and len(sumas_bloques) == 1
        fijos = contar_ejes_fijos(palabras, 4)
        assert fijos == 4
        c_min, c_max = len(str(min(verts))), len(str(max(verts)))
        es_unif = c_min == c_max
        if es_unif and c_min == 12:
            uniformes_12 += 1
        bolsa_u = next(iter(bolsas))
        assert len(familias_dec) >= 2, "Sorpresa: un caso coincidiría en base 10"

        filas_4d.append({
            "id": idx_c,
            "origen": origen,
            "vertice_mayor": max(verts),
            "cifras_min": c_min,
            "cifras_max": c_max,
            "longitud_uniforme": 1 if es_unif else 0,
            "paso_1": pasos[0],
            "paso_2": pasos[1],
            "paso_3": pasos[2],
            "paso_4": pasos[3],
            "cantidad_letras": len(bolsa_u),
            "bolsa_letras": bolsa_u,
            "suma_bloques": next(iter(sumas_bloques)),
            "multiconjuntos_base10": len(familias_dec),
        })
        etiqueta = f"UNIFORME {c_min}c" if es_unif else f"MIXTO {c_min}..{c_max}c"
        print(
            f"  OK #{idx_c:02d} [{etiqueta:12s}]: {origen:,} -> {max(verts):,} | "
            f"{len(bolsa_u)} letras ({bolsa_u}) | {len(familias_dec)} familias base-10".replace(",", ".")
        )

    assert uniformes_12 == 11
    csv_5d = HERE / "records_5d.csv"
    csv_4d = HERE / "teseractos_4d_estrictos_12cifras.csv"

    if escribir_csv:
        with csv_5d.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(filas_5d[0].keys()))
            w.writeheader()
            w.writerows(filas_5d)
        with csv_4d.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(filas_4d[0].keys()))
            w.writeheader()
            w.writerows(filas_4d)
        print(f"\nArchivos CSV generados: {csv_5d.name} ({len(filas_5d)} filas) y {csv_4d.name} ({len(filas_4d)} filas).")
    else:
        assert csv_5d.exists() and csv_4d.exists(), "Faltan archivos CSV; ejecutar primero con --csv."
        leidas_5d = list(csv.DictReader(csv_5d.open(encoding="utf-8")))
        leidas_4d = list(csv.DictReader(csv_4d.open(encoding="utf-8")))
        assert len(leidas_5d) == len(filas_5d)
        assert len(leidas_4d) == len(filas_4d)
        for a, b in zip(leidas_5d, filas_5d):
            assert {k: str(v) for k, v in b.items()} == a
        for a, b in zip(leidas_4d, filas_4d):
            assert {k: str(v) for k, v in b.items()} == a
        print("\nContraste byte a byte contra records_5d.csv y teseractos_4d_estrictos_12cifras.csv: 100% EXACTO.")


if __name__ == "__main__":
    auditar_todo(escribir_csv=("--csv" in sys.argv[1:]))
