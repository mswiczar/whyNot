from proponer import *
import csv, hashlib, time, flint
from flint import fmpz
def registrar(path,filas):
    with open(path+'.csv','w',newline='',encoding='utf8') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerows(filas)

def revisar_piso(L,especial=False):
    # Guímel ya se verificó. En los múltiplos de M, la eliminación de
    # los otros 159 candidatos es inmediata por su déficit.
    resultados=[]
    for r in range(400):
        if r==3:continue
        n=numero(L,r)
        if r not in D:reason=gcd(r,10)
        elif especial:reason=D[r]
        else:reason=next((p for p in PP if n%p==0),None)
        if reason:
            assert n%reason==0 and 1<reason<n
        elif fmpz(n).is_prime()==1:
            resultados.append((r,n,'primo',''))
            return resultados
        else:
            reason='Fermat 2' if pow(2,n-1,n)!=1 else 'FLINT'
        resultados.append((r,n,'compuesto',reason))
    return resultados

def corrida(etiqueta,paso,apuesta):
    tiempo=time.perf_counter()
    evaluadas=[]
    primeros=[]
    detalle=[['j','piso','r','numero','estado','prueba_compuesto']]
    for j in sobrevivientes(paso,B):
        L=L0+paso*j
        n=numero(L)
        assert n==N0+400*j*paso
        ok=int(fmpz(n).is_prime())
        assert ok in [0,1]
        evaluadas.append((j,ok))
        if ok:
            t=time.perf_counter()-tiempo
            primeros.append((j,L,n))
            print(etiqueta,'primeros',j,'cantidad de pruebas en guímel',len(evaluadas),'segundos acumulados',round(t,5),flush=True)
            otros=revisar_piso(L,paso==M)
            for fila in otros:detalle.append([j,L,*fila])
            if otros[-1][2]=='primo':
                print('También hay otro primo en r =',otros[-1][0],flush=True)
            else:
                assert len(otros)==399
                print('Guímel es el único en el piso',etiqueta,j,'segundos acumulados con control del piso',round(time.perf_counter()-tiempo,5),flush=True)
                break
    assert apuesta==evaluadas[0][0]
    print('Acierto previo',etiqueta,apuesta==primeros[0][0])
    previas=[['indice','guimel_primo','cantidad_de_digitos','testigo_compuesto']]
    for j,ok in evaluadas:
        n=N0+400*paso*j
        previas.append([j,ok,len(str(n)),'' if ok else ('Fermat 2' if pow(2,n-1,n)!=1 else 'FLINT')])
    registrar('pruebas_'+etiqueta,previas)
    registrar('pisos_'+etiqueta,detalle)
    registrar('primos_'+etiqueta,[['j','piso','primo','es_unico']]+[[j,L,n,int(i==len(primeros)-1)] for i,(j,L,n) in enumerate(primeros)])
    return primeros

if __name__=='__main__':
    assert __debug__
    for t in Path('previo.sha256').read_text().splitlines():
        h,fn=t.split()
        assert hashlib.sha256(Path(fn).read_bytes()).hexdigest()==h
    print('python-flint',flint.__version__,'FLINT',flint.__FLINT_VERSION__)
    assert fmpz(N0).is_prime()==1
    PP=primos(B)
    apuestas={t.split()[0]:int(t.split()[1])for t in Path('propuesta.txt').read_text().splitlines()}
    for a,s in [('A',1),('B',M)]:corrida(a,s,apuestas[a])
