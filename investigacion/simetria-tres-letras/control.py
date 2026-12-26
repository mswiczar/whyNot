from primalidad import *
from estudio import criba,guardar,tabla,abc
import csv,statistics,itertools,time
from collections import defaultdict
def ensayar():
    previo=list(csv.DictReader(open('fila_grande.csv')))
    casos=[(int(t['numero']),tuple(LETRA[x] for x in t['ejemplo'].split())) for t in previo]
    ref=[t['estado']=='primo' for t in previo]
    def mr(n,t):return exacto(n)
    def geometria(n,t):return una_vuelta(n,t) and exacto(n)
    def clasico(n,t):return gcd(n,3003)==1 and exacto(n)
    def potencias(n,t):return fuerte(n,sorted(set(t)-{1})) and exacto(n)
    fns=[mr,geometria,clasico,potencias]
    orden=list(itertools.permutations(fns))
    mt=[]
    for j in range(-24,120):
        for i,fn in enumerate(orden[j%24]):
            t=time.perf_counter_ns()
            z=[fn(n,t) for n,t in casos]
            dt=time.perf_counter_ns()-t
            assert z==ref
            if j>=0:mt.append([fn.__name__,j,i,dt])
    guardar('control_mediciones',['metodo','ronda','posicion','ns'],mt)
    print('Fila grande con 215 sumas, compuestos detectados por saltos',sum(not una_vuelta(n,t) for n,t in casos),'por MCD con 3003',sum(gcd(n,3003)>1 for n,t in casos))
    for fn in fns:
        vs=[dt/1e6 for nom,_,_,dt in mt if nom==fn.__name__]
        print(fn.__name__,len(vs),statistics.quantiles(vs,n=4,method='inclusive'))
def complemento():
    d=defaultdict(list)
    for t in TRIPLES:
        if gcd(sum(t),400)==1:
            d[sum(t)%400].append(t)
    lim=10**6;truth=criba(lim)
    lt={r:tabla(1600+r,l)for r,l in d.items()}
    falla=[];cc=defaultdict(int)
    for n in range(403,lim+1,2):
        if n%5==0 or truth[n]:continue
        r=n%400
        t,bs,todas,pa,pb=lt[r] if n>=1209 else tabla(n,d[r])
        k=(n-sum(t))//400
        v=[];cc['compuestos']+=1
        if gcd(n,3003)>1:cc['detectados_MCD_3003']+=1
        if fuerte(n,(2,3,5)):cc['pasan_235']+=1
        if fuerte(n,bs):
            cc['pasan_tres']+=1
            cc['bases_distintas_'+str(len(bs))]+=1
            if fuerte(n,todas):
                cc['pasan_todas']+=1
                falla.append([n,k,abc(t),' '.join(map(str,todas))])
            if fuerte(n,sorted(pasos(t)-{1})):cc['pasan_siete_pasos']+=1
    print('Controles complementarios',dict(cc))
    print('Compuestos que pasan con todas las letras de todas las formas',falla)
    guardar('fallos_todas',['n','k','ejemplo','bases_no_triviales'],falla)
if __name__=='__main__':ensayar();complemento()
