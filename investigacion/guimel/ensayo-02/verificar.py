"""Etapa posterior. Recorre desde el piso de referencia sin leer el pronóstico."""
import csv
import hashlib
from itertools import count
from pathlib import Path

import flint
from flint import fmpz

AQUI = Path(__file__).resolve().parent


def base():
    # Reconstrucción desde la posición original aislada del estudio de 22 letras.
    datos = (AQUI.parent / 'ensayo-01' / 'origen.txt').read_text(encoding='utf8')
    M = int(next(x.split()[-1] for x in datos.splitlines() if x.startswith('M:')))
    p = 6*M + 491
    return p, 400*(p-1) + 3


def primero():
    piso, origen = base()
    assert fmpz(origen).is_prime() == 1
    descartes = []
    for j in count(1):
        n = origen + 400*j
        if fmpz(n).is_prime() == 1:
            return j, piso+j, n, descartes
        assert pow(3, n-1, n) != 1, "Hace falta otro testigo independiente"
        descartes.append((j, n))


def fila(L):
    for r in range(400):
        w = int(r >= 100) + int(r//10 % 10 > 0) + int(r%10 > 0)
        n = 400*(L-w) + r
        assert divmod(n,400) == (L-w,r)
        yield r, n, int(fmpz(n).is_prime())


def guardar(ruta, campos, filas):
    with ruta.open('w', newline='', encoding='utf8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(campos)
        w.writerows(filas)


def verificar(destino):
    j, L, n, previos = primero()
    estados = list(fila(L))
    assert len({x for r,x,ok in estados}) == 400 and estados[3] == (3,n,1)
    primos = [r for r,x,ok in estados if ok]
    # Ya se determinó el primero de la columna y se clasificó el piso entero.
    for linea in (AQUI/'previo.sha256').read_text().splitlines():
        firma, nombre = linea.split()
        assert hashlib.sha256((AQUI/nombre).read_bytes()).hexdigest() == firma
    with (AQUI/'propuesta.csv').open(encoding='utf8') as f:
        propuesta, = csv.DictReader(f)
    salto = int(propuesta['salto_propuesto'])
    assert int(propuesta['piso_propuesto']) == base()[0] + salto
    assert int(propuesta['valor_propuesto']) == base()[1] + 400*salto
    control = []
    for i,x in previos:
        d = next((p for p in range(3,100001,2) if x%p==0),None)
        control.append((i, d or '', pow(2,x-1,x), pow(3,x-1,x)))
    guardar(destino/'descartes.csv', ['salto','primer_divisor_hasta_100000','resto_fermat_2','resto_fermat_3'], control)
    guardar(destino/'piso.csv', ['resto','numero','primo'], estados)
    guardar(destino/'resultado.csv',['salto','piso','primo','acierto','cantidad_primos_del_piso'],
            [(j,L,n,int(j==salto),len(primos))])
    print('python-flint',flint.__version__,'FLINT',flint.__FLINT_VERSION__)
    print('Primer salto real',j,'propuesto',salto,'acierto',j==salto)
    print('Aumento del número',n-base()[1],'cifras',len(str(n)))
    print('Pisos intermedios con descarte confirmado',len(control))
    print('Primos en este piso',len(primos),'en los restos',*primos)
    print('Piso',L)
    print('Número',n)


if __name__=='__main__':
    if not __debug__:
        raise SystemExit('No usar -O')
    verificar(Path.cwd())
