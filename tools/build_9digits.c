// tools/build_9digits.c — Criba exacta hasta 1.000.000.000 (9 cifras: 50.847.534 primos)
// Guarda saltos exactos en 1 byte (half-gaps) + calcula familias reales de permutación de 1 a 9 cifras.

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <math.h>
#include <time.h>

#define MAX_N 1000000000U
// Solo impares: 500,000,000 bits = 62,500,000 bytes (~62.5 MB de RAM!)
#define BITSET_BYTES ((MAX_N / 2) / 8 + 1)

static inline int is_comp(const uint8_t *bits, uint32_t odd_idx) {
    return (bits[odd_idx >> 3] >> (odd_idx & 7)) & 1;
}
static inline void set_comp(uint8_t *bits, uint32_t odd_idx) {
    bits[odd_idx >> 3] |= (uint8_t)(1U << (odd_idx & 7));
}

// Empaqueta el multiconjunto de dígitos (cuántos 0..9 tiene n) en un uint64_t único (4 bits por dígito = 40 bits)
static inline uint64_t digit_signature(uint32_t n) {
    uint64_t sig = 0;
    while (n > 0) {
        uint32_t d = n % 10;
        sig += (1ULL << (d * 4));
        n /= 10;
    }
    return sig;
}

typedef struct {
    uint64_t key;
    uint32_t count;
    uint32_t first_prime;
    uint32_t last_prime;
} Entry;

typedef struct {
    Entry *table;
    size_t cap; // potencia de 2
    size_t used;
} HashMap;

static void hm_init(HashMap *hm, size_t cap) {
    hm->cap = cap;
    hm->used = 0;
    hm->table = (Entry *)calloc(cap, sizeof(Entry));
    if (!hm->table) {
        fprintf(stderr, "Out of memory allocating HashMap\n");
        exit(1);
    }
}

static void hm_free(HashMap *hm) {
    free(hm->table);
    hm->table = NULL;
}

static inline void hm_add(HashMap *hm, uint64_t key, uint32_t p) {
    uint64_t h = key * 11400714819323198485ULL;
    size_t mask = hm->cap - 1;
    size_t idx = (size_t)(h >> 32) & mask;
    while (1) {
        if (hm->table[idx].key == 0) {
            hm->table[idx].key = key;
            hm->table[idx].count = 1;
            hm->table[idx].first_prime = p;
            hm->table[idx].last_prime = p;
            hm->used++;
            return;
        }
        if (hm->table[idx].key == key) {
            hm->table[idx].count++;
            hm->table[idx].last_prime = p;
            return;
        }
        idx = (idx + 1) & mask;
    }
}

static void sig_to_str(uint64_t sig, char *buf) {
    int pos = 0;
    for (int d = 0; d <= 9; d++) {
        int c = (int)((sig >> (d * 4)) & 0xFULL);
        for (int k = 0; k < c; k++) buf[pos++] = (char)('0' + d);
    }
    buf[pos] = '\0';
}

int main(void) {
    struct timespec t0, t1;
    clock_gettime(CLOCK_MONOTONIC, &t0);

    uint8_t *bits = (uint8_t *)calloc(BITSET_BYTES, 1);
    if (!bits) {
        fprintf(stderr, "Failed to allocate sieve\n");
        return 1;
    }
    set_comp(bits, 0); // 1 no es primo

    uint32_t limit = (uint32_t)sqrt((double)MAX_N);
    for (uint32_t n = 3; n <= limit; n += 2) {
        if (!is_comp(bits, n >> 1)) {
            uint64_t start = (uint64_t)n * (uint64_t)n;
            uint32_t step = n; // en índices impares, avanzar 2*n en valor = avanzar n en odd_idx
            for (uint64_t m = start; m < MAX_N; m += 2ULL * n) {
                set_comp(bits, (uint32_t)(m >> 1));
            }
            (void)step;
        }
    }

    clock_gettime(CLOCK_MONOTONIC, &t1);
    double sieve_sec = (t1.tv_sec - t0.tv_sec) + (t1.tv_nsec - t0.tv_nsec) / 1e9;
    fprintf(stderr, "Sieve < 10^9 completed in %.2f s\n", sieve_sec);

    // Escribir archivo binario de half-gaps (desde 3 en adelante: p[i] = p[i-1] + 2 * gap)
    FILE *fout = fopen("data/primes_9d_halfgaps.bin", "wb");
    if (!fout) {
        perror("fopen primes_9d_halfgaps.bin");
        return 1;
    }

    // También guardar una muestra determinista uniforme (cada K-ésimo primo, sin azar: i % 64 == 0 -> ~794.492 primos exactos + todos hasta 6 cifras)
    // para carga instantánea de vista panorámica mientras el archivo completo de 50.8M queda en disco!
    uint8_t *buf = (uint8_t *)malloc(1 << 20);
    size_t bpos = 0;

    uint64_t total_primes = 2; // 2 y 3
    uint32_t prev = 3;
    uint32_t max_half_gap = 0;

    // Estadísticas por orden 1..9
    uint32_t bounds[10] = {0, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000};
    uint64_t order_counts[10] = {0};
    uint64_t end_counts[10][10] = {{0}};

    order_counts[1] = 2; // 2 y 3
    end_counts[1][2] = 1;
    end_counts[1][3] = 1;

    int cur_order = 1;
    for (uint32_t n = 5; n < MAX_N; n += 2) {
        if (!is_comp(bits, n >> 1)) {
            while (n >= bounds[cur_order]) cur_order++;
            order_counts[cur_order]++;
            end_counts[cur_order][n % 10]++;

            uint32_t hg = (n - prev) >> 1;
            if (hg > max_half_gap) max_half_gap = hg;
            if (hg > 255) {
                fprintf(stderr, "ERROR: half gap > 255 (%u at %u)\n", hg, n);
                return 1;
            }
            buf[bpos++] = (uint8_t)hg;
            if (bpos == (1 << 20)) {
                fwrite(buf, 1, bpos, fout);
                bpos = 0;
            }
            prev = n;
            total_primes++;
        }
    }
    if (bpos > 0) fwrite(buf, 1, bpos, fout);
    fclose(fout);
    free(buf);

    fprintf(stderr, "Total primes < 10^9: %llu | Max half-gap: %u\n",
            (unsigned long long)total_primes, max_half_gap);

    // Analizar familias de permutación exactas por cada orden 1..9
    FILE *fjson = fopen("data/tower_9digits_exact.json", "w");
    fprintf(fjson, "{\n  \"total_primes\": %llu,\n  \"max_half_gap\": %u,\n  \"orders\": [\n",
            (unsigned long long)total_primes, max_half_gap);

    for (int ord = 1; ord <= 9; ord++) {
        uint32_t lo = (ord == 1) ? 2 : bounds[ord - 1];
        uint32_t hi = bounds[ord];
        // Capacidad de tabla hash (en 9 cifras hay como máximo C(10+9-1, 9) = 48.620 multiconjuntos posibles!)
        // ¡48.620 cabe en una tabla hash diminuta de 131.072 entradas (~3 MB)!
        HashMap hm;
        hm_init(&hm, 1 << 17);

        if (ord == 1) {
            hm_add(&hm, digit_signature(2), 2);
        }
        uint32_t start_odd = (lo <= 3) ? 3 : (lo | 1);
        for (uint32_t n = start_odd; n < hi; n += 2) {
            if (!is_comp(bits, n >> 1)) {
                hm_add(&hm, digit_signature(n), n);
            }
        }

        uint32_t max_cluster = 0;
        uint64_t best_sig = 0;
        uint32_t best_first = 0, best_last = 0;
        uint32_t solitaires = 0;
        uint32_t first_sol = 0, last_sol = 0;

        for (size_t i = 0; i < hm.cap; i++) {
            if (hm.table[i].key != 0) {
                uint32_t c = hm.table[i].count;
                if (c > max_cluster || (c == max_cluster && hm.table[i].first_prime < best_first)) {
                    max_cluster = c;
                    best_sig = hm.table[i].key;
                    best_first = hm.table[i].first_prime;
                    best_last = hm.table[i].last_prime;
                }
                if (c == 1) {
                    solitaires++;
                    if (first_sol == 0 || hm.table[i].first_prime < first_sol) first_sol = hm.table[i].first_prime;
                    if (hm.table[i].first_prime > last_sol) last_sol = hm.table[i].first_prime;
                }
            }
        }

        char sig_str[32];
        sig_to_str(best_sig, sig_str);

        fprintf(stderr, "Order %d: primes=%llu families=%zu max_cluster=%u (%s: %u..%u) solitaires=%u (first=%u)\n",
                ord, (unsigned long long)order_counts[ord], hm.used, max_cluster, sig_str, best_first, best_last, solitaires, first_sol);

        fprintf(fjson,
                "    {\"digits\": %d, \"count\": %llu, \"families\": %zu, \"max_cluster\": %u, \"max_key\": \"%s\", \"max_first\": %u, \"max_last\": %u, \"solitaires\": %u, \"first_solitaire\": %u, \"ends\": {\"1\": %llu, \"3\": %llu, \"7\": %llu, \"9\": %llu}}%s\n",
                ord,
                (unsigned long long)order_counts[ord],
                hm.used,
                max_cluster,
                sig_str,
                best_first,
                best_last,
                solitaires,
                first_sol,
                (unsigned long long)end_counts[ord][1],
                (unsigned long long)end_counts[ord][3],
                (unsigned long long)end_counts[ord][7],
                (unsigned long long)end_counts[ord][9],
                (ord < 9) ? "," : "");

        hm_free(&hm);
    }

    fprintf(fjson, "  ]\n}\n");
    fclose(fjson);
    free(bits);
    return 0;
}
