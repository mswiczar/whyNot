#pragma once
#include <array>
#include <cassert>
#include <cstdint>
#include <numeric>
#include <vector>

using Entero = std::uint64_t;
using Ancho = __uint128_t;
constexpr int ANCHO = 400, BLOQUES = 100000, LOTE = 1000;
constexpr Entero ENTRENAMIENTO = 90000000;
constexpr std::array<Entero, 3> INICIOS = {105000000, 300000000, 2500000000ULL};
constexpr std::array<const char *, 6> REGLAS = {
    "base97", "longitud", "caminos", "base1091", "aritmetico", "ampliado"
};

// Las dos pruebas de primalidad no comparten ni lista de primos ni tablas.
// Solo se emplean en el historial anterior al bloque y para contrastar resultados.
inline Entero potencia(Entero a, Entero d, Entero n) {
    Entero y = 1;
    while (d) {
        if (d & 1) y = Ancho(y) * a % n;
        a = Ancho(a) * a % n;
        d >>= 1;
    }
    return y;
}

inline bool es_primo(Entero n) {
    // Sorenson y Webster, teorema 1.1. Todos los n aquí son mayores que 37.
    assert(n > 37);
    if (n % 2 == 0) return false;
    int s = __builtin_ctzll(n - 1);
    for (unsigned a : {2,3,5,7,11,13,17,19,23,29,31,37}) {
        Entero x = potencia(a, (n - 1) >> s, n);
        if (x == 1 || x == n - 1) continue;
        for (int i = 1; i < s && x != n - 1; ++i) x = Ancho(x) * x % n;
        if (x != n - 1) return false;
    }
    return true;
}

inline Entero anterior(Entero inicio) {
    for (Entero n = inicio - 1; ; n -= 2)
        if (std::gcd(n, Entero(3*5*7*11*13)) == 1 && es_primo(n)) return n;
}

// Criba de Eratóstenes sobre un intervalo. Marca 2 si no hay divisor
// hasta el tope, 1 si pasa 97 pero no el tope, 0 si no pasa 97.
inline std::vector<unsigned char> criba(Entero desde, int cantidad, int tope) {
    assert(desde > Entero(tope));
    std::vector<bool> primo(tope + 1, true);
    std::vector<unsigned char> v(cantidad, 2);
    for (int p = 2; p <= tope; ++p) {
        if (!primo[p]) continue;
        if (p <= tope/p)
            for (int x = p*p; x <= tope; x += p) primo[x] = false;
        int ini = (p - desde % p) % p;
        for (int x = ini; x < cantidad; x += p) {
            if (p <= 97) v[x] = 0;
            else if (v[x]) v[x] = 1;
        }
    }
    return v;
}

inline std::vector<unsigned char> verdad(Entero desde, int cantidad) {
    constexpr int limite = 1000100;
    assert(Entero(limite)*limite >= desde + cantidad);
    return criba(desde, cantidad, limite);
}
