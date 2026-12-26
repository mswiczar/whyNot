"""Compara tres clasificadores exactos de los mismos 215 números con referencia independiente."""
import csv,itertools,math,platform,time,statistics
from primalidad import *
def construir(lim):
    # Índice i representa 2i+1
    v=bytearray([1])*((lim+1)//2)
    v[0]=0
    for p in range(3,math.isqrt(lim)+1,2):
        if v[p//2]:
            i=(p*p)//2
            v[i::p]=bytes(1+(len(v)-1-i)//p)
    return [2*i+1 for i,b in enumerate(v) if b and i!=2]
def main():
    k=3215009637779
    with open('fila_grande.csv')as f: rows=list(csv.DictReader(f))
    casos=[(int(t['numero']),tuple(LETRA[x] for x in t['ejemplo'].split())) for t in rows]
    assert len(casos)==215 and all(400*k+sum(t)==n for n,t in casos)
    assert all(gcd(n,10)==1 for n,t in casos)
    real=[t['estado']=='primo' for t in rows]
    assert sum(real)==30
    lim=math.isqrt(max(n for n,t in casos))
    t0=time.perf_counter_ns()
    ps=construir(lim)
    armado=(time.perf_counter_ns()-t0)/1e6
    print('Entorno',platform.python_version(),platform.system(),platform.machine())
    print('k',k,'números',len(casos),'primos',sum(real),'raíz máxima',lim,'divisores en tabla',len(ps),'preparación una vez (ms)',armado,flush=True)
    def div(n,t):
        u=math.isqrt(n)
        for p in ps:
            if p>u:return True
            if n%p==0:return False
        return True
    def mr(n,t):return exacto(n)
    def filtro(n,t):return una_vuelta(n,t) and exacto(n)
    def letras(n,t):return fuerte(n,sorted(set(t)-{1})) and exacto(n)
    def ejecutar(fn):
        t0=time.perf_counter_ns()
        sal=[fn(n,t) for n,t in casos]
        dt=time.perf_counter_ns()-t0
        assert sal==real
        return dt
    data=[]
    for j in range(4):
        ns=ejecutar(div)
        if j:data.append(('division',j,ns))
        print('división',j,round(ns/1e6,3),'ms',flush=True)
    for j in range(-6,102):
        for m in list(itertools.permutations([mr,filtro,letras]))[j%6]:
            ns=ejecutar(m)
            if j>=0:data.append((m.__name__,j+1,ns))
    with open('mediciones.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['metodo','ronda','ns']);w.writerows(data)
    with open('tiempos.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['metodo','rondas','q25_ms','mediana_ms','q75_ms'])
        for m in ['division','mr','filtro','letras']:
            xs=[dt/1e6 for method,j,dt in data if m==method]
            q=statistics.quantiles(xs,n=4,method='inclusive')
            w.writerow([m,len(xs),*q]);print(m,len(xs),*q)
if __name__=='__main__':main()
