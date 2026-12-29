"""Verify the disjoint-sum results with Python 3.9+ and the standard library."""

import argparse
import csv
import io
from collections import Counter
from functools import lru_cache
from itertools import combinations
from math import isqrt
from pathlib import Path


VALUES = (*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400)
LIMIT = 4000
MAX_LENGTH = 200
LOWER_CUT = (2, 3, 7, 10, 20, 40, 80, 200, 300)
CUTS = (
    1782118, 1795225, 1628521, 1612951, 1599448, 1268014, 1516785, 1664227,
    1235665, 1158502, 1734278, 1726065, 1452878, 1142361, 1747612, 1421498,
    1689365, 1103292, 1423969, 1484339, 1144433, 1275164, 1658282, 2074721,
    1194079, 1890754, 1182587, 1139103, 1954968, 1108093, 1326359, 1262569,
    1209189, 1920624, 1453199, 1299060,
)
PRIME_WITNESSES = {
    11: ((10, 1), (9, 2)),
    13: ((10, 3), (9, 4)),
    17: ((10, 7), (9, 8)),
    113: ((100, 9, 4), (90, 20, 3)),
    613: ((400, 200, 10, 3), (300, 300, 9, 4)),
    617: ((400, 200, 10, 7), (300, 300, 9, 8)),
    911: ((400, 400, 100, 10, 1), (300, 300, 300, 9, 2)),
}


@lru_cache(maxsize=None)
def partitions(total, length, top=len(VALUES) - 1):
    """List the nonincreasing sums, with VALUES[top] as the largest allowed part."""
    if length == 0:
        return ((),) if total == 0 else ()
    result = []
    for index in range(top, -1, -1):
        value = VALUES[index]
        if length * value < total:
            break
        if value + length - 1 <= total:
            for tail in partitions(total - value, length - 1, index):
                result.append((value,) + tail)
    return tuple(result)


def disjoint_pairs(total, length):
    return [(left, right) for left, right in combinations(partitions(total, length), 2)
            if set(left).isdisjoint(right)]


def minimum_records():
    # Adding one part gives an independent dynamic program for minimum length.
    lengths = [0]
    for n in range(1, LIMIT):
        lengths.append(1 + min(lengths[n - value] for value in VALUES if value <= n))
    # For n = 400q + r, q >= 10, at most q+3 parts suffice. A sum of
    # that length without 400 is at most 300(q+3) < 400q.
    assert max(lengths[:400]) == 3

    records = []
    by_length = Counter()
    primes = []
    for n in range(1, LIMIT):
        length = lengths[n]
        pairs = disjoint_pairs(n, length)
        if not pairs:
            continue
        prime = n >= 2 and all(n % d for d in range(2, isqrt(n) + 1))
        left, right = pairs[0]
        if prime:
            primes.append(n)
            left, right = PRIME_WITNESSES[n]
            assert (left, right) in pairs or (right, left) in pairs
        records.append(("prime_minimum" if prime else "composite_minimum", n, length, "",
                        len(pairs), "+".join(map(str, left)), "+".join(map(str, right)), ""))
        by_length[length] += 1

    assert by_length == {2: 18, 3: 17, 4: 24, 5: 8}
    assert primes == list(PRIME_WITNESSES)
    partitions.cache_clear()
    return records


def interval(lo, hi):
    return (1 << (hi + 1)) - (1 << lo)


def advance(row, alphabet):
    result = 0
    for value in alphabet:
        result |= row << value
    return result


@lru_cache(maxsize=None)
def reachable(alphabet, length):
    row = 1
    for _ in range(length):
        row = advance(row, alphabet)
    return row


def exact_rows():
    cuts = []
    for mask in CUTS:
        left = tuple(value for index, value in enumerate(VALUES) if mask & (1 << index))
        cuts.append((left, tuple(value for value in VALUES if value not in left), 1, 1))

    without_400 = 1
    rows = [0]
    fallback_count = 0
    for length in range(1, MAX_LENGTH + 1):
        without_400 = advance(without_400, VALUES[:-1])
        # At least one side omits 1 and at least one omits 400.
        candidates = without_400 & interval(2 * length, 300 * length)
        proven = 0
        for index, (left, right, x, y) in enumerate(cuts):
            x, y = advance(x, left), advance(y, right)
            cuts[index] = (left, right, x, y)
            proven |= x & y
        assert not proven & ~candidates

        # Each cut only certifies positive cases. For all other candidates,
        # exhaust the sums omitting 400 and test their complementary supports.
        undecided = candidates & ~proven
        while undecided:
            bit = undecided & -undecided
            n = bit.bit_length() - 1
            fallback_count += 1
            for left in partitions(n, length, len(VALUES) - 2):
                right = tuple(value for value in VALUES if value not in left)
                if reachable(right, length) & bit:
                    proven |= bit
                    break
            undecided ^= bit
        rows.append(proven)
        partitions.cache_clear()
        reachable.cache_clear()
    return rows, fallback_count


def support_intervals(row):
    """Encode the set of positive bits as semicolon-separated inclusive intervals."""
    parts = []
    while row:
        lo = (row & -row).bit_length() - 1
        block = row >> lo
        hi = lo + (block ^ (block + 1)).bit_length() - 2
        parts.append(str(lo) if hi == lo else f"{lo}-{hi}")
        row ^= interval(lo, hi)
    return ";".join(parts)


def verify_large_length_base(row):
    length = MAX_LENGTH
    complement = tuple(value for value in VALUES if value not in LOWER_CUT)
    assert not interval(2 * length, 240 * length) & ~reachable(LOWER_CUT, length)
    assert not interval(length + 6, 240 * length) & ~reachable(complement, length)
    # Adding 2 or 300 to the first interval and 1 or 400 to the second
    # preserves overlap and covers the required intervals at the next length.
    assert 2 in LOWER_CUT and 300 in LOWER_CUT and 1 in complement and 400 in complement
    assert 2 * length + 300 <= 240 * length + 3
    assert length + 406 <= 240 * length + 2

    # High range: represent the deficit from 300L on the side without 400.
    minima = []
    for residue in range(100):
        tens, units = divmod(residue, 10)
        if residue == 0:
            parts = ()
        elif units == 0 or residue >= 91:
            parts = (200 + residue,)
        else:
            parts = (210 + 10 * tens, 290 + units)
        assert all(300 - value in VALUES[:-1] and value != 200 for value in parts)
        minima.append(sum(parts))

    deficits = [False] * (60 * length)
    deficits[0] = True
    for value in VALUES[:-2]:
        deficit = 300 - value
        for d in range(deficit, len(deficits)):
            deficits[d] |= deficits[d - deficit]
    for d, feasible in enumerate(deficits):
        assert feasible == (d >= minima[d % 100]) == bool(row & (1 << (300 * length - d)))

    # With one unit value unavailable, obtain any S in [100,199] using
    # 26, 28, or 30 units. These lengths cover the three residues modulo 3.
    for excluded in range(1, 10):
        units = tuple(value for value in range(1, 10) if value != excluded)
        assert not interval(4, 16) & ~reachable(units, 2)
    for count in (26, 28, 30):
        assert 2 * count <= 100 <= 199 <= 8 * count
    assert {count % 3 for count in (26, 28, 30)} == {0, 1, 2}
    # The remaining parts can be 100 or 400. The inequalities persist
    # as L increases; in the high range the deficit increases by 300.
    assert 100 * (length - 26) <= 240 * length + 1 - 199
    assert 300 * length - 100 <= 400 * (length - 30)


def continuity_records(rows):
    records = [("positive_row", "", length, "", bin(row).count("1"), "", "",
                support_intervals(row)) for length, row in enumerate(rows[1:], 1)]
    transitions = []
    for length in range(1, MAX_LENGTH):
        # Ignore the forced end when n falls below twice the next length.
        lost = rows[length] & ~rows[length + 1] & interval(2 * (length + 1), 300 * length)
        while lost:
            bit = lost & -lost
            transitions.append((bit.bit_length() - 1, length, length + 1))
            lost ^= bit
    assert transitions == [(1200, 4, 5)]
    for n, length, next_length in transitions:
        records.append(("gap", n, length, next_length, "", "", "", ""))

    counts = [len(disjoint_pairs(1200, length)) for length in (4, 5, 6)]
    assert counts == [1, 0, 41]
    for length, count in enumerate(counts, 4):
        records.append(("pair_count", 1200, length, "", count, "", "", ""))
    verify_large_length_base(rows[MAX_LENGTH])
    return records


def main():
    if not __debug__:
        raise SystemExit("Run without -O so all certificate checks are enabled.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generate", action="store_true", help="regenerate certificate.csv")
    args = parser.parse_args()

    minimum = minimum_records()
    rows, fallback_count = exact_rows()
    continuity = continuity_records(rows)
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(("record", "n", "length", "next_length", "count", "left", "right",
                     "inclusive_intervals"))
    writer.writerows(minimum + continuity)
    result = buffer.getvalue()
    certificate = Path(__file__).with_name("certificate.csv")
    if args.generate:
        certificate.write_text(result, encoding="utf-8")
    elif certificate.read_text(encoding="utf-8") != result:
        raise SystemExit("certificate.csv does not match the computed results.")

    print("67 minimum-length cases (lengths 2-5: 18, 17, 24, 8).")
    print("Seven prime cases:", ", ".join(map(str, PRIME_WITNESSES)))
    print(f"Verified 200 rows without a global cutoff on n ({fallback_count} fallback cases).")
    print("Only gap: n=1200, length 4 to 5; counts at lengths 4, 5, 6: 1, 0, 41.")
    print("Verified the finite base and ingredients for the large-length proof.")
    print("certificate.csv generated." if args.generate else "certificate.csv matches.")


if __name__ == "__main__":
    main()
