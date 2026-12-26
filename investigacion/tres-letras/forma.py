import math,itertools,csv,collections
A=dict(zip([*range(1,10),*range(10,101,10),200,300,400],'אבגדהוזחטיכלמנסעפצקרשת'))
R=(1,3,7,9)
D=collections.defaultdict(list)
for abc in itertools.combinations_with_replacement(A,3):D[sum(abc)].append(abc)
S=sorted(s for s in D if math.gcd(s,10)==1)
B=sorted(s-1 for s in S if all(s-1+r in S for r in R))
def filas(M=3003,bases=B):
 return [tuple(b for b in bases if all(math.gcd(400*k+b+r,M)==1 for r in R)) for k in range(M)]
def grupos(g):
 return sorted(set(s for q in filas() for s in itertools.combinations(q,g) if all(len({(b+r)%p for b in s for r in R})<p for p in (17,19,23))))
def primos(lim):
 v=bytearray([1])*(lim+1)
 for p in range(2, math.isqrt(lim)+1):
  if v[p]: v[p*p::p]=bytes(1+(lim-p*p)//p)
 return [p for p in range(2,lim+1) if v[p]]
if __name__=='__main__':
 print(len(D),len(S),len(B))
 for m in (21,231,3003):
  print(m,collections.Counter(map(len,filas(m))))
 for g in range(3,7):
  gg=grupos(g)
  print(g,len(gg))
  with open(f'bases{g}.txt','w') as f:
   for s in gg:print(*s,file=f)
