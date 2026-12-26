"""Primalidad de n=400k+a+b+c en el rango [403,2**64). Sin tabla de divisores."""
from math import gcd,prod
from itertools import combinations_with_replacement
V=dict(zip([*range(1,10),*range(10,101,10),200,300,400],'אבגדהוזחטיכלמנסעפצקרשת'))
LETRA={v:k for k,v in V.items()}
LIMIT=1<<64
BASES=(2,3,5,7,11,13,17,19,23,29,31,37)
TRIPLES=tuple(combinations_with_replacement(V,3))
def validar(k,t):
    if type(k)!=int or k<1 or len(t)!=3 or not all(type(x)==int and x in V for x in t):
        raise ValueError('Se requiere k positivo y tres valores de las 22 letras.')
    n=400*k+sum(t)
    if n>=LIMIT:raise ValueError('El verificador está limitado a n menor que 2^64.')
    return n
def pasos(t):
    a,b,c=t
    return {a,b,c,a+b,a+c,b+c,a+b+c}
def una_vuelta(n,t):
    return gcd(n,prod(pasos(t)))==1
def ronda(n,a):
    """Retorna (pasa, cadena de residuos, explicación). n impar, 1<=a<n."""
    d=n-1
    s=(d&-d).bit_length()-1
    x=pow(a,d>>s,n)
    cadena=[x]
    if x==1:return True,cadena,'resto inicial 1'
    if x==n-1:return True,cadena,'resto inicial -1'
    for _ in range(s-1):
        x=x*x%n
        cadena.append(x)
        if x==n-1:return True,cadena,'se alcanzó -1'
        if x==1:return False,cadena,'apareció 1 desde un valor distinto de 1 y -1'
    return False,cadena,'la cadena no alcanzó -1'
def pasa(n,base):
    d=n-1
    s=(d&-d).bit_length()-1
    x=pow(base,d>>s,n)
    if x==1 or x==n-1:return True
    for _ in range(s-1):
        x=x*x%n
        if x==n-1:return True
        if x==1:return False
    return False
def fuerte(n,bases):
    return all(pasa(n,a) for a in bases)
def exacto(n):
    """Teorema 1.1 de Sorenson y Webster. https://arxiv.org/pdf/1509.00864"""
    if type(n)!=int or not 0<=n<LIMIT:raise ValueError('Fuera de [0,2^64).')
    if n<=37:return n in BASES
    return n%2==1 and fuerte(n,BASES)
def desde_letras(k,t):
    n=validar(k,t)
    if n%2==0 or n%5==0:return False
    if not una_vuelta(n,t):return False
    return exacto(n)
def formas(n):
    return [(k,t) for t in TRIPLES for k,r in [divmod(n-sum(t),400)] if k>=1 and r==0]
def imprimir(k,t):
    n=validar(k,t)
    print('Tav iniciales',k,'final',*[V[x] for x in t],'valores',*t,'suma',sum(t),'entero',n)
    print('Resultado verificado', 'PRIMO' if desde_letras(k,t) else 'COMPUESTO')
    if n%2==0 or n%5==0:
        print('Termina en cifra par o en 5.');return
    print('Saltos que no recorren todo el círculo',sorted(x for x in pasos(t) if gcd(x,n)>1))
    for a in sorted(set(t)):
        bien,serie,razon=ronda(n,a)
        print(V[a],a,'→',*serie,razon,'·', 'pasa' if bien else 'prueba que es compuesto')
    for a in BASES:
        ok,ch,detalle=ronda(n,a)
        if not ok:
            print('Primera base fija que detecta el compuesto',a,'→',*ch,detalle)
            break
    else:print('Pasó las doce bases fijas. Primalidad confirmada en este rango.')
if __name__=='__main__':
    import sys
    args=sys.argv[1:]
    if len(args)==4:
        imprimir(int(args[0]),tuple(LETRA[x] if x in LETRA else int(x) for x in args[1:]))
    elif len(args)==1:
        n=int(args[0])
        fs=formas(n)
        if fs:
            print('Ternas distintas sin orden',len(fs))
            imprimir(*fs[0])
        else:print(n, 'primo' if exacto(n) else 'no primo','· sin representación con k positivo y tres letras.')
    elif not args:
        for k in (2,4):imprimir(k,(9,20,100))
    else:raise SystemExit('Uso: python3 primalidad.py [n] o python3 primalidad.py k a b c')
