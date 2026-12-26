import csv,itertools,math,statistics
from pathlib import Path
from forma import *
def leer(x):
 with open(x+'.csv') as f:return list(csv.DictReader(f))
def bs(s):return tuple(map(int,s['bases'].split()))
def cubren(s,g):
 return all(len({(b+r)%p for b in s for r in R})<p for p in primos(4*g) if p not in (2,5))
def chequear():
 assert __debug__
 for g in (4,5,6):
    todos=set(itertools.chain.from_iterable(itertools.combinations(row,g) for row in filas(21)))
    val={b for b in todos if cubren(b,g)}
    assert val==set(tuple(map(int,v.split())) for v in Path(f'bases{g}.txt').read_text().splitlines())
    for x,lo,hi in {4:[('cuatro_01',1,20*10**12),('espejo/simetricas',20*10**12+1,10**15)],5:[('cinco',1,10**14),('cinco_extra',10**14+1,10**15)],6:[('seis',1,10**15)]}[g]:
        r=leer(x)
        vista=val if not x.startswith('espejo') else {s for s in val if s[0]+s[3]==s[1]+s[2]}
        assert {bs(a) for a in r}==vista and len(vista)==len(r)
        assert all(int(a['inicio'])==lo and int(a['fin'])==hi for a in r)
        assert all(int(a['pasan163'])>=int(a['pasan397'])>=int(a['pasan997'])>=int(a['cantidad']) for a in r)
        assert all(len(a['k'].split())==int(a['cantidad']) for a in r)
        hallados=[(bs(a),int(k)) for a in r for k in a['k'].split()]
        assert hallados==([((20,140,260,470),3215009637779)] if x=='cuatro_01' else [])
        print(g,'grupos,',len(vista),'combinaciones,',lo,'a',hi,'soluciones:',hallados)
 a=leer('cuatro_01');b=leer('cruce')
 for key in ('fin','pasan397','cantidad','k'):
    assert {bs(x):x[key].strip() for x in a}=={bs(x):x[key].strip() for x in b}
 print('Recuento por cuaterna tras el divisor 397 y todas las soluciones verificados por segunda criba.')
 assert Path('frecuencias.csv').read_bytes()==Path('frecuencias_control.csv').read_bytes()
 for k in (1,2,39,3215009637779):
    row=leer('fila_'+str(k))
    assert len(row)==len(S)
    for s,line in zip(S,row):
        n=400*k+s
        assert n==int(line['numero']) and sum({a:b for b,a in A.items()}[l] for l in line['ejemplo'].split())==s
        if line['estado']=='compuesto':
            d=int(line['divisor'])
            assert 1<d<n and n%d==0
        else: assert not line['divisor']
    ps={int(r['sufijo']) for r in row if r['estado']=='primo'}
    assert len(ps)=={1:80,2:79,39:57,3215009637779:30}[k]
    print(k,'primos',len(ps),'grupos',[b for b in B if all(b+r in ps for r in R)])
 r=leer('dieciseis')
 assert len(r)==16 and all(x['estado']=='primo' for x in r)
 assert {int(x['numero']) for x in r}=={3215009637779*400+b+z for b in (20,140,260,470) for z in R}
 for r in leer('espejo1050'):
    x,y=int(r['menor']),int(r['mayor'])
    assert x+y==2100 and all(x%d and y%d for d in range(2,math.isqrt(y)+1))
 print('Datos consistentes.')
if __name__=='__main__':chequear()
