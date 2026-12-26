"""Benchmark controlado en Python 3.9.6 (arm64) de búsqueda exacta de cuartetos 400k + {1,3,7,9}.

Compara con el mismo protocolo (6 calentamientos + 102 repeticiones alternadas, time.perf_counter_ns):
1. M1_Individual_Seq      : recorre todo k, prueba los 4 enteros secuencialmente hasta isqrt.
2. M2_Individual_Mod21    : filtro k mod 21 in {1,10,16} (pasos 9,6,6), prueba los 4 enteros secuencialmente.
3. M2b_Intercalado_Mod21  : filtro mod 21, prueba los 4 enteros intercalando primos (separa efecto orden vs álgebra del centro).
4. M3_Centro_Mod21        : método campeón del informe (C = 400k+5, C % p in {2,4,p-2,p-4}).
5. M4_Criba_Segmentada    : criba segmentada completa en espacio k hasta 142.489.
6. M5_Criba_Corta_GCD     : divisibilidad elemental pura (criba bytearray p <= 1009 + math.gcd por bloques primoriales hasta 142.489).
7. M6_Criba_Fermat_Exacto : criba bytearray p <= 541 + testigo exacto de Fermat base 2 + confirmación exacta por divisibilidad hasta isqrt(400k+9).
"""
import csv
import math
import statistics
import time
from math import isqrt, gcd

PRIME_LIMIT = 142489


def build_prime_table(limit=PRIME_LIMIT):
    sieve = bytearray(b"\x01") * (limit + 1)
    sieve[0:2] = b"\x00\x00"
    for i in range(2, isqrt(limit) + 1):
        if sieve[i]:
            sieve[i * i : limit + 1 : i] = b"\x00" * ((limit - i * i) // i + 1)
    return [i for i, v in enumerate(sieve) if v]


def is_prime_trial(n, primes_from_3):
    lim = isqrt(n)
    if n % 2 == 0:
        return n == 2
    for p in primes_from_3:
        if p > lim:
            return True
        if n % p == 0:
            return False
    return True


# 1. Individual sin mod 21
def search_m1_individual(k_start, primes_from_3):
    k = k_start
    while True:
        b = 400 * k
        # Nota: 400k+{1,3,7,9} nunca es par ni múltiplo de 5; probamos desde p=3
        if (
            is_prime_trial(b + 1, primes_from_3)
            and is_prime_trial(b + 3, primes_from_3)
            and is_prime_trial(b + 7, primes_from_3)
            and is_prime_trial(b + 9, primes_from_3)
        ):
            return k
        k += 1


# Helper para alinear k al ciclo mod 21 {1, 10, 16} con pasos 9, 6, 6
def align_mod21(k_start):
    r = k_start % 21
    if r <= 1:
        return k_start + (1 - r), 0  # próximo paso +9 (1 -> 10)
    elif r <= 10:
        return k_start + (10 - r), 1  # próximo paso +6 (10 -> 16)
    elif r <= 16:
        return k_start + (16 - r), 2  # próximo paso +6 (16 -> 22 == 1 mod 21)
    else:
        return k_start + (22 - r), 0


STEPS_21 = (9, 6, 6)


# 2. Individual con mod 21 (prueba desde p=11 porque mod 21 ya descartó 3 y 7, y 400k+r descarta 2 y 5)
def search_m2_individual_mod21(k_start, primes_from_11):
    k, s_idx = align_mod21(k_start)
    while True:
        b = 400 * k
        if (
            is_prime_trial(b + 1, primes_from_11)
            and is_prime_trial(b + 3, primes_from_11)
            and is_prime_trial(b + 7, primes_from_11)
            and is_prime_trial(b + 9, primes_from_11)
        ):
            return k
        k += STEPS_21[s_idx]
        s_idx = 0 if s_idx == 2 else s_idx + 1


# 2b. Individual intercalado con mod 21 (4 restos % p por primo, pero cortando apenas falla cualquiera de los 4)
def search_m2b_interleaved_mod21(k_start, primes_from_11):
    k, s_idx = align_mod21(k_start)
    while True:
        b = 400 * k
        n1, n2, n3, n4 = b + 1, b + 3, b + 7, b + 9
        lim = isqrt(n4)
        ok = True
        for p in primes_from_11:
            if p > lim:
                break
            if n1 % p == 0 or n2 % p == 0 or n3 % p == 0 or n4 % p == 0:
                ok = False
                break
        if ok:
            return k
        k += STEPS_21[s_idx]
        s_idx = 0 if s_idx == 2 else s_idx + 1


# 3. Centro con mod 21
def search_m3_centro_mod21(k_start, primes_from_11):
    k, s_idx = align_mod21(k_start)
    while True:
        c = 400 * k + 5
        lim = isqrt(c + 4)
        ok = True
        for p in primes_from_11:
            if p > lim:
                break
            r = c % p
            if r == 2 or r == 4 or r == p - 2 or r == p - 4:
                ok = False
                break
        if ok:
            return k
        k += STEPS_21[s_idx]
        s_idx = 0 if s_idx == 2 else s_idx + 1


# Preparación de tablas auxiliares para M4, M5 y M6
def prepare_extended_tables(limit=PRIME_LIMIT, small_sieve_cutoff=1009, fermat_sieve_cutoff=541):
    primes = build_prime_table(limit)
    primes_from_3 = [p for p in primes if p >= 3 and p != 5]
    primes_from_11 = [p for p in primes if p >= 11]

    # Residuos prohibidos en espacio k: 400k + r == 0 (mod p) <=> k == -r * 400^{-1} (mod p)
    forb_all = []
    for p in primes_from_11:
        inv400 = pow(400, -1, p)
        r1 = (-1 * inv400) % p
        r3 = (-3 * inv400) % p
        r7 = (-7 * inv400) % p
        r9 = (-9 * inv400) % p
        forb_all.append((p, r1, r3, r7, r9))

    forb_small_1009 = [t for t in forb_all if t[0] <= small_sieve_cutoff]
    forb_small_541 = [t for t in forb_all if t[0] <= fermat_sieve_cutoff]

    # Plantilla periódica módulo 21 (1 = vivo, 0 = muerto): solo índices r in {1, 10, 16} viven
    pat21 = bytearray(21)
    pat21[1] = 1
    pat21[10] = 1
    pat21[16] = 1

    # Bloques primoriales para GCD exacto sobre (C^2 - 4)(C^2 - 16)
    # Dividimos primes > 1009 en bloques crecientes (primero chicos para descartar rápido, luego más grandes)
    large_primes = [p for p in primes_from_11 if p > small_sieve_cutoff]
    gcd_chunks = []
    idx = 0
    chunk_sizes = [64, 128, 256, 512, 1024, 2048, 4096, 8192]
    cs_i = 0
    while idx < len(large_primes):
        sz = chunk_sizes[min(cs_i, len(chunk_sizes) - 1)]
        cs_i += 1
        prod = 1
        for p in large_primes[idx : idx + sz]:
            prod *= p
        max_p_in_chunk = large_primes[min(idx + sz, len(large_primes)) - 1]
        min_p_in_chunk = large_primes[idx]
        gcd_chunks.append((min_p_in_chunk, max_p_in_chunk, prod))
        idx += sz

    # Primorial completo desde p > 541 en bloques para confirmar el ganador en M6
    large_541 = [p for p in primes_from_11 if p > fermat_sieve_cutoff]
    confirm_chunks = []
    for i in range(0, len(large_541), 2048):
        sub = large_541[i : i + 2048]
        prod = 1
        for p in sub:
            prod *= p
        confirm_chunks.append((sub[0], sub[-1], prod))

    return {
        "primes": primes,
        "primes_from_3": primes_from_3,
        "primes_from_11": primes_from_11,
        "forb_all": forb_all,
        "forb_1009": forb_small_1009,
        "forb_541": forb_small_541,
        "pat21": pat21,
        "gcd_chunks": gcd_chunks,
        "confirm_chunks": confirm_chunks,
    }


def make_mod21_window(pat21, k0, width):
    shift = k0 % 21
    aligned = pat21[shift:] + pat21[:shift]
    reps = width // 21 + 1
    return bytearray((aligned * reps)[:width])


# 4. Criba segmentada completa en espacio k hasta sqrt(400(k0+W)+9)
def search_m4_full_segmented(k_start, tables, width=16384):
    pat21 = tables["pat21"]
    forb_all = tables["forb_all"]
    zeros = bytes(width)
    k0 = k_start
    while True:
        alive = make_mod21_window(pat21, k0, width)
        lim = isqrt(400 * (k0 + width) + 9)
        for p, r1, r3, r7, r9 in forb_all:
            if p > lim:
                break
            km = k0 % p
            s1 = r1 - km if r1 >= km else p - km + r1
            if s1 < width:
                cnt = (width - 1 - s1) // p + 1
                alive[s1:width:p] = zeros[:cnt]
            s3 = r3 - km if r3 >= km else p - km + r3
            if s3 < width:
                cnt = (width - 1 - s3) // p + 1
                alive[s3:width:p] = zeros[:cnt]
            s7 = r7 - km if r7 >= km else p - km + r7
            if s7 < width:
                cnt = (width - 1 - s7) // p + 1
                alive[s7:width:p] = zeros[:cnt]
            s9 = r9 - km if r9 >= km else p - km + r9
            if s9 < width:
                cnt = (width - 1 - s9) // p + 1
                alive[s9:width:p] = zeros[:cnt]
        pos = alive.find(1)
        if pos != -1:
            # Si k0 < 360 habría que cuidar auto-división; aquí k0 >= 360 siempre (o verificamos exacto)
            return k0 + pos
        k0 += width


# 5. Divisibilidad elemental pura: Criba corta (p <= 1009) + Batched GCD primorial exacto
def search_m5_short_sieve_gcd(k_start, tables, width=8192):
    pat21 = tables["pat21"]
    forb_small = tables["forb_1009"]
    gcd_chunks = tables["gcd_chunks"]
    primes_from_11 = tables["primes_from_11"]
    zeros = bytes(width)
    k0 = k_start

    while True:
        alive = make_mod21_window(pat21, k0, width)
        for p, r1, r3, r7, r9 in forb_small:
            km = k0 % p
            for r in (r1, r3, r7, r9):
                s = r - km if r >= km else p - km + r
                if s < width:
                    cnt = (width - 1 - s) // p + 1
                    alive[s:width:p] = zeros[:cnt]

        idx = alive.find(1)
        while idx != -1:
            k = k0 + idx
            c = 400 * k + 5
            lim = isqrt(c + 4)
            c2 = c * c
            fc = (c2 - 4) * (c2 - 16)
            ok = True
            for min_p, max_p, prod in gcd_chunks:
                if min_p > lim:
                    break
                if gcd(fc, prod) != 1:
                    # Si max_p <= lim, seguro hay un divisor <= lim.
                    # Si el bloque cruza lim, confirmamos con división puntual <= lim para exactitud total!
                    if max_p <= lim:
                        ok = False
                        break
                    else:
                        g = gcd(fc, prod)
                        # Verificar si algún factor primo de g es <= lim
                        for p in primes_from_11:
                            if p < min_p:
                                continue
                            if p > lim:
                                break
                            if g % p == 0:
                                ok = False
                                break
                        if not ok:
                            break
            if ok:
                return k
            idx = alive.find(1, idx + 1)
        k0 += width


# 6. Criba corta (p <= 541) + Testigo exacto de Fermat base 2 + Confirmación exacta por divisibilidad hasta isqrt(400k+9)
def search_m6_short_sieve_fermat_exact(k_start, tables, width=8192):
    pat21 = tables["pat21"]
    forb_small = tables["forb_541"]
    confirm_chunks = tables["confirm_chunks"]
    primes_from_11 = tables["primes_from_11"]
    zeros = bytes(width)
    k0 = k_start

    while True:
        alive = make_mod21_window(pat21, k0, width)
        for p, r1, r3, r7, r9 in forb_small:
            km = k0 % p
            for r in (r1, r3, r7, r9):
                s = r - km if r >= km else p - km + r
                if s < width:
                    cnt = (width - 1 - s) // p + 1
                    alive[s:width:p] = zeros[:cnt]

        idx = alive.find(1)
        while idx != -1:
            k = k0 + idx
            b = 400 * k
            # Filtro compuesto exacto por Pequeño Teorema de Fermat: si 2^(n-1) mod n != 1, n es 100% compuesto.
            if (
                pow(2, b, b + 1) == 1
                and pow(2, b + 2, b + 3) == 1
                and pow(2, b + 6, b + 7) == 1
                and pow(2, b + 8, b + 9) == 1
            ):
                # Confirmación 100% exacta por divisibilidad hasta isqrt(b + 9)
                c = b + 5
                lim = isqrt(b + 9)
                c2 = c * c
                fc = (c2 - 4) * (c2 - 16)
                ok = True
                for min_p, max_p, prod in confirm_chunks:
                    if min_p > lim:
                        break
                    if gcd(fc, prod) != 1:
                        if max_p <= lim:
                            ok = False
                            break
                        g = gcd(fc, prod)
                        for p in primes_from_11:
                            if p < min_p:
                                continue
                            if p > lim:
                                break
                            if g % p == 0:
                                ok = False
                                break
                        if not ok:
                            break
                if ok:
                    return k
            idx = alive.find(1, idx + 1)
        k0 += width


def check_8031_carryover_hypothesis(tables):
    # Verificar si en el ensayo 8.031 (50047097 .. 50048497) el filtro fijo <= 9973 SÍ eligió el primero!
    primes_9973 = [p for p in tables["primes_from_11"] if p <= 9973]
    surv_8031 = []
    for k in range(50047097, 50048498):
        if k % 21 in (1, 10, 16):
            c = 400 * k + 5
            if all((c % p) not in (2, 4, p - 2, p - 4) for p in primes_9973):
                surv_8031.append(k)
    print(f"Control hipótesis de arrastre en 8.031 (50047097..50048497): sobrevivientes a <=9973 = {surv_8031}")


def main():
    # 0. Medir costo de preparar tablas por separado
    t0 = time.perf_counter_ns()
    base_primes = build_prime_table(PRIME_LIMIT)
    t_base_ms = (time.perf_counter_ns() - t0) / 1e6

    t0 = time.perf_counter_ns()
    tables = prepare_extended_tables(PRIME_LIMIT)
    t_ext_ms = (time.perf_counter_ns() - t0) / 1e6
    print(f"Costo preparar tabla simple (hasta {PRIME_LIMIT}): {t_base_ms:.2f} ms")
    print(f"Costo preparar tablas extendidas (inversos mod p + 8 bloques primoriales): {t_ext_ms:.2f} ms")

    check_8031_carryover_hypothesis(tables)

    k_start_8032 = 50048498
    methods = [
        ("M1_Individual_Seq", lambda k0: search_m1_individual(k0, tables["primes_from_3"])),
        ("M2_Individual_Mod21", lambda k0: search_m2_individual_mod21(k0, tables["primes_from_11"])),
        ("M2b_Intercalado_Mod21", lambda k0: search_m2b_interleaved_mod21(k0, tables["primes_from_11"])),
        ("M3_Centro_Mod21", lambda k0: search_m3_centro_mod21(k0, tables["primes_from_11"])),
        ("M4_Criba_Segmentada", lambda k0: search_m4_full_segmented(k0, tables)),
        ("M5_Criba_Corta_GCD", lambda k0: search_m5_short_sieve_gcd(k0, tables)),
        ("M6_Criba_Fermat_Exacto", lambda k0: search_m6_short_sieve_fermat_exact(k0, tables)),
    ]

    # Verificar que los 7 métodos devuelven exactamente k = 50.057.605
    for name, fn in methods:
        res = fn(k_start_8032)
        assert res == 50057605, f"{name} devolvió {res}"

    # Protocolo de 6 rondas de calentamiento + 102 rondas rotando el orden
    for _ in range(6):
        for _, fn in methods:
            fn(k_start_8032)

    timings = {name: [] for name, _ in methods}
    n_methods = len(methods)
    for r in range(102):
        shift = r % n_methods
        order = methods[shift:] + methods[:shift]
        for name, fn in order:
            t_s = time.perf_counter_ns()
            res = fn(k_start_8032)
            dt_ms = (time.perf_counter_ns() - t_s) / 1e6
            assert res == 50057605
            timings[name].append(dt_ms)

    print("\n=== BENCHMARK EN TRAMO 8.032 (102 repeticiones, tabla lista, Python 3.9.6 arm64) ===")
    m3_med = statistics.median(timings["M3_Centro_Mod21"])
    for name, _ in methods:
        arr = sorted(timings[name])
        med = statistics.median(arr)
        q25 = arr[25]
        q75 = arr[76]
        speedup = m3_med / med
        red_pct = (1.0 - med / m3_med) * 100.0
        print(f"{name:24s} | mediana = {med:7.3f} ms | IQR = [{q25:6.3f}, {q75:6.3f}] ms | vs Centro: {speedup:5.2f}x ({red_pct:+6.2f}%)")

    # Control en los 100 intervalos anteriores (7.932 al 8.031) desde catalogo_verificado.csv
    ks = {}
    with open("/Users/moshe/Documents/whyNot/investigacion/cuartetos/catalogo_verificado.csv") as f:
        for row in csv.DictReader(f):
            ks[int(row["indice"])] = int(row["k"])

    fast_methods = [
        ("M2_Individual_Mod21", lambda k0: search_m2_individual_mod21(k0, tables["primes_from_11"])),
        ("M3_Centro_Mod21", lambda k0: search_m3_centro_mod21(k0, tables["primes_from_11"])),
        ("M4_Criba_Segmentada", lambda k0: search_m4_full_segmented(k0, tables)),
        ("M5_Criba_Corta_GCD", lambda k0: search_m5_short_sieve_gcd(k0, tables)),
        ("M6_Criba_Fermat_Exacto", lambda k0: search_m6_short_sieve_fermat_exact(k0, tables)),
    ]

    per_interval_medians = {name: [] for name, _ in fast_methods}
    wins_vs_centro = {name: 0 for name, _ in fast_methods}

    for idx_q in range(7932, 8032):
        k0 = ks[idx_q - 1] + 1
        k_expected = ks[idx_q]
        local_t = {name: [] for name, _ in fast_methods}
        for rep in range(3):
            shift = (idx_q + rep) % len(fast_methods)
            order = fast_methods[shift:] + fast_methods[:shift]
            for name, fn in order:
                t_s = time.perf_counter_ns()
                ans = fn(k0)
                dt_ms = (time.perf_counter_ns() - t_s) / 1e6
                assert ans == k_expected, f"Fallo en {idx_q}: {name} dio {ans} != {k_expected}"
                local_t[name].append(dt_ms)
        m_centro = statistics.median(local_t["M3_Centro_Mod21"])
        for name, _ in fast_methods:
            m_val = statistics.median(local_t[name])
            per_interval_medians[name].append(m_val)
            if m_val < m_centro:
                wins_vs_centro[name] += 1

    print("\n=== CONTROL EN LOS 100 INTERVALOS 7.932..8.031 (3 corridas por tramo, tabla lista) ===")
    c_list = per_interval_medians["M3_Centro_Mod21"]
    for name, _ in fast_methods:
        arr = per_interval_medians[name]
        tot_ms = sum(arr)
        med_of_meds = statistics.median(arr)
        ratios = [1.0 - (a / c) for a, c in zip(arr, c_list)]
        med_red = statistics.median(ratios) * 100.0
        print(f"{name:24s} | suma 100 tramos = {tot_ms:7.2f} ms | med/tramo = {med_of_meds:6.3f} ms | red. mediana vs Centro = {med_red:+6.2f}% | gana {wins_vs_centro[name]}/100")


if __name__ == "__main__":
    main()
