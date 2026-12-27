"""Verificador independiente por división entera exacta de investigacion/cuatro-letras.

Ejecutar desde la raíz del repositorio:
    python3 -B investigacion/cuatro-letras/verificar_cuatro_letras.py
"""
import csv
import math
from itertools import combinations_with_replacement
from pathlib import Path

HERE = Path(__file__).resolve().parent
VAL = dict(zip("אבגדהוזחטיכלמנסעפצקרשת", [*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400]))
INV_VAL = {v: ch for ch, v in VAL.items()}
LETTERS = sorted(VAL.values())
NON_TAV = [v for v in LETTERS if v < 400]


def es_primo_exacto(n: int) -> bool:
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    if n % 3 == 0:
        return n == 3
    lim = math.isqrt(n)
    d = 5
    paso = 2
    while d <= lim:
        if n % d == 0:
            return False
        d += paso
        paso = 6 - paso
    return True


def main() -> None:
    assert __debug__, "Ejecutar sin -O"

    # Mapas constructivos de 4 letras (priorizando sin ת extra cuando existe)
    map4_nt = {}
    for comb in combinations_with_replacement(NON_TAV, 4):
        s = sum(comb)
        if s not in map4_nt:
            map4_nt[s] = comb

    map4_all = dict(map4_nt)
    for comb in combinations_with_replacement(LETTERS, 4):
        s = sum(comb)
        if s not in map4_all:
            map4_all[s] = comb

    assert len(map4_all) == 976

    # Verificar CSV de constelaciones de cuartetos (16, 20 y 24 primos)
    csv_path = HERE / "constelaciones_cuartetos.csv"
    rows = list(csv.DictReader(csv_path.open("r", encoding="utf-8")))
    assert len(rows) == 10

    sums_cache = {}
    for r in rows:
        L = int(r["letras_finales"])
        k = int(r["k_tav"])
        bases = [int(x) for x in r["bases"].split()]
        esperados_primos = int(r["primos_totales"])
        assert esperados_primos == 4 * len(bases)

        if L not in sums_cache:
            cur = {0}
            for _ in range(L):
                cur = {s + v for s in cur for v in LETTERS}
            sums_cache[L] = cur

        primos = []
        todos_sin_tav = True
        for b in bases:
            for d in (1, 3, 7, 9):
                s = b + d
                assert s in sums_cache[L], f"Suma {s} inválida para L={L}"
                if L == 4 and s not in map4_nt:
                    todos_sin_tav = False
                n = 400 * k + s
                assert es_primo_exacto(n), f"Compuesto detectado: {n}"
                primos.append(n)

        assert len(set(primos)) == esperados_primos
        assert primos[0] == int(r["menor_primo"]) and primos[-1] == int(r["mayor_primo"])

        es_sim = all(bases[i] + bases[-1 - i] == bases[0] + bases[-1] for i in range(len(bases)))
        assert es_sim == (r["simetrica"] == "1")
        if L == 4:
            assert todos_sin_tav == (r["sin_tav_extra"] == "1")

        print(
            f"  OK {r['id']}: L={L}, k={k:,}, {esperados_primos} primos "
            f"({primos[0]:,} .. {primos[-1]:,})"
        )

    # Verificar récords de k=1 y k=2 en L=4
    p_k1 = [400 + s for s in sorted(map4_all) if math.gcd(s, 10) == 1 and es_primo_exacto(400 + s)]
    p_k1_nt = [400 + s for s in sorted(map4_nt) if math.gcd(s, 10) == 1 and es_primo_exacto(400 + s)]
    assert len(p_k1) == 139 and len(p_k1_nt) == 111

    # Caja 12 x 2 x 2 = 48 primos disjuntos con pasos (+30, +84) en k=1
    p_k1_set = set(p_k1)
    usados = set()
    inicios_caja = []
    for p in p_k1:
        rect = (p, p + 30, p + 84, p + 114)
        if all(x in p_k1_set and x not in usados for x in rect):
            usados.update(rect)
            inicios_caja.append(p)
    assert len(inicios_caja) == 12 and len(usados) == 48

    # 39 parejas simétricas = 78 primos alrededor de 1.260 en k=2
    p_k2 = {800 + s for s in map4_all if math.gcd(s, 10) == 1 and es_primo_exacto(800 + s)}
    parejas_1260 = [(p, 2520 - p) for p in sorted(p_k2) if p < 1260 and (2520 - p) in p_k2]
    assert len(parejas_1260) == 39

    print(
        "  OK L=4 en k=1 y k=2: 139 primos (111 sin ת extra), "
        "caja 12x2x2 = 48 primos (+30, +84), y 39 parejas espejo (78 primos en torno a 1.260)."
    )
    print("VERIFICACIÓN COMPLETA AL 100%.")


if __name__ == "__main__":
    main()
