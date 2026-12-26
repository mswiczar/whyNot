"""Mismos 22 valores que la guematría aditiva del proyecto."""
from forma import *
def exportar(archivo,cols,filas):
 with open(archivo+'.csv','w',newline='') as f:
  w=csv.writer(f,lineterminator='\n')
  w.writerow(cols);w.writerows(filas)
def tres(s):
 return min(D[s],key=lambda v:(v.count(400),sum(x<10 for x in v),-max(v)))
def letras(t):return ' '.join(A[v] for v in t)
def par(b):
 return min((t for t in itertools.combinations_with_replacement(A,2) if sum(t)==b),key=lambda t:(400 in t,t[0]))
def limite():
 # Para cada divisor p la clase prohibida es -400*k módulo p.
 # Al buscar al menos 98, ninguna rama que tenga menos puede recuperarse.
 full=(1<<len(S))-1
 activos={full}
 for p in (3,7,11,13,17,19,23,29,31,37):
  quita=[full-sum(1<<i for i,s in enumerate(S) if s%p==r) for r in range(p)]
  nuevos={m&z for m in activos for z in quita}
  activos={m for m in nuevos if bin(m).count('1')>=98}
  print('Filtro individual',p,'conjuntos de al menos 98',len(activos),'máximo',max(bin(m).count('1') for m in activos))
 assert max(bin(m).count('1') for m in activos)==98
 for mask in sorted(activos):
  s=[v for i,v in enumerate(S) if mask>>i&1]
  if all(len({x%p for x in s})<p for p in primos(98)):
   assert len(s)==98
   exportar('admisibles98',['sufijo'],((v,) for v in s))
   return
 raise AssertionError('Sin ejemplo admisible')
def teoria():
 print('Combinaciones',sum(map(len,D.values())),'sumas',len(D),'sufijos',len(S),'bases',len(B))
 assert len(S)==215 and S==[3,7,9]+[b+r for b in B for r in R]
 assert B==[*range(10,501,10),600,700,800] and len(set(s%400 for s in S))==160
 assert set(range(1,400,2))-{s for s in S if s<400}=={1,*range(5,400,10)}
 exportar('sufijos',['suma','triples_sin_orden','ejemplo','valores'],((s,len(D[s]),letras(tres(s)),' '.join(map(str,tres(s)))) for s in S))
 exportar('bases',['base','primer_valor','segundo_valor','letras'],((s,*par(s),letras(par(s))) for s in B))
 for m in (21,231,3003):
  w=filas(m)
  print('Distribución módulo',m,collections.Counter(map(len,w)))
 w=filas()
 exportar('filtro3003',['resto','cantidad','bases'],((i,len(x),' '.join(map(str,x))) for i,x in enumerate(w)))
 assert max(map(len,w))==6
 sin_tav={a+b for a,b in itertools.combinations_with_replacement(list(A)[:-1],2) if (a+b)%10==0}
 for g in [4,5,6]:
  gs=grupos(g)
  print('Cuartetos',g,'admisibles',len(gs),'sin tav',sum(set(x)<=sin_tav for x in gs),'sin acarreo',sum(max(x)<400 for x in gs))
 k=3215009637779
 print('Bases para el ejemplo de 16')
 for p in (3,7,11,13,17,19,23):
  v=[b for b in B if all((400*k+b+r)%d for r in R for d in primos(p))]
  print('hasta',p,v)
 print('Imágenes de las bases',[(s,par(s),letras(par(s)))for s in v])
 assert v==[20,140,260,470]
 limite()
def censo():
 # Criba continua sobre intervalos de números en lugar de progresiones.
 stop=1000000; tam=10000; ps=primos(math.isqrt(400*stop+809))
 gh=collections.Counter(); hh=collections.Counter(); primeros={}; record=0; rec_k=0
 unicos=[]
 for ini in range(1,stop+1,tam):
    lo=400*ini
    n=400*(tam-1)+810
    flags=bytearray([1])*n
    for p in ps:
       if p*p>lo+n-1:break
       i=max(p*p-lo,(-lo)%p)
       if i<n:flags[i::p]=bytes(1+(n-i-1)//p)
    ver={s:flags[s:s+tam*400:400] for s in S}
    cuantos=list(map(sum,zip(*ver.values())))
    hh.update(cuantos)
    if max(cuantos)>record:
        record=max(cuantos); rec_k=ini+cuantos.index(record)
    q=[[] for _ in range(tam)]
    for b in B:
        a,c,d,e=[ver[b+r] for r in R]
        for i,z in enumerate(a):
           if z and c[i] and d[i] and e[i]:q[i].append(b)
    for i,t in enumerate(q):
        gh[len(t)]+=1
        primeros.setdefault(len(t),(i+ini,t))
        if len(t)>=2:unicos.append((i+ini,len(t),' '.join(map(str,t))))
 print('Primer millón, cantidad de cuartetos',gh,primeros)
 print('Récord individual',record,'en',rec_k,'veces',hh[record])
 print('Total apariciones de primos',sum(n*x for n,x in hh.items()))
 exportar('frecuencias',['primos_individuales','filas'],sorted(hh.items()))
 exportar('varios',['k','cantidad','bases'],unicos)
 assert sum(gh.values())==stop==sum(hh.values()) and gh[3]==2 and record==80 and rec_k==1
def ejemplos():
 import subprocess
 for k in (1,2,39,3215009637779):
    r=subprocess.run(['./comprobar',str(k),*map(str,B)],capture_output=True,text=True)
    assert r.returncode in (0,1)
    datos={int(t['base'])+int(t['final']):int(t['divisor']) for t in csv.DictReader(r.stdout.splitlines())}
    for s in (3,7,9):
        numero=400*k+s
        datos[s]=next((p for p in range(3,math.isqrt(numero)+1,2) if numero%p==0),0)
    assert sorted(datos)==S
    ls=[s for s,d in datos.items() if not d]
    pares=collections.Counter((s+t)//2 for s,t in itertools.combinations(ls,2))
    g=[b for b in B if all(b+r in ls for r in R)]
    print('k',k,'primos',len(ls),'cuartetos',g,'mejores centros',[(400*k+c,h) for c,h in pares.most_common(3)])
    exportar(f'fila_{k}',['sufijo','ejemplo','numero','estado','divisor'],((s,letras(tres(s)),400*k+s,'compuesto' if datos[s] else 'primo',datos[s] or '') for s in S))
    for b in g:
        assert all(400*k+b+r in [400*k+s for s in ls] for r in R)
    if k==2:
        assert pares[250]==max(pares.values())==23
        exportar('espejo1050',['centro','distancia','menor','letras_menor','mayor','letras_mayor'],((1050,250-s,800+s,letras(tres(s)),800+t,letras(tres(t)))for s,t in itertools.combinations(sorted(ls),2)if s+t==500))
    if k==1:
        assert pares[230]==pares[260]==22
        exportar('pares',['centro','distancia','menor','mayor'],((400+c,c-s,400+s,400+t)for c in [230,260]for s,t in itertools.combinations(sorted(ls),2)if s+t==2*c))
if __name__=='__main__':teoria();ejemplos();censo()
