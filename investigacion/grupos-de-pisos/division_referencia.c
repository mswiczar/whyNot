/* Controles de división directa para 0 <= n <= 999999999. */
#include <stdint.h>

int division_seis(uint32_t n) {
    if (n < 4) return n >= 2;
    if (n % 2 == 0 || n % 3 == 0) return 0;
    for (uint32_t d = 5; d * d <= n; d += 6) {
        if (n % d == 0 || n % (d + 2) == 0) return 0;
    }
    return 1;
}

/* La tabla contiene todos los primos hasta 31622 en orden creciente. */
int division_primos(uint32_t n, const uint32_t *primos, uint32_t cantidad) {
    if (n < 2) return 0;
    for (uint32_t i = 0; i < cantidad; i++) {
        uint32_t p = primos[i];
        if (p * p > n) break;
        if (n % p == 0) return 0;
    }
    return 1;
}
