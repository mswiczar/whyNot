#!/usr/bin/env python3
"""Censo de hipercubos afines de guematría clásica en seis cifras."""

import argparse
import csv
from array import array
from collections import Counter
from functools import lru_cache
from math import isqrt
from pathlib import Path


LIMIT = 1_000_000
ALPHABET = "אבגדהוזחטיכלמנסעפצקרשת"
UNITS = ("", *ALPHABET[:9])
TENS = ("", *ALPHABET[9:18])
HUNDREDS = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")

SINGLE_TRANSFERS = "traslados simples"
SIMPLE_SWAPS = "traslados o intercambios simples"
MULTI_LETTER = "redistribuciones de varias fichas"
NON_ADDITIVE = "sin movimientos independientes"


def block_letters(value):
    hundreds, remainder = divmod(value, 100)
    tens, units = divmod(remainder, 10)
    ending = {15: "טו", 16: "טז"}.get(remainder, TENS[tens] + UNITS[units])
    return HUNDREDS[hundreds] + ending


def build_groups(blocks):
    groups = {}
    for thousands in range(100, 1000):
        for units in range(1000):
            key = "".join(sorted(blocks[thousands] + blocks[units]))
            total, coordinates = groups.setdefault(key, (thousands + units, []))
            assert total == thousands + units
            coordinates.append(thousands)
    return groups


@lru_cache(maxsize=None)
def affine_cubes(shape):
    """Devuelve los orígenes y los ejes de una familia normalizada a cero."""
    positions = sum(1 << coordinate for coordinate in shape)
    differences = sorted({right - left for left in shape for right in shape if left < right})
    cubes = []

    def extend(anchors, offsets, steps, next_index):
        if len(steps) == 4:
            cubes.extend((coordinate, steps) for coordinate in shape if anchors >> coordinate & 1)
            return

        for index in range(next_index, len(differences)):
            step = differences[index]
            # El vértice máximo ya ocupa offsets.bit_length() - 1.
            if offsets.bit_length() - 1 + (4 - len(steps)) * step > shape[-1]:
                break

            # Los anclajes siguen siendo válidos si también existe su copia trasladada.
            next_anchors = anchors & (anchors >> step)
            translated_offsets = offsets << step
            if next_anchors and not (offsets & translated_offsets):
                extend(next_anchors, offsets | translated_offsets, steps + (step,), index + 1)

    extend(positions, 1, (), 0)
    return cubes


def smallest_divisors():
    """Para un primo de seis cifras la criba guarda cero."""
    factors = array("H", [0]) * LIMIT
    for prime in range(2, isqrt(LIMIT - 1) + 1):
        if factors[prime] == 0:
            for multiple in range(prime * prime, LIMIT, prime):
                if factors[multiple] == 0:
                    factors[multiple] = prime
    return factors


def movement_class(vertices, inventories):
    left = [inventories[vertex // 1000] for vertex in vertices]
    moves = [
        tuple(target - origin for origin, target in zip(left[0], left[1 << axis]))
        for axis in range(4)
    ]

    # El bit más bajo designa un padre de cada vértice. Validar esas aristas
    # basta para probar que en cada vértice se suma el mismo vector por eje.
    for mask in range(1, 16):
        bit = mask & -mask
        axis = bit.bit_length() - 1
        if any(
            target - origin != change
            for origin, target, change in zip(left[mask ^ bit], left[mask], moves[axis])
        ):
            return NON_ADDITIVE

    # La igualdad vectorial en las 16 combinaciones garantiza también que
    # alcanzan las fichas iniciales de ambos lados para movimientos disjuntos.
    transferred = [sum(change for change in move if change > 0) for move in moves]
    returned = [-sum(change for change in move if change < 0) for move in moves]
    if all(incoming == 1 and outgoing == 0 for incoming, outgoing in zip(transferred, returned)):
        return SINGLE_TRANSFERS
    if max(transferred) <= 1 and max(returned) <= 1:
        return SIMPLE_SWAPS
    return MULTI_LETTER


def census(groups, blocks):
    factors = smallest_divisors()
    inventories = [tuple(block.count(letter) for letter in ALPHABET) for block in blocks]
    rows = []
    eligible = 0
    hosting = 0
    for key, (total, coordinates) in groups.items():
        if len(coordinates) < 16:
            continue
        eligible += 1
        first = coordinates[0]
        shape = tuple(coordinate - first for coordinate in coordinates)
        cubes = affine_cubes(shape)
        if cubes:
            hosting += 1
        for origin, steps in cubes:
            base = 999 * (first + origin) + total
            steps = tuple(999 * step for step in steps)
            vertices = [base]
            for step in steps:
                vertices += [vertex + step for vertex in vertices]
            count = sum(factors[vertex] == 0 for vertex in vertices)
            divisor, witness = min(
                ((factors[vertex], vertex) for vertex in vertices if factors[vertex]),
                default=(None, None),
            )
            movements = movement_class(vertices, inventories)
            rows.append((count, base, *steps, key, divisor, witness, movements))
    rows.sort(key=lambda row: (-row[0], *row[1:7]))
    return rows, eligible, hosting


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, default=Path(__file__).with_suffix(".csv"),
                        help="ruta de salida del CSV")
    args = parser.parse_args()

    blocks = [block_letters(number) for number in range(1000)]
    groups = build_groups(blocks)
    rows, eligible, hosting = census(groups, blocks)
    with args.csv.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow([
            "primos", "base", "paso_1", "paso_2", "paso_3", "paso_4", "bolsa",
            "menor_divisor", "vertice_divisible", "movimientos",
        ])
        writer.writerows(rows)

    prime_histogram = Counter(row[0] for row in rows)
    divisor_histogram = Counter(row[7] for row in rows if row[7] is not None)
    print(f"Bolsas clásicas de seis cifras: {len(groups)}")
    print(f"Bolsas con 16 miembros o más: {eligible}")
    print(f"Bolsas con al menos un hipercubo: {hosting}")
    print(f"Hipercubos: {len(rows)}")
    print("Primos por hipercubo (0 a 16):", [prime_histogram[n] for n in range(17)])
    print("Menor divisor por hipercubo:", dict(sorted(divisor_histogram.items())))
    for label in (SINGLE_TRANSFERS, SIMPLE_SWAPS, MULTI_LETTER, NON_ADDITIVE):
        counts = Counter(row[0] for row in rows if row[9] == label)
        print(f"{label} ({sum(counts.values())}):", [counts[n] for n in range(17)])


if __name__ == "__main__":
    main()
