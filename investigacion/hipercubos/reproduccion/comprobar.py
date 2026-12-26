"""Verifica los resultados por división entera y por inventario de letras.

Python 3.9 o posterior. Sin paquetes. Ejecutar desde cualquier carpeta.
Para verificar únicamente el ejemplo de longitudes mixtas, usar --ejemplo.
Sin opciones se leen los archivos de resultados y se coteja vertices-10.csv.
"""
import csv
import io
from collections import Counter
from functools import lru_cache
from math import isqrt
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
U = ("", *"אבגדהוזחט")
T = ("", *"יכלמנסעפצ")
H = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")
HF = ("", *"קרשתךםןףץ")


def block(x, sofit=False):
    h, low = divmod(x, 100)
    t, u = divmod(low, 10)
    return (HF if sofit else H)[h] + {15:"טו",16:"טז"}.get(low,T[t]+U[u])


def letters(v, sofit=False):
    return tuple(block(v//p % 1000, sofit) for p in (10**9,10**6,1000,1))


def vertices(base, steps):
    assert len(steps) == 4 and sorted(steps) == list(steps) and min(steps)>0
    vs = [base]
    for s in steps:
        vs += [n+s for n in vs]
    assert len(set(vs)) == 16
    return vs


def small_primes():
    ps = []
    for n in range(2, 100001):
        is_prime=True
        for p in ps:
            if p*p>n:
                break
            if n%p==0:
                is_prime=False
                break
        if is_prime:
            ps.append(n)
    return ps


@lru_cache(maxsize=None)
def prime_divisor(n):
    assert 1 < n < 10**10
    limit = isqrt(n)
    for p in primes:
        if p>limit:
            break
        if n%p==0:
            return p
    return 0


def change(a, b):
    counts=Counter((i,c) for i,s in enumerate(b) for c in s)
    counts.subtract((i,c) for i,s in enumerate(a) for c in s)
    return tuple(sorted((k,d) for k,d in counts.items() if d))


def examine(base, steps, sofit=False):
    vs = vertices(base, steps)
    words = [letters(v,sofit) for v in vs]
    bag = lambda w: "".join(sorted("".join(w)))
    assert len(set(map(bag, words))) == 1
    constant_axes=[]
    for j in range(4):
        step = 1<<j
        changes={change(words[i],words[i+step]) for i in range(16) if not i&step}
        constant_axes.append(len(changes)==1)
    divisors = [prime_divisor(n) for n in vs]
    return vs, words, bag(words[0]), constant_axes, divisors


def example(base,steps):
    vs, words, key, fixed, ds = examine(base,steps)
    assert all(fixed) and key == "אגטכנצקרתת"
    assert Counter(len(str(n)) for n in vs) == {9:8, 10:8}
    moves = [(0,6,0,-6), (0,70,-30,-40), (0,100,-200,100), (1,0,-1,0)]
    # Índices 0,1,2,3 de mayor a menor peso. Cada terna da letra, salida y llegada.
    transfers = [
        [("ג",1,3), ("ט",3,1)],
        [("כ",1,2), ("נ",2,3), ("צ",3,1)],
        [("ק",3,1), ("ר",2,3)],
        [("א",2,0)],
    ]
    blocks = [tuple(n//p % 1000 for p in (10**9,10**6,1000,1)) for n in vs]
    assert all(sum(b) == 1273 for b in blocks)
    for j, move in enumerate(moves):
        inventory = {}
        for letter, origin, destination in transfers[j]:
            inventory[origin,letter] = -1
            inventory[destination,letter] = 1
        for i, before in enumerate(blocks):
            if i & (1 << j):
                continue
            after = blocks[i + (1 << j)]
            assert tuple(y-x for x,y in zip(before,after)) == move
            assert dict(change(words[i],words[i + (1 << j)])) == inventory
    print("Base",base,"Pasos",steps,"Letras",key,"Ejes con movimientos fijos",fixed)
    for i,n in enumerate(vs):
        # Esta segunda comprobación no utiliza ni siquiera la lista de primos.
        assert all(n % d for d in range(2,isqrt(n)+1))
        print(f"{i:04b}"[::-1],n," | ".join(words[i]),"primo")
    assert not any(ds)
    print("Verificados los 16 primos, las 10 letras y las 32 aristas del ejemplo.")


def main():
    if "--ejemplo" in sys.argv:
        example(823251199,[5999994,69969960,99800100,999999000])
        return
    stats=Counter()
    seen=set()
    with (ROOT/"13-a-16.csv").open() as f:
        next(f)
        for mode,score,base,*steps in csv.reader(f):
            b, ds = int(base),list(map(int,steps))
            vs,_,_,fixed,factors=examine(b,ds,mode=="sofit")
            assert factors.count(0)==int(score)
            key=(mode,tuple(sorted(vs)))
            assert key not in seen
            seen.add(key)
            length=len(str(b)) if len(str(b))==len(str(vs[-1])) else 0
            stats[mode,length,int(score),all(fixed)]+=1
    print("Cero en longitud significa que el cubo mezcla longitudes.")
    for mode,length,score in sorted(set(k[:3] for k in stats)):
        fixed=stats[mode,length,score,True]
        print(mode,length,score,"primos",fixed+stats[mode,length,score,False],"cubos, de ellos",fixed,"con movimientos fijos")
    with io.StringIO() as out:
        csvout=csv.writer(out, lineterminator="\n")
        csvout.writerow(["base","a","b","c","d","vertice","bloque4","bloque3","bloque2","bloque1","letras","primo","ejes_fijos"])
        for line in (ROOT/"mixtos.txt").read_text().splitlines() + (ROOT/"diez.txt").read_text().splitlines():
            base,*steps=map(int,line.split())
            vs,words,key,fixed,ds=examine(base,steps)
            assert len(str(max(vs)))==10 and not any(ds)
            assert ("clasica",tuple(sorted(vs))) not in seen
            seen.add(("clasica",tuple(sorted(vs))))
            print(base,steps,key,"Ejes fijos",fixed)
            for i,n in enumerate(vs):
                assert all(n%d for d in range(2,isqrt(n)+1))
                csvout.writerow([base,*map(int,f"{i:04b}"[::-1]),n,*words[i],key,1,sum(fixed)])
        assert out.getvalue() == (ROOT/"vertices-10.csv").read_text(encoding="utf-8")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Ejecutá sin -O ni PYTHONOPTIMIZE para habilitar las comprobaciones.")
    primes=small_primes()
    assert len(primes)==9592 and primes[-1]==99991
    main()
