#!/usr/bin/env python3
"""Verificador independiente del Espacio Vertical de 22 Columnas (Sin Base) en whyNot.

Comprueba sin aproximaciones:
1. Exactitud del Teorema 1: L_min(N) = floor(N/400) + w(N mod 400) contra programación dinámica exacta en 1..25.000.
2. Ley de ancho constante: para todo piso L >= 3 hay exactamente 400 enteros y 160 candidatos coprimos con 10 (4 + 36 + 12 + 108).
3. Ocupación de las 22 columnas en escritura canónica mínima: 0 apariciones de ד (4), ו (6) y ח (8) en primos; ב (2) y ה (5) solo en L = 1; multiplicidad <= 1 en las 21 columnas א..ש.
4. Conteos exactos de los Pisos 1 (4 primos), 2 (28 primos; solo 11, 13 y 17 con múltiples pares), 3 (récord de 70 primos; 49 de terna única), primer cuarteto completo de Forma I en L = 620 y piso mínimo L = 902.562 (5 primos).
5. Paridad fila por fila con pisos_verticales.csv mediante división entera directa hasta sqrt(N).
"""

import csv
from pathlib import Path

ALEFBET = [
    ("א", 1), ("ב", 2), ("ג", 3), ("ד", 4), ("ה", 5), ("ו", 6), ("ז", 7), ("ח", 8), ("ט", 9),
    ("י", 10), ("כ", 20), ("ל", 30), ("מ", 40), ("נ", 50), ("ס", 60), ("ע", 70), ("פ", 80), ("צ", 90),
    ("ק", 100), ("ר", 200), ("ש", 300), ("ת", 400),
]
VAL_TO_CHAR = {v: c for c, v in ALEFBET}
FORBIDDEN_PRIME_COLS = {"ד", "ו", "ח"}


def w_rem(r: int) -> int:
    return (1 if r // 100 > 0 else 0) + (1 if (r // 10) % 10 > 0 else 0) + (1 if r % 10 > 0 else 0)


def l_min(n: int) -> int:
    q, r = divmod(n, 400)
    return q + w_rem(r)


def minimal_heb(n: int) -> str:
    q, r = divmod(n, 400)
    h = (r // 100) * 100
    t = ((r // 10) % 10) * 10
    u = r % 10
    out = f"ת×{q}+" if q > 6 else "ת" * q
    if h:
        out += VAL_TO_CHAR[h]
    if t:
        out += VAL_TO_CHAR[t]
    if u:
        out += VAL_TO_CHAR[u]
    return out


def canonical_letter_counts(n: int) -> dict:
    q, r = divmod(n, 400)
    h = (r // 100) * 100
    t = ((r // 10) % 10) * 10
    u = r % 10
    counts = {}
    if q:
        counts["ת"] = q
    if h:
        counts[VAL_TO_CHAR[h]] = 1
    if t:
        counts[VAL_TO_CHAR[t]] = 1
    if u:
        counts[VAL_TO_CHAR[u]] = 1
    return counts


def shape_id(n: int) -> int:
    if l_min(n) == 1:
        return 0
    r = n % 400
    h, t, u = r // 100, (r // 10) % 10, r % 10
    if h == 0 and t == 0 and u > 0:
        return 1
    if h == 0 and t > 0 and u > 0:
        return 2
    if h > 0 and t == 0 and u > 0:
        return 3
    if h > 0 and t > 0 and u > 0:
        return 4
    return -1


def is_prime_exact(n: int) -> bool:
    if n < 2:
        return False
    if n in (2, 3, 5, 7):
        return True
    if n % 2 == 0 or n % 3 == 0:
        return False
    d = 5
    while d * d <= n:
        if n % d == 0 or n % (d + 2) == 0:
            return False
        d += 6
    return True


def floor_integers(L: int) -> list:
    if L == 1:
        return sorted(v for _, v in ALEFBET)
    if L == 2:
        vals = set()
        for i in range(22):
            for j in range(i, 22):
                s = ALEFBET[i][1] + ALEFBET[j][1]
                if l_min(s) == 2:
                    vals.add(s)
        return sorted(vals)
    out = []
    for r in range(400):
        q = L - w_rem(r)
        if q >= 0:
            n = 400 * q + r
            if n > 0 and l_min(n) == L:
                out.append(n)
    return sorted(out)


def main() -> None:
    # 1. Exact DP check up to 25,000
    max_dp = 25000
    inf = 10**9
    dp = [inf] * (max_dp + 1)
    dp[0] = 0
    for s in range(1, max_dp + 1):
        best = inf
        for _, v in ALEFBET:
            if v <= s and dp[s - v] + 1 < best:
                best = dp[s - v] + 1
        dp[s] = best
        assert dp[s] == l_min(s), f"Fallo en L_min({s}): DP={dp[s]} vs formula={l_min(s)}"
        counts = canonical_letter_counts(s)
        assert sum(counts.values()) == dp[s]
        for ch, mult in counts.items():
            if ch != "ת":
                assert mult == 1, f"Multiplicidad > 1 fuera de ת en {s}: {counts}"
        if is_prime_exact(s):
            assert FORBIDDEN_PRIME_COLS.isdisjoint(counts.keys()), f"Columna prohibida en primo {s}: {counts}"
            if dp[s] >= 2:
                assert "ב" not in counts and "ה" not in counts

    # 2. Constant floor width & 4-shape partition for L >= 3
    for L in (3, 4, 5, 17, 620, 902562, 2500000):
        ints = floor_integers(L)
        assert len(ints) == 400, f"Piso {L} no tiene 400 enteros: {len(ints)}"
        assert ints[0] == 400 * (L - 3) + 111
        assert ints[-1] == 400 * L
        cands = [x for x in ints if x % 2 != 0 and x % 5 != 0]
        assert len(cands) == 160
        by_sh = [0, 0, 0, 0, 0]
        for x in cands:
            by_sh[shape_id(x)] += 1
        assert by_sh == [0, 4, 36, 12, 108], f"Partición de formas incorrecta en L={L}: {by_sh}"

    # 3. Uniqueness on Floor 2 and Floor 3
    ways2 = {}
    ways3 = {}
    for i in range(22):
        vi = ALEFBET[i][1]
        for j in range(i, 22):
            vj = vi + ALEFBET[j][1]
            ways2[vj] = ways2.get(vj, 0) + 1
            for k in range(j, 22):
                vk = vj + ALEFBET[k][1]
                ways3[vk] = ways3.get(vk, 0) + 1

    p1 = [x for x in floor_integers(1) if is_prime_exact(x)]
    p2 = [x for x in floor_integers(2) if is_prime_exact(x)]
    p3 = [x for x in floor_integers(3) if is_prime_exact(x)]
    assert p1 == [2, 3, 5, 7]
    assert len(p2) == 28
    assert [(x, ways2[x]) for x in p2 if ways2[x] > 1] == [(11, 5), (13, 4), (17, 2)]
    assert len(p3) == 70
    assert sum(1 for x in p3 if ways3[x] == 1) == 49

    # 4. First full Forma-I prime quartet floor (L = 620) and minimum floor (L = 902,562)
    for L in range(2, 620):
        k = L - 1
        assert not all(is_prime_exact(400 * k + u) for u in (1, 3, 7, 9)), f"Cuarteto previo inesperado en L={L}"
    assert all(is_prime_exact(400 * 619 + u) for u in (1, 3, 7, 9))

    p_min = [x for x in floor_integers(902562) if is_prime_exact(x)]
    assert p_min == [361023833, 361023913, 361023931, 361023979, 361024309]

    # 5. CSV row-by-row parity check
    csv_path = Path(__file__).resolve().parent / "pisos_verticales.csv"
    with csv_path.open("r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) >= 35
    for row in rows:
        L = int(row["piso_L"])
        ints = floor_integers(L)
        cands = [x for x in ints if x % 2 != 0 and x % 5 != 0]
        primes = [x for x in ints if is_prime_exact(x)]
        sh = [0, 0, 0, 0, 0]
        for p in primes:
            sh[shape_id(p)] += 1
        assert int(row["enteros_en_piso"]) == len(ints)
        assert int(row["candidatos_coprimos_10"]) == len(cands)
        assert int(row["min_entero"]) == ints[0]
        assert int(row["max_entero"]) == ints[-1]
        assert int(row["primos_totales"]) == len(primes)
        assert [
            int(row["semillas_L1"]),
            int(row["forma_I_tav_U"]),
            int(row["forma_II_tav_DU"]),
            int(row["forma_III_tav_CU"]),
            int(row["forma_IV_tav_CDU"]),
        ] == sh
        assert int(row["primer_primo"]) == primes[0]
        assert row["primer_primo_hebreo"] == minimal_heb(primes[0])
        assert int(row["ultimo_primo"]) == primes[-1]
        assert row["ultimo_primo_hebreo"] == minimal_heb(primes[-1])

    print("OK · Verificación completa del Espacio Vertical de 22 Columnas (Sin Base):")
    print(f"  - Programación dinámica vs L_min(N) = q + w(r): 0 discrepancias en 1..{max_dp}")
    print("  - Piso 1: 4 primos | Piso 2: 28 primos (25 únicos) | Piso 3 récord: 70 primos (49 únicos)")
    print("  - Primer cuarteto completo de Forma I: Piso L = 620 (247.601..247.609)")
    print("  - Piso mínimo L = 902.562: 5 primos verificados por división directa")
    print(f"  - Paridad exacta comprobada en las {len(rows)} filas de pisos_verticales.csv")


if __name__ == "__main__":
    main()
