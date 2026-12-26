"""Validación independiente de los recuentos y del ejemplo de las cinco ternas.
Se usa la implementación del ensayo anterior, y una criba de enteros segmentada.
"""
from primalidad import formas, V, fuerte, exacto, ronda
import csv,math,collections
from pathlib import Path
def leer(nombre):
    with open(nombre+'.csv') as f:return list(csv.DictReader(f))
def escribir(nombre,cols,rows):
    with open(nombre+'.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(cols);w.writerows(rows)
def criba(inf,sup,ps):
    v=bytearray([1])*(sup-inf+1)
    for p in ps:
        x=max(p*p-inf,(-inf)%p)
        if x<len(v):v[x::p]=bytes(1+(len(v)-1-x)//p)
    return v
def clases(fs):
    vals=sorted({a for _,t in fs for a in t if a!=1})
    n1=sum(1 in t for _,t in fs)
    if len(fs)==1 and n1: assert len(vals)<3
    else: assert len(vals)>=3
    nombres=['total',('unica_' if len(fs)==1 else 'varias_')+('con_alef' if n1 else 'sin_alef'),
             'nunca_alef' if n1==0 else 'siempre_alef' if n1==len(fs) else 'a_veces_alef',
             'bases_'+(str(len(vals)) if len(vals)<3 else '3_o_mas')]
    if len(fs)==1:
        a,b,c=fs[0][1]
        if a<10 and b%10==0 and c%10==0:nombres.append('unidad_'+str(a))
    return nombres,vals
def controles():
    cs=leer('casos')
    r={(int(t['tramo']),t['clase']):t for t in leer('resultados')}
    fallos=leer('fallos_todas')
    assert [int(x['n']) for x in cs if x['tramo']=='1']==[int(x['n']) for x in fallos]
    ps=[i for i in range(2,10001) if all(i%d for d in range(2,math.isqrt(i)+1))]
    residuos=[s for s in range(400) if math.gcd(400,s)==1]
    forma={s:clases(formas(1600+s)) for s in residuos}
    for t,lo,hi in [(1,403,1000000),(2,1000001,100000000)]:
        total=collections.Counter();prim=collections.Counter()
        for inf in range(lo,hi+1,1000000):
            sup=min(hi,inf+999999)
            v=criba(inf,sup,ps)
            if inf<1209:
                for z in range(inf,1209):
                    if z%400 not in forma:continue
                    for tag in clases(formas(z))[0]:
                        total[tag]+=1;prim[tag]+=v[z-inf]
            a=max(inf,1209)
            for s in residuos:
                i=a-inf+(s-a)%400
                vv=v[i::400]
                m=vv.count(1)
                for tag in forma[s][0]:
                    total[tag]+=len(vv);prim[tag]+=m
        for (u,name),row in r.items():
            if u!=t:continue
            assert total[name]==int(row['enteros']) and prim[name]==int(row['primos'])
            assert total[name]-prim[name]==int(row['compuestos'])
        print('Tramo',t,'recuentos por categoría comprobados.',total['total'],'enteros,',prim['total'],'primos.')
    muestras=[];certificados=[]
    for row in cs:
        n=int(row['n']); fs=formas(n); tags,vals=clases(fs)
        assert len(fs)==int(row['formas']) and all(1 in t for k,t in fs)
        assert vals==list(map(int,row['bases'].split()))
        assert not exacto(n) and fuerte(n,vals)
        assert any(n%p==0 for p in ps if p*p<=n)
        f2=pow(2,n-1,n)
        assert (f2==1)==bool(int(row['pasa_fermat2']))
        for k,t in fs:
            assert 400*k+sum(t)==n
            muestras.append([n,k,*t,' '.join(V[a] for a in t)])
        certificados.append([n,f2,int(f2!=1),int(not ronda(n,2)[0]),int(exacto(n))])
    assert len(cs)==12 and sum(x[2] for x in certificados[:5])==5 and sum(x[2] for x in certificados[5:])==3
    assert formas(641)==[(1,(1,40,200))] and formas(11041)==[(27,(1,40,200))]
    assert exacto(641) and not exacto(11041)
    out=[]
    for n,p,q in [(403,13,31),(11041,61,181),(97921,181,541),(188191,307,613),(416641,373,1117)]:
        assert p*q==n and exacto(p) and exacto(q)
        k,t=formas(n)[0]
        for a in sorted(set(t)|{2}):
            f,b,reason=ronda(n,a)
            assert f==(a!=2)
            assert (pow(a,n-1,n)==1)==(a!=2)
            if n!=403:
                assert (q-1)%(p-1)==0
                assert pow(a,n-1,q)==pow(a,p-1,q)
                assert (pow(a,p-1,q)==1)==(a!=2)
            out.append([n,p,q,k,a,V[a],pow(a,n-1,n),pow(a,p-1,q),int(f),' '.join(map(str,b))])
    escribir('escrituras',['n','k','a','b','c','letras'],muestras)
    escribir('restos',['n','resto_fermat_2','detectado_por_fermat_2','detectado_por_prueba_fuerte_2','es_primo'],certificados)
    escribir('cinco',['n','p','q','k','base','letra','resto_fermat','potencia_p_menos_1_mod_q','pasa_prueba_fuerte','cadena'],out)
    print('Doce casos validados. Se reprodujeron las cinco excepciones originales y los cinco restos de base 2.')
    print('En los siete compuestos nuevos fallan como detectores Fermat base 2 en',sum(x[2]==0 for x in certificados[5:]),'casos y la prueba fuerte base 2 en',sum(x[3]==0 for x in certificados[5:]),'casos.')
if __name__=='__main__':
    assert __debug__
    controles()
