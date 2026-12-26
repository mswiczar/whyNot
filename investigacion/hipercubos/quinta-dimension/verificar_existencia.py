"""Cotas racionales para las cinco decisiones y controles finitos.

Python 3.9 o superior. Sin paquetes. La prueba matemática está en CINCO.md.
El programa comprueba las desigualdades de suficiencia, sin enumerar los
primos de 135 o 300 cifras. Con --csv imprime los ejemplos explícitos.
"""
import csv
import sys
from fractions import Fraction as F
from math import comb, factorial, isqrt
from collections import Counter

U = ("", *"אבגדהוזחט")
T = ("", *"יכלמנסעפצ")
H = ("", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק")
V = dict(zip("אבגדהוזחטיכלמנסעפצקרשת",
             [*range(1,10), *range(10,100,10), 100,200,300,400]))


def letras(n):
    h,r=divmod(n,100)
    t,u=divmod(r,10)
    return H[h]+{15:"טו",16:"טז"}.get(r,T[t]+U[u])


def firmas(m):
    bajas=sum((k+1)*comb(m-k+9,9)**2 for k in range(m+1))
    return (2*m+1)*comb(m+3,3)*bajas


def certificado(largos, inicial, completos=False):
    m=sum(largos)
    L=3*m
    # e^(7/3)>10, comprobado por una suma parcial con términos positivos.
    assert sum(F(7,3)**i/factorial(i) for i in range(8))>10
    # Rosser y Schoenfeld (1962), corolario 1, con 1.25506 < 1.26.
    proporcion=F(3,7*L)*(1-F(126*L,1000*(L-1)))
    if completos:
        # Cota de la unión de los números en los que falta alguna letra.
        frecuencias=Counter(c for n in range(1000) for c in set(letras(n)))
        assert set(frecuencias)==set(V)
        excluir=sum((1000-frecuencias[c])**m for c in V)
    else:
        # Excluir números con once o menos bloques que aporten letras.
        excluir=sum(comb(m,i)*999**i for i in range(12))
    densidad=(proporcion-F(excluir,10**L))*F(25,9)
    assert densidad>inicial
    print(f"{L} cifras. Densidad inicial mayor que {inicial}")
    d=inicial
    for j,r in enumerate(largos):
        B=1000**r
        if j==0:
            B=B*9//10
        if j==4:
            B=B*4//10
        K=comb(999+r,r) if completos else firmas(r)
        coste=F(K,B)
        assert d>coste, (j,K,B)
        print(f"  Eje {j+1}, bloques {r}, densidad >= {float(d):.8g}, K/B <= {float(coste):.8g}")
        if j!=4:
            d=(d-coste)**2
    print("Cinco pares diferentes garantizados.")


def divisor(n):
    return next((p for p in range(2,isqrt(n)+1) if n%p==0),None)


def aditivo():
    opciones=[("ד","ע"),("י","צמ"),("ו","רסטז"),("א","שלחג"),("כב","ת")]
    todos="".join(x for par in opciones for x in par)
    assert len(todos)==len(set(todos))
    for i in range(32):
        partes=[par[(i>>j)&1] for j,par in enumerate(opciones)]
        n=sum(V[ch] for ch in "".join(partes))
        assert n==43+sum(x for j,x in enumerate([66,120,270,340,378]) if (i>>j)&1)
        yield n,partes


def posicional(base,pasos):
    for i in range(32):
        n=base+sum(x for j,x in enumerate(pasos) if (i>>j)&1)
        yield n,[letras(n//p%1000) for p in [10**9,10**6,10**3,1]]


def comprobar(nombre, generador, cantidad, out):
    filas=list(generador)
    assert len(filas)==len({n for n,_ in filas})==32
    if nombre!="suma":
        assert len({"".join(sorted("".join(w))) for _,w in filas})==1
        inv=[Counter((j,l) for j,s in enumerate(w) for l in s) for _,w in filas]
        for a in (1,2,4,8,16):
            dif=[]
            for i in range(32):
                if not i&a:
                    c=inv[i+a].copy()
                    c.subtract(inv[i])
                    dif.append({k:v for k,v in c.items() if v})
            assert len(dif)==16 and dif[0] and all(x==dif[0] for x in dif)
    primos=0
    for i,(n,w) in enumerate(filas):
        d=divisor(n)
        primos+=int(d is None)
        if out:
            out.writerow([nombre,*[i>>j&1 for j in range(5)],n," | ".join(w),
                          "primo" if d is None else "compuesto",d or "",n//d if d else ""])
    assert primos==cantidad
    if not out:
        print(nombre,filas[0][0],primos,"de 32 primos")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Usar Python sin la opción -O.")
    out=csv.writer(sys.stdout,lineterminator="\n") if "--csv" in sys.argv else None
    if out:
        out.writerow(["regla","A","B","C","D","E","numero","grupos","estado","divisor","cociente"])
    else:
        certificado([4,5,7,11,18], F(1,135))
        certificado([7,11,16,25,41], F(1,700), completos=True)
    comprobar("suma",aditivo(),32,out)
    comprobar("bloques_nuevos",posicional(40549963,[399600,2991006,19999980,99999900,399999600]),22,out)
    comprobar("traslado_tav",posicional(423251599,[5999994,69969960,99800100,399999600,999999000]),24,out)
