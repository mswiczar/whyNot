"""Verificador independiente por división entera exacta de investigacion/cuadrados-magicos.

Ejecutar desde la raíz del repositorio:
    python3 -B investigacion/cuadrados-magicos/verificar_cuadrados_magicos.py
"""
import csv
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
U_T = ("", *"אבגדהוזחט")
T_T = ("", *"יכלמנסעפצ")
H_T = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")

LO_SHU = [
    [(0, 1), (2, 2), (1, 0)],
    [(2, 0), (1, 1), (0, 2)],
    [(1, 2), (0, 0), (2, 1)],
]


def es_primo_exacto(n: int) -> bool:
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    if n % 3 == 0:
        return n == 3
    lim = math.isqrt(n)
    d, paso = 5, 2
    while d <= lim:
        if n % d == 0:
            return False
        d += paso
        paso = 6 - paso
    return True


def bloque_hebreo(rem: int) -> str:
    h, r = divmod(rem, 100)
    t, u = divmod(r, 10)
    return H_T[h] + {15: "טו", 16: "טז"}.get(r, T_T[t] + U_T[u])


def bolsa_bloques(n: int, nbloques: int) -> str:
    letras = []
    x = n
    for _ in range(nbloques):
        letras.append(bloque_hebreo(x % 1000))
        x //= 1000
    assert x == 0
    return "".join(sorted("".join(letras)))


def main() -> None:
    assert __debug__, "Ejecutar sin -O"
    filas = list(csv.DictReader((HERE / "cuadrados_magicos_3x3.csv").open("r", encoding="utf-8")))
    assert len(filas) == 6

    for r in filas:
        nb = int(r["bloques"])
        P = int(r["origen"])
        h1 = int(r["paso_1"])
        h2 = int(r["paso_2"])
        assert 0 < h1 < h2 and h2 != 2 * h1

        mat = [[P + i * h1 + j * h2 for (i, j) in row] for row in LO_SHU]
        celdas = [x for row in mat for x in row]
        assert len(set(celdas)) == 9

        centro = P + h1 + h2
        suma_magica = 3 * centro
        assert centro == int(r["centro"]) and suma_magica == int(r["suma_magica"])
        assert celdas == [int(x) for x in r["celdas_lo_shu"].split()]

        for fila in mat:
            assert sum(fila) == suma_magica
        for col in range(3):
            assert sum(mat[f][col] for f in range(3)) == suma_magica
        assert mat[0][0] + mat[1][1] + mat[2][2] == suma_magica
        assert mat[0][2] + mat[1][1] + mat[2][0] == suma_magica

        bolsas = set()
        fams_b10 = set()
        for val in celdas:
            assert es_primo_exacto(val), f"Compuesto: {val}"
            bolsas.add(bolsa_bloques(val, nb))
            fams_b10.add("".join(sorted(str(val))))

        assert len(bolsas) == 1
        bolsa = next(iter(bolsas))
        assert bolsa == r["bolsa_letras"]
        assert len(fams_b10) == int(r["familias_base10"])

        print(
            f"  OK {r['id']}: centro={centro:,} | suma_mágica={suma_magica:,} | "
            f"{len(bolsa)} letras ({bolsa}) | base-10={len(fams_b10)}/9"
        )

    print("VERIFICACIÓN DE CUADRADOS MÁGICOS 3x3 100% EXACTA.")


if __name__ == "__main__":
    main()
