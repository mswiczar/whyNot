"""Cruzar las dos búsquedas, calcular todos los candidatos y volver a verificar cada primo."""
import csv, math, io, itertools, subprocess
from pathlib import Path
assert __debug__
cap=20_000_000_000_000
alf=dict(zip([*range(1,10),*range(10,101,10),200,300,400],'אבגדהוזחטיכלמנסעפצקרשת'))
R=(1,3,7,9)
post={a+b for a,b in itertools.combinations_with_replacement(alf,2) if math.gcd(a+b,10)==1}
bases=sorted(x-1 for x in post if all(x-1+r in post for r in R))
assert bases==[*range(10,101,10),200,300,400] and len(post)==55
mod={k:tuple(b for b in bases if all(math.gcd(400*k+b+r,21)==1 for r in R)) for k in range(21)}
with open("modulo21.csv",'w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['k_mod_21','bases','cantidad'])
    for i,b in mod.items():w.writerow([i,' '.join(map(str,b)),len(b)])
assert max(map(len,mod.values()))==3
t=[(r,b) for r,b in mod.items() if len(b)==3]
assert t==[(0,(10,100,400)),(4,(60,90,300)),(15,(70,100,400))]
def leer(f):
    return [line.split() for line in Path(f+'.txt').read_text().splitlines()]
def campo(ls,tag):
    return [int(r[r.index(tag)+1]) for r in ls if tag in r]
def guardar(nombre,nombres,filas):
    with open(nombre+'.csv','w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(nombres)
        w.writerows(filas)
gks=[]; stats=[]; todo=[]
for g,(res,bs) in enumerate(t,1):
    principal=leer(f'busqueda{g}')
    resto=leer(f'continuacion{g}')
    ver=leer(f'barrido{g}')
    corto=leer(f'contraste{g}')
    antes=leer(f'antes{g}')
    parcial=principal+resto
    partes=[]
    for lin in parcial:
        if lin[0]=='familia':
            partes.append([int(lin[lin.index('inicio')+1]),0,0])
        elif lin[0]=='hasta':
            partes[-1][1]=int(lin[1])
            partes[-1][2]=int(lin[lin.index('pasan397')+1])
    assert partes[0][0]==1 and partes[-1][1]==cap
    assert all(i[1]+1==j[0] for i,j in zip(partes,partes[1:]))
    pasan=sum(p[2] for p in partes)
    assert pasan==campo(ver,'pasan397')[-1]
    ks=sorted(campo(parcial,'acierto'))
    assert ks==sorted(campo(ver,'grupo')) and len(ks)==len(set(ks))
    assert ks[0]==campo(principal,'primero')[0]==campo(corto,'grupo')[0]
    assert campo(antes,'hasta')[-1]+1==ks[0] and not campo(antes,'acierto')
    assert campo(corto,'pasan397')[0]==campo(antes,'pasan397')[-1]+1
    assert all(1<=k<=cap and k%21==res for k in ks)
    teorico=math.prod(p-len({(b+r)%p for b in bs for r in R}) for p in (3,7,11,13,17,19,23,29))
    assert teorico==campo(principal,'residuos')[0]
    print('Coincidencia en familia',g,'hasta',cap,'sobrevivientes hasta 397',pasan,'soluciones',ks)
    stats.append([g,*bs,res,teorico,pasan,len(ks),ks[0]])
    gks.append(ks)
    todo.extend((k,g) for k in ks)
guardar('familias',['familia','b1','b2','b3','resto_21','residuos_periodo','pasan_397','cantidad','primer_k'],stats)
comprobados={}
for i in range(max(map(len,gks))):
    cli=['./verificar12']+[str(ks[i%len(ks)]) for ks in gks]
    v=subprocess.run(cli,check=True,capture_output=True,text=True)
    if i==0:assert v.stdout==Path('primos.csv').read_text()
    for row in csv.DictReader(io.StringIO(v.stdout)):
        g,k,b,r,n=[int(row[key]) for key in ('familia','k','base','final','numero')]
        assert row['estado']=='primo' and n==400*k+b+r
        comprobados[k,b,r]=n
todo.sort()
datos=[]; lista=[]
for i,(k,g) in enumerate(todo,1):
    bs=t[g-1][1]
    assert len({comprobados[k,b,r] for b in bs for r in R})==12
    lista.append([i,g,k,*bs,400*k,400*k+bs[-1]+9])
    for b in bs:
        for r in R:
            n=comprobados[k,b,r]
            datos.append([i,g,k,b,alf[b],r,alf[r],n,math.isqrt(n),'primo'])
assert len({u[7] for u in datos})==len(datos)==len(comprobados)
guardar('casos',['orden','familia','k','base_1','base_2','base_3','valor_prefijo','mayor'],lista)
guardar('todos_los_primos',['caso','familia','k','base','letra_base','final','letra_final','numero','raiz_entera','estado'],datos)
print(len(lista),'prefijos y',len(datos),'primos distintos comprobados por división exacta.')
