"""Dos álef móviles y cinco decisiones binarias. Python 3.9 o posterior."""
from math import isqrt
from collections import Counter
import csv
import sys

def bloque(n):
    h,r = divmod(n,100)
    t,u = divmod(r,10)
    altas = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")
    bajas = {15:"טו",16:"טז"}.get(r,(" יכלמנסעפצ"[t]+" אבגדהוזחט"[u]).strip())
    return altas[h] + bajas

def divisor(n):
    for p in range(3,isqrt(n)+1,2):
        if n%p==0:
            return p
    return None

def main():
    vertices = []
    inventarios = []
    filas = []
    for mask in range(32):
        a,b,c,d,e = bits = [(mask>>j)&1 for j in range(5)]
        bloques = [e,1-e,d,823+6*a+70*b+100*c,251-30*b-200*c-d,199-6*a-40*b+100*c]
        n = sum(x*1000**i for i,x in enumerate(reversed(bloques)))
        original = 823251199+5999994*a+69969960*b+99800100*c+999999000*d
        assert n == original+1000**(4+e) and n%2==1 and sum(bloques)==1274
        letras = [bloque(x) for x in bloques]
        assert Counter("".join(letras)) == Counter("אאגטכנצקרתת")
        inventarios.append(Counter((i,l) for i,z in enumerate(letras) for l in z))
        vertices.append(n)
        p = divisor(n)
        filas.append([*bits,n,*letras,"compuesto" if p else "primo",p or "",n//p if p else ""])
    assert len(set(vertices))==32
    for j in range(5):
        cambios = []
        for i in range(32):
            if (i>>j)&1:
                continue
            x = inventarios[i+(1<<j)].copy()
            x.subtract(inventarios[i])
            cambios.append({k:v for k,v in x.items() if v})
        assert len(cambios)==16 and cambios[0] and all(x==cambios[0] for x in cambios)
    # 1000^k tiene residuo +1 para k par y -1 para k impar, módulo 7 y 13.
    # Cada cara pierde por lo menos ocho esquinas distintas.
    for signo in (1,-1):
        descartes = []
        for p in (7,13):
            assert 1001%p==0
            descartes.append({i for i in range(16) if (vertices[i]-10**12+signo)%p==0})
        assert len(descartes[0])==len(descartes[1])==4 and descartes[0].isdisjoint(descartes[1])
    w = csv.writer(sys.stdout,lineterminator="\n")
    w.writerow(["A","B","C","D","E","numero","letras_10^15","letras_10^12","letras_10^9","letras_10^6","letras_10^3","letras_10^0","estado","menor_divisor","cociente"])
    w.writerows(filas)

if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    main()
