"""Análisis teórico (Mertens-Buchstab), casos límite del centro y prueba ciega de señal de letras
sobre 200 cuartetos nuevos no vistos (#8.033 a #8.232, k > 50.057.605).
"""
import csv
import math
import time
from collections import Counter
from math import isqrt

U = ("", *"אבגדהוזחט")
T = ("", *"יכלמנסעפצ")
H = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")


def block_heb(x):
    h, low = divmod(x, 100)
    t, u = divmod(low, 10)
    return H[h] + {15: "טו", 16: "טז"}.get(low, T[t] + U[u])


def whyNot_letters(n):
    # Bloques posicionales de 3 cifras
    parts = []
    x = n
    while x > 0:
        parts.append(block_heb(x % 1000))
        x //= 1000
    return "".join(parts)


def build_primes(limit=160000):
    s = bytearray(b"\x01") * (limit + 1)
    s[0:2] = b"\x00\x00"
    for i in range(2, isqrt(limit) + 1):
        if s[i]:
            s[i * i : limit + 1 : i] = b"\x00" * ((limit - i * i) // i + 1)
    return [i for i, v in enumerate(s) if v]


def buchstab_quartet_hit_prob(alpha, N):
    """Probabilidad asintótica exacta (Mertens/Buchstab) de que una cuádrupla candidata
    que sobrevivió todos los primos p <= alpha * sqrt(N) sea un cuarteto primo real.
    Para alpha * sqrt(N) > N^(1/3), un sobreviviente compuesto solo puede ser semiprimo q1*q2
    con alpha*sqrt(N) < q1 <= sqrt(N).
    """
    lnN = math.log(N)
    eps = math.log(1.0 / alpha) / lnN
    semiprime_ratio = math.log((0.5 + eps) / (0.5 - eps))
    return (1.0 / (1.0 + semiprime_ratio)) ** 4


def check_edge_cases(primes):
    print("=== 1. CASOS LÍMITE DE LA REGLA DEL CENTRO (C = 400k + 5) ===")
    primes_260k = build_primes(260000)
    primes_11 = [p for p in primes_260k if p >= 11]
    # El primer cuarteto 400k+{1,3,7,9} de toda la recta es k = 619 -> (247601, 247603, 247607, 247609)
    k1 = 619
    c1 = 400 * k1 + 5
    lim1 = isqrt(c1 + 4)
    assert all((c1 % p) not in (2, 4, p - 2, p - 4) for p in primes_11 if p <= lim1)
    # Pero si se usa una tabla fija con límite >= 247.601 sin cortar en isqrt(C+4), p = 247.601 da C % p = 4!
    culprit = next(p for p in primes_11 if (c1 % p) in (2, 4, p - 2, p - 4))
    print(f"Primer cuarteto real: k = {k1} -> {400*k1+1}..{400*k1+9} (isqrt = {lim1}).")
    print(f"  Sin corte p <= isqrt(C+4), falla falsamente en p = {culprit} porque C % {culprit} = {c1 % culprit} (autodivisibilidad).")
    # Además, para p < 11: en p = 2, p-4 = -2 (< 0) y 4 >= p; en p = 3, 4 >= p y p-4 = -1 (< 0); en p = 5, C = 400k+5 da C % 5 = 0 siempre.
    print("  Para p in {2, 3}: los residuos {2, 4, p-2, p-4} salen del rango [0, p-1] (4 >= p y p-4 < 0) si no se reducen mod p.")
    print("  Para k = 0: (1, 3, 7, 9) contiene la unidad 1 (ningún primo la divide; solo p=3 descarta la fila gracias al 9).")


def verify_buchstab_theory():
    print("\n=== 2. LEY ANALÍTICA DE ACIERTO PARCIAL (MERTENS / BUCHSTAB) VS DATOS HISTÓRICOS ===")
    # Mediana del tramo histórico #735..#8.030 (k entre 2.5M y 50M -> k_med ~ 26.25M -> N ~ 1.05e10)
    N_med = 400.0 * 26250000.0
    for alpha, emp in [
        (0.50, None),
        (0.75, 82.17),
        (0.875, None),
        (0.9375, None),
        (0.96875, None),
        (0.984375, 98.85),
    ]:
        th = buchstab_quartet_hit_prob(alpha, N_med) * 100.0
        # P(acierto entre los 2 primeros) ~ p + (1 - p)*p = 1 - (1 - p)^2
        th_top2 = (1.0 - (1.0 - th / 100.0) ** 2) * 100.0
        emp_str = f"observado en 7.296 tramos = {emp:.2f}%" if emp is not None else ""
        print(f"Umbral {alpha*100:8.4f}% | Teoría 1.º = {th:6.2f}% (Top-2 = {th_top2:6.2f}%) | {emp_str}")


def run_blind_letter_signal_test(primes):
    print("\n=== 3. PRUEBA CIEGA PREFIJADA DE SEÑAL DE LETRAS EN 200 TRAMOS NUEVOS (#8.033 a #8.232) ===")
    ks = {}
    with open("/Users/moshe/Documents/whyNot/investigacion/cuartetos/catalogo_verificado.csv") as f:
        for row in csv.DictReader(f):
            ks[int(row["indice"])] = int(row["k"])

    primes_11 = [p for p in primes if p >= 11]

    for budget_B, window_M in [(97, 15), (9973, 4)]:
        p_filter = [p for p in primes_11 if p <= budget_B]
        p_rest_start_idx = len(p_filter)

        hits_first = 0
        hits_min_letters = 0
        hits_max_rep = 0

        # También medir costo exacto de divisiones primos > B hasta confirmar el MENOR k real!
        divs_chronological = 0
        divs_letter_priority = 0

        for idx_q in range(8033, 8233):
            k_start = ks[idx_q - 1] + 1
            k_true = ks[idx_q]

            # Recolectar los candidatos que pasan el filtro modular <= budget_B hasta cubrir al menos window_M candidatos (y llegar a k_true para medir confirmación)
            # Para la propuesta a ciegas, el método SOLO mira los primeros window_M sobrevivientes de <= budget_B (sin saber dónde está k_true!)
            survivors_window = []
            k = k_start
            while len(survivors_window) < window_M:
                if k % 21 in (1, 10, 16):
                    c = 400 * k + 5
                    if all((c % p) not in (2, 4, p - 2, p - 4) for p in p_filter):
                        survivors_window.append(k)
                k += 1

            # Propuesta 1: Control modular puro (primer candidato admisible)
            prop_first = survivors_window[0]

            # Propuesta 2: Menor longitud de escritura en bloques clásicos whyNot de 400k+1
            prop_min_len = min(survivors_window, key=lambda cand: (len(whyNot_letters(400 * cand + 1)), cand))

            # Propuesta 3: Mayor concentración/repetición de letras (sum cnt^2) en bloques whyNot de 400k+1
            def rep_score(cand):
                cnts = Counter(whyNot_letters(400 * cand + 1)).values()
                return (-sum(v * v for v in cnts), cand)

            prop_max_rep = min(survivors_window, key=rep_score)

            if prop_first == k_true:
                hits_first += 1
            if prop_min_len == k_true:
                hits_min_letters += 1
            if prop_max_rep == k_true:
                hits_max_rep += 1

            # Contar divisiones exactas para CONFIRMAR minimalidad:
            # Si pruebas prop_min_len primero y resulta primo, IGUAL debes descartar todos los sobrevivientes < k_true!
            # Si prop_min_len > k_true, gastaste divisiones extra en prop_min_len antes o después de hallar k_true!
            def cost_verify_above_B(cand):
                c = 400 * cand + 5
                lim = isqrt(c + 4)
                ops = 0
                for p in primes_11[p_rest_start_idx:]:
                    if p > lim:
                        break
                    ops += 1
                    r = c % p
                    if r in (2, 4, p - 2, p - 4):
                        break
                return ops

            # Recolectar todos los sobrevivientes reales en [k_start, k_true]
            all_surv_up_to_true = []
            kk = k_start
            while kk <= k_true:
                if kk % 21 in (1, 10, 16):
                    c = 400 * kk + 5
                    if all((c % p) not in (2, 4, p - 2, p - 4) for p in p_filter):
                        all_surv_up_to_true.append(kk)
                kk += 1

            base_mandatory_cost = sum(cost_verify_above_B(x) for x in all_surv_up_to_true)
            divs_chronological += base_mandatory_cost
            extra_cost = cost_verify_above_B(prop_min_len) if prop_min_len > k_true else 0
            divs_letter_priority += base_mandatory_cost + extra_cost

        print(f"\nPresupuesto modular fijo <= {budget_B} (ventana ciega M={window_M}, 200 cuartetos #8.033..#8.232):")
        print(f"  Acierto 1.º intento — Control (Primer candidato)       : {hits_first}/200 ({hits_first/2:.1f}%)")
        print(f"  Acierto 1.º intento — Letras (Mínima escritura whyNot) : {hits_min_letters}/200 ({hits_min_letters/2:.1f}%)")
        print(f"  Acierto 1.º intento — Letras (Máxima repetición letras): {hits_max_rep}/200 ({hits_max_rep/2:.1f}%)")
        print(f"  Divisiones > {budget_B} hasta confirmar el MENOR cuarteto:")
        print(f"    Orden cronológico estricto : {divs_chronological:,} divisiones")
        print(f"    Probando propuesta letras  : {divs_letter_priority:,} divisiones (+{(divs_letter_priority - divs_chronological):,} extra)")


if __name__ == "__main__":
    primes = build_primes(160000)
    check_edge_cases(primes)
    verify_buchstab_theory()
    run_blind_letter_signal_test(primes)
