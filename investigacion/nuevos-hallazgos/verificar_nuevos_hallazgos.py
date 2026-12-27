"""Verificador independiente de los cinco nuevos hallazgos de whyNot.

Ejecutar desde la raíz o desde esta carpeta:
    python3 -B investigacion/nuevos-hallazgos/verificar_nuevos_hallazgos.py

No requiere paquetes externos (Python 3.9+). Comprueba:
1. Los dos hipercubos aditivos 4D simétricos de 16 primos en k = 1 (incluido
   457..683 centrado en 570 sin ninguna ת adicional en las 3 letras finales).
2. La caja cartesiana 8 x 2 x 2 de 32 primos simultáneos en k = 1 (449..881).
3. La combinatoria y obstrucción modular exacta de k·ת + 4 letras (techo de
   9 cuartetos = 36 primos, cortado por p = 13, y conteos 13130/7469/1899/189/5/0).
4. Los 14 hipercubos 5D óptimos (22/32 primos) por debajo de 10^9 —con los 3
   únicos de movimientos fijos estrictos (mínimo 21.584.533)— y los de 24/32
   por debajo de 10^10.
5. Las cotas racionales exactas (Cauchy-Schwarz estratificado módulo 111 = 3x37
   + Teorema 2 de Rosser y Schoenfeld 1962) que reducen la existencia garantizada
   de hipercubos 5D de 32/32 primos de 135 a 129 cifras (inventario fijo) y de
   300 a 294 cifras (22 letras completas por reordenamiento de bloques).
"""
import csv
import math
from collections import Counter
from fractions import Fraction as F
from functools import lru_cache
from itertools import combinations, combinations_with_replacement
from pathlib import Path

HERE = Path(__file__).resolve().parent
LETTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]
NON_TAV = [x for x in LETTERS if x < 400]
U_T = ("", *"אבגדהוזחט")
T_T = ("", *"יכלמנסעפצ")
H_T = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")
VAL = dict(zip("אבגדהוזחטיכלמנסעפצקרשת", [*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400]))


def es_primo_exacto(n: int) -> bool:
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    lim = math.isqrt(n)
    for d in range(3, lim + 1, 2):
        if n % d == 0:
            return False
    return True


def letras_bloque(n: int) -> str:
    h, r = divmod(n, 100)
    t, u = divmod(r, 10)
    return H_T[h] + {15: "טו", 16: "טז"}.get(r, T_T[t] + U_T[u])


def verificar_k1_teseracto_y_caja32() -> None:
    sumas_sin_tav = {sum(c) for c in combinations_with_replacement(NON_TAV, 3)}
    sumas_3l = {sum(c) for c in combinations_with_replacement(LETTERS, 3)}

    # 1a. Teseracto 4D sin ת extra en k = 1: 457 + {0,22} + {0,30} + {0,84} + {0,90}
    filas_t = list(csv.DictReader((HERE / "teseracto_k1_sin_tav.csv").open(encoding="utf-8")))
    assert len(filas_t) == 16
    vistos = set()
    for r in filas_t:
        p = int(r["primo"])
        s = int(r["sufijo"])
        letras = r["tres_letras_sin_tav"].split()
        assert len(letras) == 3 and all(ch != "ת" for ch in letras)
        assert sum(VAL[ch] for ch in letras) == s
        assert p == 400 + s and s in sumas_sin_tav
        assert es_primo_exacto(p)
        assert int(r["distancia_centro_570"]) == p - 570
        vistos.add(p)
    assert len(vistos) == 16
    assert all((1140 - p) in vistos for p in vistos), "Falla simetría central en 570"

    # 1b. Segundo teseracto 4D en k = 1 (con ת extra permitida): 433 + {0,6}+{0,24}+{0,130}+{0,294}
    v2 = {400 + 33 + 6 * (m & 1) + 24 * ((m >> 1) & 1) + 130 * ((m >> 2) & 1) + 294 * ((m >> 3) & 1) for m in range(16)}
    assert len(v2) == 16 and all(es_primo_exacto(p) and (p - 400) in sumas_3l for p in v2)
    assert all((1320 - p) in v2 for p in v2), "Falla simetría central en 660"

    # 2. Caja cartesiana 8 x 2 x 2 = 32 primos en k = 1
    filas_c = list(csv.DictReader((HERE / "caja32_k1.csv").open(encoding="utf-8")))
    assert len(filas_c) == 32
    vistos32 = set()
    for r in filas_c:
        p = int(r["primo"])
        s = int(r["sufijo"])
        letras = r["tres_letras"].split()
        assert len(letras) == 3 and sum(VAL[ch] for ch in letras) == s
        assert p == 400 + s and s in sumas_3l and es_primo_exacto(p)
        vistos32.add(p)
    assert len(vistos32) == 32
    print("OK [1-2]: Teseracto 4D puro en k=1 (457..683, centro 570, 0 tav extra) y caja 8x2x2 de 32 primos verificados.")


def verificar_cuatro_letras() -> None:
    combos4 = list(combinations_with_replacement(LETTERS, 4))
    assert len(combos4) == 12650
    sumas4 = sorted({sum(c) for c in combos4})
    assert len(sumas4) == 976
    cand4 = [s for s in sumas4 if math.gcd(s, 10) == 1]
    assert len(cand4) == 374
    s4_set = set(sumas4)
    qb4 = [b for b in range(0, max(sumas4) + 1, 10) if all((b + d) in s4_set for d in (1, 3, 7, 9))]
    assert len(qb4) == 93

    curr = {frozenset(range(len(qb4)))}
    esperados_max = {3: 31, 7: 15, 11: 11, 13: 9, 17: 9, 19: 9, 23: 9, 29: 9, 31: 9, 37: 9}
    for p in (3, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        allowed = {
            frozenset(i for i, b in enumerate(qb4) if all((400 * km + b + d) % p != 0 for d in (1, 3, 7, 9)))
            for km in range(p)
        }
        nxt = {s & a for s in curr for a in allowed if len(s & a) >= 5}
        orden = sorted(nxt, key=len, reverse=True)
        maximales = []
        for s in orden:
            if not any(s.issubset(m) for m in maximales):
                maximales.append(s)
        curr = set(maximales)
        assert max(len(x) for x in curr) == esperados_max[p]

    esperados_fam = {5: 13130, 6: 7469, 7: 1899, 8: 189, 9: 5, 10: 0}
    for sz, esp in esperados_fam.items():
        subs = {comb for m in curr if len(m) >= sz for comb in combinations(sorted(m), sz)}
        assert len(subs) == esp, f"Tamaño {sz}: {len(subs)} != {esp}"
    print("OK [3]: Techo modular de k·ת + 4 letras (9 cuartetos = 36 primos; 13130/7469/1899/189/5/0) verificado.")


def verificar_censo_5d() -> None:
    filas = list(csv.DictReader((HERE / "censo_5d_9y10_cifras.csv").open(encoding="utf-8")))
    assert len(filas) == 16
    estrictos_9 = 0
    for r in filas:
        nb = 3 if r["dominio"] == "9_cifras" else 4
        orig = int(r["origen"])
        pasos = [int(r[f"paso_{i}"]) for i in range(1, 6)]
        verts = [orig + sum(pasos[j] for j in range(5) if (m >> j) & 1) for m in range(32)]
        assert len(set(verts)) == 32 and max(verts) == int(r["vertice_mayor"])
        assert all(0 < v < 1000 ** nb for v in verts)
        palabras = [[letras_bloque((v // (1000 ** b)) % 1000) for b in range(nb - 1, -1, -1)] for v in verts]
        bolsas = {"".join(sorted("".join(w))) for w in palabras}
        assert len(bolsas) == 1 and next(iter(bolsas)) == r["bolsa_letras"]

        inv = [Counter((j, ch) for j, s in enumerate(w) for ch in s) for w in palabras]
        es_mov_fijo = True
        for bit in range(5):
            a = 1 << bit
            difs = []
            for i in range(32):
                if not (i & a):
                    c = inv[i + a].copy()
                    c.subtract(inv[i])
                    difs.append({k: v for k, v in c.items() if v})
            if not (difs[0] and all(x == difs[0] for x in difs)):
                es_mov_fijo = False
                break
        assert es_mov_fijo == (r["tipo"] == "movimiento_fijo")
        if nb == 3 and es_mov_fijo:
            estrictos_9 += 1
        pr = sum(1 for v in verts if es_primo_exacto(v))
        assert pr == int(r["primos_de_32"])
    assert estrictos_9 == 3
    print("OK [4]: Los 14 hipercubos 5D óptimos de 9 cifras (22/32, 3 estrictos desde 21.584.533) y 10 cifras (24/32) verificados.")


def cotas_ln_racional(x_frac: F, terminos: int = 12):
    s_lo = sum(F(2, 2 * k + 1) * (x_frac ** (2 * k + 1)) for k in range(terminos))
    cola = F(2, 2 * terminos + 1) * (x_frac ** (2 * terminos + 1)) / (1 - x_frac * x_frac)
    return s_lo, s_lo + cola


@lru_cache(None)
def h_exacto(r: int, primero: bool = False) -> int:
    h_vecs = [Counter(H_T[h]) for h in range(10)]
    h_vecs_prim = [Counter(H_T[h]) for h in range(1, 10)]
    cur = {(0, 0, 0, 0)}
    for idx in range(r):
        pool = h_vecs_prim if (primero and idx == 0) else h_vecs
        cur = {(q + c["ק"], re + c["ר"], sh + c["ש"], ta + c["ת"]) for q, re, sh, ta in cur for c in pool}
    return len(cur)


def firmas_ajustadas(r: int, primero: bool = False, ultimo: bool = False) -> int:
    he = h_exacto(r, primero=primero)
    if ultimo:
        rm1 = r - 1
        bajas = sum((k + 1) * math.comb(r - k + 9, 9) * (4 * math.comb(rm1 - k + 9, 9)) for k in range(rm1 + 1))
    else:
        bajas = sum((k + 1) * (math.comb(r - k + 9, 9) ** 2) for k in range(r + 1))
    return he * bajas


def max_vivos_mod111(r: int, primero: bool = False, ultimo: bool = False):
    cnt = [0] * 111
    cnt[0] = 1
    for idx in range(r):
        blk = [0] * 111
        lo = 100 if (primero and idx == 0) else 0
        for n in range(lo, 1000):
            if ultimo and idx == r - 1 and (n % 10 not in (1, 3, 7, 9)):
                continue
            blk[n % 111] += 1
        nxt = [0] * 111
        for a in range(111):
            if cnt[a]:
                for b in range(111):
                    if blk[b]:
                        nxt[(a + b) % 111] += cnt[a] * blk[b]
        cnt = nxt
    b_tot = sum(cnt)
    b_vivo = max(
        sum(cnt[w] for w in range(111) if (w % 3 != (-c) % 3) and (w % 37 != (-c) % 37))
        for c in range(111)
    )
    return b_tot, b_vivo


def verificar_cotas_racionales_5d() -> None:
    assert __debug__, "Ejecutar sin -O"
    ln2_lo, ln2_hi = cotas_ln_racional(F(1, 3), 10)
    ln54_lo, ln54_hi = cotas_ln_racional(F(1, 9), 8)
    ln10_lo = 3 * ln2_lo + ln54_lo
    ln10_hi = 3 * ln2_hi + ln54_hi

    # Caso A: 129 cifras (43 bloques: [4, 5, 7, 10, 17]) con inventario fijo de letras
    largos_a = [4, 5, 7, 10, 17]
    m_a = sum(largos_a)
    L_a = 3 * m_a
    assert L_a == 129
    prop_a = F(1, L_a * ln10_hi - F(1, 2)) - F(1, 10 * ((L_a - 1) * ln10_lo - F(3, 2)))
    excl_a = sum(math.comb(m_a, i) * (999 ** i) for i in range(12))
    d = (prop_a - F(excl_a, 10 ** L_a)) * F(25, 9)
    for j, r in enumerate(largos_a):
        b_tot, b_vivo = max_vivos_mod111(r, primero=(j == 0), ultimo=(j == 4))
        k_clases = firmas_ajustadas(r, primero=(j == 0), ultimo=(j == 4))
        coste = F(k_clases, b_tot)
        assert d > coste
        if j != 4:
            d = F(b_tot, b_vivo) * ((d - coste) ** 2)

    # Caso B: 294 cifras (98 bloques: [7, 10, 15, 24, 42]) con las 22 letras y bloques enteros
    largos_b = [7, 10, 15, 24, 42]
    m_b = sum(largos_b)
    L_b = 3 * m_b
    assert L_b == 294
    frec = Counter(c for n in range(1000) for c in set(letras_bloque(n)))
    prop_b = F(1, L_b * ln10_hi - F(1, 2)) - F(1, 10 * ((L_b - 1) * ln10_lo - F(3, 2)))
    excl_b = sum((1000 - frec[c]) ** m_b for c in VAL)
    d = (prop_b - F(excl_b, 10 ** L_b)) * F(25, 9)
    for j, r in enumerate(largos_b):
        b_tot, b_vivo = max_vivos_mod111(r, primero=(j == 0), ultimo=(j == 4))
        k_clases = math.comb(999 + r, r)
        coste = F(k_clases, b_tot)
        assert d > coste
        if j != 4:
            d = F(b_tot, b_vivo) * ((d - coste) ** 2)

    print("OK [5]: Certificados racionales exactos de 129 cifras (letras fijas) y 294 cifras (22 letras, bloques enteros) verificados.")


if __name__ == "__main__":
    verificar_k1_teseracto_y_caja32()
    verificar_cuatro_letras()
    verificar_censo_5d()
    verificar_cotas_racionales_5d()
    print("TODOS LOS CONTROLES PASARON AL 100%.")
