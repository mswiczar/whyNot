"""Control independiente del intervalo, fuera del tiempo de la búsqueda.
Python 3.9+ sin paquetes para certificados de composición.
Con --flint también comprueba la primalidad de los resultados.
"""
from math import gcd,isqrt,lcm
from pathlib import Path
from csv import DictReader,writer
from argparse import ArgumentParser
from hashlib import sha256

def leer(nombre):
    with open(nombre,encoding='utf8') as f:return list(DictReader(f))

def verificar(con_flint):
    if not __debug__:raise SystemExit('No usar -O')
    for lin in Path('previo.sha256').read_text().splitlines():
        h,f=lin.split()
        assert sha256(Path(f).read_bytes()).hexdigest()==h
    texto=Path('origen.txt').read_text().splitlines()
    L0=int(next(t for t in texto if t.startswith('Piso con único primo:')).split()[-1])
    M=int(next(t for t in texto if t.startswith('M:')).split()[-1])
    N0=int(next(t for t in texto if t.startswith('Primo en guímel:')).split()[-1])
    pesos=[(r>=100)+(r//10%10>0)+(r%10>0) for r in range(400)]
    assert L0==6*M and N0==400*L0-397
    assert M==lcm(*(400*pesos[r]-r for r in range(400)if gcd(r,10)==1 and r!=3))
    ps=[i for i in range(2,1092) if all(i%v for v in range(2,isqrt(i)+1))]
    if con_flint:
        from flint import fmpz
        assert fmpz(N0).is_prime()==1
    for nom,salto in [('A',1),('B',M)]:
        casos=leer('primos_'+nom+'.csv')
        assert len(casos)==1 and int(casos[0]['es_unico'])==1
        j=int(casos[0]['j']); L=int(casos[0]['piso']); n=int(casos[0]['primo'])
        assert L==L0+salto*j and n==N0+400*salto*j and n==400*(L-1)+3
        supervivientes=[]
        salida=[]
        # Esta auditoría vuelve a mirar las posiciones omitidas para comprobar
        # los certificados. La búsqueda principal las salta por progresiones.
        for i in range(1,j):
            v=N0+400*salto*i
            p=next((d for d in ps if v%d==0),None)
            if p is not None:
                assert 1<p<v and v%p==0
                salida.append([i,'multiplo',p])
            else:
                supervivientes.append(i)
                assert pow(3,v-1,v)!=1
                salida.append([i,'Fermat',3])
        assert pow(3,n-1,n)==1
        if con_flint:assert fmpz(n).is_prime()==1
        supervivientes.append(j)
        lista=leer('pruebas_'+nom+'.csv')
        assert [int(a['indice'])for a in lista]==supervivientes
        assert [int(a['guimel_primo'])for a in lista]==[0]*(len(lista)-1)+[1]
        vecinos=leer('pisos_'+nom+'.csv')
        assert len(vecinos)==399 and {int(a['r']) for a in vecinos}==set(range(400))-{3}
        for f in vecinos:
            r=int(f['r']); valor=int(f['numero'])
            assert valor==400*(L-pesos[r])+r and int(f['piso'])==L and f['estado']=='compuesto'
            razon=f['prueba_compuesto']
            if razon.isdigit():
                d=int(razon);assert 1<d<valor and valor%d==0
            else:
                assert razon=='Fermat 2' and pow(2,valor-1,valor)!=1
        with open('descartes_'+nom+'.csv','w',newline='')as f:
            csvout=writer(f,lineterminator='\n')
            csvout.writerow(['indice','prueba','divisor_o_base']);csvout.writerows(salida)
        print(nom,'salto',j,'en su secuencia, anteriores compuestos',j-1,'por criba',j-len(lista),'por Fermat',len(lista)-1)
        print(nom,'cifras',len(str(n)),'otras 399 posiciones del piso compuestas.')
    if con_flint:print('Primalidad de origen y de ambos resultados confirmada por FLINT.')
    else:print('Control de composición completo. Para la primalidad de los resultados usar --flint.')
if __name__=='__main__':
    p=ArgumentParser()
    p.add_argument('--flint',action='store_true')
    verificar(p.parse_args().flint)
