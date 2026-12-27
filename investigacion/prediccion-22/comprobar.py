"""Controles de la construcción, los filtros y los lotes. Python 3.9+, sin dependencias."""
import csv
import itertools
from math import comb, gcd, isqrt, lcm
from pathlib import Path
from tempfile import TemporaryDirectory

import aislar
import geometria
import resumir


def leer(base, archivo):
    with (base / archivo).open(encoding='utf8') as f:
        return list(csv.DictReader(f))


def comprobar_formas(base):
    filas = leer(base, 'geometria.csv')
    letras = geometria.LETRAS
    assert len(filas) == 400
    # Comprueba las 8.800 transiciones posibles, suficientes por periodicidad.
    def longitud(n):
        q, r = divmod(n, 400)
        return q + sum(c != '0' for c in str(r))
    for r in range(400):
        assert all(longitud(r + v) <= longitud(r) + 1 for v in letras)
    # Conteo independiente de todas las colas mínimas sin tav.
    m0 = [0] * 400
    coef = [[0]*6 for _ in range(400)]
    for j in range(6):
        for cola in itertools.combinations_with_replacement(letras[:-1], j):
            n = sum(cola)
            if longitud(n) != j:
                continue
            r = n % 400
            m0[r] += 1
            coef[r][j] += len(set(itertools.permutations(cola)))
    for r, f in enumerate(filas):
        assert (int(f['r']), int(f['w']), int(f['m0'])) == (r, longitud(r), m0[r])
        assert coef[r] == [int(f['c'+str(j)]) for j in range(6)]
    assert sum(m0[r] == 1 for r in aislar.RESTOS) == 74
    # Primer ejemplo de la zona A donde el filtro de caminos cambia el primer
    # superviviente de longitud y el nuevo candidato resulta primo.
    q = 105003158
    n = 400*q + 11
    p = 400*q + 21
    caminos = 10 * comb(q+2, 2)
    assert gcd(q+2, n) == 1 and gcd(n, caminos) == gcd(q+1, 389) == 389
    assert all(p % d for d in range(2, isqrt(p)+1))
    assert all(any(t % d == 0 for d in range(2, isqrt(t)+1)) for t in range(400*q, p))
    print('Longitud, formas, caminos y ejemplo de 42.001.263.221 verificados.')


def comprobar_pisos(base):
    texto = (base / 'aislamiento.txt').read_text().splitlines()
    def valor(entrada):
        return int(next(x for x in texto if x.startswith(entrada)).split()[-1])
    piso = valor('Piso con único primo')
    vacio = valor('Piso vacío')
    n = valor('Primo en guímel')
    M = valor('M:')
    assert piso == 6*M and n == 400*piso-397 and len(str(n)) == 299
    assert M == aislar.multiplo_salvo(3) and vacio == M*397
    pruebas = leer(base, 'aislamiento.csv')
    assert len(pruebas) == 399 and {int(r['resto']) for r in pruebas} == set(range(400))-{3}
    for fila in pruebas:
        r, d = int(fila['resto']), int(fila['divisor_propio'])
        x = aislar.numero(piso, r)
        assert 1 < d < x and x % d == 0
    for r in range(400):
        assert gcd(aislar.numero(vacio, r), 10*vacio) > 1
    # Dos pisos vacíos consecutivos, sin hipótesis sobre la distribución prima.
    ult = lcm(*(d + 400*i for d in aislar.DEFICIT.values() for i in range(2)))
    for i in (0,1):
        for r in aislar.RESTOS:
            assert aislar.numero(ult-i,r) % (aislar.DEFICIT[r]+400*i) == 0
    # Regresión de las 160 construcciones por el teorema chino del resto.
    ps = [i for i in range(1201,3000) if all(i % d for d in range(2,isqrt(i)+1))]
    for objetivo in aislar.RESTOS:
        z, paso = 0, 1
        demas = [r for r in aislar.RESTOS if r != objetivo]
        for r,p in zip(demas,ps):
            z += paso * ((aislar.DEFICIT[r]-400*z)*pow(400*paso,-1,p) % p)
            paso *= p
        assert len(ps) >= len(demas) and 0 <= z < paso
        z += paso
        assert gcd(400*paso, aislar.numero(z,objetivo))==1
        for r,p in zip(demas,ps):
            x = aislar.numero(z,r)
            assert x>p and x%p==0
    print('399 testigos, pisos vacíos y 160 congruencias de aislamiento verificados.')
    print('Primalidad de 299 cifras: requiere el control adicional con FLINT.')


def comprobar_resultados(base):
    zonas = resumir.leer(base/'lotes.csv')
    for zona, lotes in zonas.items():
        assert len(lotes)==100
    with TemporaryDirectory() as tmp:
        a, b = [], []
        for zona,lotes in zonas.items():
            x,y = resumir.resumir(zona,list(lotes.values()))
            a.append(x)
            b.extend(y)
        for archivo,datos in [('resumen.csv',a),('contrastes.csv',b)]:
            destino = Path(tmp)/archivo
            resumir.guardar(destino, datos)
            assert destino.read_bytes()==(base/archivo).read_bytes()
    assert all(c['inferior_pp'] < 0 for c in b)
    assert [sum(row[c] for row in a) for c in ('bloques','vacios','primos')]==[300000,0,4649643]
    assert sum(row['candidatos97']-row['candidatosP'] for row in a)==74775
    assert sum(row['caminos_first']-row['base97_first'] for row in a)==270
    assert sum(row['ampliado_any']-row['aritmetico_any'] for row in a)==124
    print('Los 300 lotes reproducen las tasas y las seis diferencias.')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit("Ejecutar sin -O")
    base = Path(__file__).resolve().parent/'datos'
    comprobar_formas(base)
    comprobar_pisos(base)
    comprobar_resultados(base)
