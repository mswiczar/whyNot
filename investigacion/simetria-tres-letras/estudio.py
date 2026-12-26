"""Verificación exhaustiva sobre enteros distintos, sin repetir ternas ni acarreos."""
from primalidad import *
import math,csv
from pathlib import Path
from collections import defaultdict
def guardar(p,head,rows):
    with open(p+'.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(head);w.writerows(rows)
def criba(L):
    datos=bytearray([1])*(L+1)
    datos[0]=datos[1]=0
    for i in range(2,math.isqrt(L)+1):
        if datos[i]:datos[i*i::i]=bytes((L-i*i)//i+1)
    return datos
def abc(t):
    return ' '.join(V[x] for x in t)
def orden(t):
    return sum(t), -len(set(t)-{1}), t
def tabla(n,ls):
    candidatas=sorted([t for t in ls if n-sum(t)>=400],key=orden)
    t=candidatas[0]
    bases=sorted(set(t)-{1})
    todas=sorted({v for u in candidatas for v in u if v>1})
    A=prod(pasos(t))
    B=math.lcm(*(p for u in candidatas for p in pasos(u)))
    return t,bases,todas,A,B
def main():
    L=1_000_000
    truth=criba(L)
    d=defaultdict(list)
    suf=set()
    for t in TRIPLES:
        if gcd(sum(t),400)==1:
            d[sum(t)%400].append(t)
            suf.add(sum(t))
    assert len(d)==160 and len(suf)==215
    print('Sumas coprimas, ternas admisibles, clases',len(suf),sum(map(len,d.values())),len(d))
    casos=[]
    for s in sorted(suf):
        i=next(k for k in range(1,9) if truth[400*k+s])
        j=next(k for k in range(1,9) if not truth[400*k+s])
        casos.append([s,abc(min((t for t in TRIPLES if sum(t)==s),key=orden)),i,i*400+s,j,j*400+s])
    guardar('sufijos',['suma','ejemplo','k_primo','primo','k_compuesto','compuesto'],casos)
    print('Sumas con ambos estados hasta k=1..8',[sum(max(a[2],a[4])<=k for a in casos)for k in range(1,9)])
    print('Últimas', [a for a in casos if max(a[2],a[4])==8])
    print('Ternas totalmente idénticas 929 y 1729')
    fs=[]
    for n in (929,1729):
        for k,t in formas(n):fs.append([n,k,*t,abc(t)])
    guardar('formas',['n','k','a','b','c','letras'],fs)
    assert {x[1] for x in formas(929)}=={x[1] for x in formas(1729)} and len(fs)==10
    for a in fs:print(*a)
    for n in (929,1729):
        t=(9,20,100)
        assert una_vuelta(n,t)
        assert all(pow(p,n,n)==p for p in pasos(t))
        print(n,'base 20',ronda(n,20),'coeficiente binomial 7 mod n',math.comb(n,7)%n)
    # Al llegar a 1209 todos los sufijos admisibles caben porque el mayor es 809.
    lt={r:tabla(1600+r,l)for r,l in d.items()}
    nombres=('saltos_una','saltos_todas','fermat_suma','fermat_tres','fuerte_tres','fuerte_todas','fuerte_fijas_mismo_numero','fuerte_12','combinado')
    rec={nom:[0,0,0,0] for nom in nombres}
    n_total=n_primos=0
    err=defaultdict(list)
    distintas=0
    for n in range(403,L+1,2):
        if n%5==0:continue
        r=n%400
        t,bs,todas,pa,pb=lt[r] if n>=1209 else tabla(n,d[r])
        k=(n-sum(t))//400
        pr=bool(truth[n]);n_total+=1;n_primos+=pr
        a=gcd(n,pa)==1
        b=gcd(n,pb)==1
        c=pow(sum(t),n,n)==sum(t)
        e=all(pow(x,n,n)==x for x in bs)
        f=fuerte(n,bs)
        g=f and fuerte(n,(x for x in todas if x not in bs))
        h=fuerte(n,BASES[:len(bs)])
        m=exacto(n)
        j=desde_letras(k,t)
        assert pr==m==j
        for name,pasa_ in zip(nombres,(a,b,c,e,f,g,h,m,j)):
            rec[name][2*int(pr)+int(pasa_)]+=1
            if pasa_ and not pr and len(err[name])<12 and (name not in ('fuerte_tres','fuerte_todas') or len(bs)==3):
                err[name].append((n,k,*t,abc(t)))
        if not pr and f and len(bs)==3:distintas+=1
    print('Total, primos, compuestos',n_total,n_primos,n_total-n_primos)
    print('Orden: compuestos detectados, compuestos que pasan, primos rechazados, primos conservados.')
    for name,v in rec.items():
        assert v[2]==0
        print(name,*v,'det.%',round(100*v[0]/(n_total-n_primos),5),'ejemplo',err[name][:1])
    print('Compuestos que pasan la prueba fuerte con tres valores distintos mayores que 1',distintas)
    guardar('resultados',['prueba','compuestos_detectados','compuestos_que_pasan','primos_rechazados','primos_conservados'],([m,*q] for m,q in rec.items()))
    guardar('ejemplos',['prueba','compuesto','k','a','b','c','letras'],([m,*x] for m in nombres for x in err[m]))
    for nom,field in [('fila_grande.csv','numero'),('siete_grupos.csv','numero')]:
        rows=list(csv.DictReader(open(nom)))
        for obs in rows:
            n=int(obs[field]);f=formas(n)
            assert f and exacto(n)==(obs['estado']=='primo')
            assert all(desde_letras(k,t)==exacto(n) for k,t in f)
        print(nom,len(rows),'números comprobados en cada escritura, primos',sum(x['estado']=='primo' for x in rows))
    # El resultado del clasificador de letras debe respetar el orden de los sumandos.
    for t in TRIPLES:
        for k in (1,2,3,4,8):
            for a in set(__import__('itertools').permutations(t)):
                assert desde_letras(k,a)==truth[400*k+sum(a)]
    print('Se verificaron todas las permutaciones de las 2.024 ternas para cinco prefijos.')
if __name__=='__main__':main()
