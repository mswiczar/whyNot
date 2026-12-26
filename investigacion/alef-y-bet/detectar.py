"""Un resto de Fermat para descartar y una decisión exacta para 0 <= n < 2**64."""
from primalidad import LIMIT,exacto
def decidir(n):
    if type(n)!=int or not 0<=n<LIMIT:raise ValueError('Se requiere un entero entre 0 y 2^64 - 1.')
    if n<2:return ('ni primo ni compuesto',None)
    if n==2:return ('primo',None)
    if n%2==0:return ('compuesto',None)
    resto=pow(2,n-1,n)
    if resto!=1:return ('compuesto',resto)
    return ('primo' if exacto(n) else 'compuesto',resto)
if __name__=='__main__':
    import sys
    for s in sys.argv[1:] or ['403','11041','97921','188191','416641','641','1907851']:
        n=int(s)
        veredicto,r=decidir(n)
        nota='directo' if r is None else ('confirmado con Miller–Rabin' if r==1 else 'descartado por Fermat')
        print(n,veredicto,'· resto base 2',r if r is not None else '—','·',nota)
