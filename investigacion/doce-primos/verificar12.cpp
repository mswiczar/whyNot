// Verificación directa e independiente, sin leer la búsqueda ni sus tablas.
// Uso: ./verificar12 k1 k2 k3
#include <charconv>
#include <cstdint>
#include <iostream>
#include <string_view>
#include <system_error>
using U = std::uint64_t;
U divisor(U n) {
    if (n % 2 == 0) return 2;
    if (n % 3 == 0) return 3;
    for (U d = 5, paso = 2; d*d <= n; d += paso, paso = 6 - paso)
        if (n % d == 0) return d;
    return 0;
}
int main(int argc, char** argv) {
    constexpr U bases[3][3] = {{10,100,400}, {60,90,300}, {70,100,400}};
    constexpr U finales[] = {1,3,7,9};
    constexpr U maximo = 999999999999999999ULL;
    U k[3]{};
    if (argc != 4) {
        std::cerr << "Uso: ./verificar12 k1 k2 k3\n";
        return 2;
    }
    for (int i = 0; i < 3; ++i) {
        std::string_view s(argv[i+1]);
        auto fin = s.data() + s.size();
        auto [p, ec] = std::from_chars(s.data(), fin, k[i]);
        if (ec != std::errc{} || p != fin || k[i] == 0 ||
            k[i] > (maximo - bases[i][2] - 9) / 400) {
            std::cerr << "Entrada inválida en la familia " << i+1 << '\n';
            return 2;
        }
    }
    bool todos = true;
    std::cout << "familia,k,base,final,numero,estado,divisor,cociente\n";
    for (int i = 0; i < 3; ++i) {
        int cuenta = 0;
        for (U b : bases[i]) for (U r : finales) {
            U n = 400*k[i] + b + r;
            U d = divisor(n);
            std::cout << i+1 << ',' << k[i] << ',' << b << ',' << r
                      << ',' << n << ',';
            if (d) {
                std::cout << "compuesto," << d << ',' << n/d << '\n';
                todos = false;
            } else {
                std::cout << "primo,,\n";
                ++cuenta;
            }
        }
        std::cerr << "Familia " << i+1 << " | " << cuenta << "/12 primos\n";
    }
    return todos ? 0 : 1;
}
