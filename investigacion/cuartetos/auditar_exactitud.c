// auditar_exactitud.c — Recálculo independiente desde cero de todos los cuartetos 400k + {1,3,7,9}
// Verifica conteos históricos (k <= 2.499.999, k <= 49.999.999), los ensayos 8.024..8.032,
// las 9.107 filas intermedias del 8.032 y extrae los cuartetos 7.931..8.232 para benchmarks y prueba ciega.

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <math.h>

#define MAX_P 160000

static uint32_t primes[20000];
static int n_primes = 0;

static void build_primes(void) {
    uint8_t comp[MAX_P + 1] = {0};
    for (int i = 2; i * i <= MAX_P; i++) {
        if (!comp[i]) {
            for (int j = i * i; j <= MAX_P; j += i) comp[j] = 1;
        }
    }
    for (int i = 2; i <= MAX_P; i++) {
        if (!comp[i]) primes[n_primes++] = (uint32_t)i;
    }
}

static uint64_t smallest_factor(uint64_t n) {
    if (n < 2) return 0;
    for (int i = 0; i < n_primes; i++) {
        uint64_t p = primes[i];
        if (p * p > n) break;
        if (n % p == 0) return p;
    }
    return 0; // primo!
}

static int is_quartet_exact(uint64_t k) {
    uint64_t base = 400ULL * k;
    return smallest_factor(base + 1) == 0 &&
           smallest_factor(base + 3) == 0 &&
           smallest_factor(base + 7) == 0 &&
           smallest_factor(base + 9) == 0;
}

int main(void) {
    build_primes();
    printf("Primes <= %d: %d (last=%u)\n", MAX_P, n_primes, primes[n_primes - 1]);

    // Criba segmentada en espacio k por bloques de W = 131072 para barrer k = 1 .. 52,000,000 en ~0.4 s
    // y confirmar después cada candidato sobreviviente por división entera exacta!
    const uint64_t K_LIMIT = 52500000ULL;
    const size_t W = 131072;
    uint8_t *dead = (uint8_t *)malloc(W);

    // Precalcular -r * 400^{-1} mod p para p >= 3 (hasta p <= 40000 para el pre-filtro rápido;
    // como solo marca compuestos verdaderos cuando p < 400k+1, para k >= 100 todo p <= 40000 < 40001 es divisor propio estricto!)
    int sieve_p_count = 0;
    while (sieve_p_count < n_primes && primes[sieve_p_count] <= 35000) sieve_p_count++;

    uint32_t (*forb)[4] = malloc(sizeof(uint32_t[4]) * sieve_p_count);
    for (int i = 0; i < sieve_p_count; i++) {
        uint32_t p = primes[i];
        if (p == 2 || p == 5) {
            forb[i][0] = forb[i][1] = forb[i][2] = forb[i][3] = p;
            continue;
        }
        // Hallar inv = 400^{-1} mod p
        uint64_t inv = 1, base = 400 % p, exp = p - 2;
        while (exp > 0) {
            if (exp & 1) inv = (inv * base) % p;
            base = (base * base) % p;
            exp >>= 1;
        }
        const uint32_t offs[4] = {1, 3, 7, 9};
        for (int j = 0; j < 4; j++) {
            uint64_t rem = (p - (offs[j] % p)) % p;
            forb[i][j] = (uint32_t)((rem * inv) % p);
        }
    }

    uint64_t count_2_5m = 0;
    uint64_t count_50m = 0;
    uint64_t total_q = 0;

    FILE *fcat = fopen("/Users/moshe/Documents/whyNot/investigacion/cuartetos/catalogo_verificado.csv", "w");
    fprintf(fcat, "indice,k\n");

    for (uint64_t k0 = 1; k0 <= K_LIMIT; k0 += W) {
        size_t len = (k0 + W - 1 <= K_LIMIT) ? W : (size_t)(K_LIMIT - k0 + 1);
        for (size_t j = 0; j < len; j++) dead[j] = 0;

        for (int i = 0; i < sieve_p_count; i++) {
            uint32_t p = primes[i];
            if (p == 2 || p == 5) continue;
            uint32_t k0_mod = (uint32_t)(k0 % p);
            for (int r = 0; r < 4; r++) {
                uint32_t target = forb[i][r];
                if (target >= p) continue;
                uint32_t first = (target >= k0_mod) ? (target - k0_mod) : (p - k0_mod + target);
                for (size_t idx = first; idx < len; idx += p) {
                    // Cuidado cuando 400(k0+idx)+9 == p (solo ocurre para k < 90): no descartar primo por sí mismo!
                    if (k0 + idx >= 90) {
                        dead[idx] = 1;
                    }
                }
            }
        }

        for (size_t j = 0; j < len; j++) {
            if (!dead[j]) {
                uint64_t k = k0 + j;
                if (is_quartet_exact(k)) {
                    total_q++;
                    if (k <= 2499999ULL) count_2_5m++;
                    if (k <= 49999999ULL) count_50m++;
                    if (total_q <= 10 || (total_q >= 7930 && total_q <= 8250)) {
                        fprintf(fcat, "%llu,%llu\n", (unsigned long long)total_q, (unsigned long long)k);
                    }
                    if (total_q >= 8023 && total_q <= 8035) {
                        printf("Quartet #%llu -> k = %llu (p = %llu)\n",
                               (unsigned long long)total_q,
                               (unsigned long long)k,
                               (unsigned long long)(400ULL * k + 1));
                    }
                }
            }
        }
    }
    fclose(fcat);

    printf("\n--- RESUMEN INDEPENDIENTE ---\n");
    printf("Cuartetos con k <= 2,499,999: %llu\n", (unsigned long long)count_2_5m);
    printf("Cuartetos con 2,500,000 <= k <= 49,999,999: %llu\n", (unsigned long long)(count_50m - count_2_5m));
    printf("Total acumulado hasta k <= 49,999,999: %llu\n", (unsigned long long)count_50m);

    // Auditar exhaustivamente las 9,107 posiciones intermedias entre 8.031 (50048497) y 8.032 (50057605)
    uint64_t k_start = 50048498ULL, k_end = 50057604ULL;
    uint64_t inter_Composite = 0, mod21_pass = 0, pass_9973 = 0, pass_75pct = 0;
    for (uint64_t k = k_start; k <= k_end; k++) {
        int m21 = (int)(k % 21);
        int adm21 = (m21 == 1 || m21 == 10 || m21 == 16);
        if (adm21) mod21_pass++;

        uint64_t b = 400ULL * k;
        uint64_t f1 = smallest_factor(b + 1);
        uint64_t f3 = smallest_factor(b + 3);
        uint64_t f7 = smallest_factor(b + 7);
        uint64_t f9 = smallest_factor(b + 9);
        uint64_t min_f = 0;
        uint64_t fs[4] = {f1, f3, f7, f9};
        for (int t = 0; t < 4; t++) {
            if (fs[t] > 0 && (min_f == 0 || fs[t] < min_f)) min_f = fs[t];
        }
        if (min_f > 0) inter_Composite++;
        if (min_f > 9973) {
            pass_9973++;
            printf("  Intermedio k=%llu sobrevivió 9973! min_factor=%llu\n", (unsigned long long)k, (unsigned long long)min_f);
        }
        uint64_t lim75 = (uint64_t)(0.75 * sqrt((double)(b + 1)));
        if (min_f > lim75) pass_75pct++;
    }
    printf("Tramo 8.032 (%llu..%llu): %llu filas compuestas verificadas de %llu; admisibles mod 21 (incluyendo 8.032): %llu; sobrevivientes intermedios >9973: %llu; >75%%: %llu\n",
           (unsigned long long)k_start, (unsigned long long)k_end,
           (unsigned long long)inter_Composite, (unsigned long long)(k_end - k_start + 1),
           (unsigned long long)(mod21_pass + 1),
           (unsigned long long)pass_9973, (unsigned long long)pass_75pct);

    free(forb);
    free(dead);
    return 0;
}
