from math import gcd,isqrt,lcm
from pathlib import Path

def peso(r):
    return sum(c!='0' for c in str(r))
def numero(L,r=3):
    return 400*(L-peso(r))+r
R=[r for r in range(400) if gcd(400,r)==1]
D={r:400*peso(r)-r for r in R}
M=lcm(*(d for r,d in D.items() if r!=3))
L0=6*M
N0=numero(L0)
B=1091
TAM=2048

def primos(b):
    v=bytearray([1])*(b+1)
    for p in range(2,isqrt(b)+1):
        if v[p]:v[p*p::p]=bytes(1+(b-p*p)//p)
    return [i for i in range(2,b+1)if v[i]]

def clases(paso,limite):
    # Se marcan de una vez los índices j que hacen múltiplo a N0+400*paso*j.
    a=400*paso
    for p in primos(limite):
        if a%p==0:
            assert N0%p!=0
            continue
        yield p,(-N0*pow(a,-1,p))%p

def cribar(paso,limite,inicio,tamano):
    vivos=bytearray([1])*tamano
    for p,r in clases(paso,limite):
        j=(r-inicio)%p
        if j<tamano:vivos[j::p]=bytes(1+(tamano-j-1)//p)
    return vivos

def sobrevivientes(paso,limite):
    inicio=1
    while True:
        marcas=cribar(paso,limite,inicio,TAM)
        i=marcas.find(1)
        while i!=-1:
            yield inicio+i
            i=marcas.find(1,i+1)
        inicio+=TAM

if __name__=='__main__':
    previo=Path('origen.txt').read_text()
    assert str(M) in previo and str(L0) in previo and str(N0) in previo
    lista=[]
    for etiqueta,paso in [('A',1),('B',M)]:
        j=next(sobrevivientes(paso,B))
        lista.append(f'{etiqueta} {j}')
        print(etiqueta,'salto en la secuencia',j,'piso', 'L0+'+str(j) if paso==1 else str(6+j)+'M')
    Path('propuesta.txt').write_text('\n'.join(lista)+'\n')
