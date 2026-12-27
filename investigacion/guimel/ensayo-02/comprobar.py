"""Regresión en una carpeta temporal. Conserva intacta la propuesta original."""
import csv
from pathlib import Path
from tempfile import TemporaryDirectory
from proponer import AQUI, escribir
from verificar import base, verificar


def registros(ruta):
    with ruta.open(encoding='utf8') as f:
        return list(csv.DictReader(f))


def main():
    if not __debug__:
        raise SystemExit('No usar -O')
    with TemporaryDirectory() as tmp:
        destino = Path(tmp)
        escribir(destino/'propuesta.csv')
        verificar(destino)
        for archivo in ['propuesta.csv','resultado.csv','piso.csv','descartes.csv']:
            assert (destino/archivo).read_bytes() == (AQUI/archivo).read_bytes(), archivo

    L, n = base()
    previa, = registros(AQUI/'propuesta.csv')
    real, = registros(AQUI/'resultado.csv')
    assert int(previa['piso_propuesto']) == int(real['piso']) == L+13
    assert int(previa['valor_propuesto']) == int(real['primo']) == n+5200
    assert int(real['acierto']) == 1 and len(str(n+5200)) == 299
    descartes = registros(AQUI/'descartes.csv')
    assert [int(x['salto']) for x in descartes] == list(range(1,13))
    for j,dato in enumerate(descartes,1):
        x = n+400*j
        d = int(dato['primer_divisor_hasta_100000'] or 0)
        if d:
            assert 1 < d <= 100000 and x%d == 0
        assert int(dato['resto_fermat_3']) == pow(3,x-1,x) != 1
        assert int(dato['resto_fermat_2']) == pow(2,x-1,x)
    for limite in (1091,100000):
        pasan = [i for i,r in enumerate(descartes,1)
                 if not r['primer_divisor_hasta_100000'] or int(r['primer_divisor_hasta_100000'])>limite]
        assert pasan[0] == int(previa['control_'+str(limite)])
    assert pasan == [12] and int(descartes[-1]['resto_fermat_2']) != 1
    assert int(previa['descartes_criba']) == 11 and int(previa['pruebas_fermat']) == 2
    assert pow(2,n+5199,n+5200) == 1
    candidatos = registros(AQUI/'piso.csv')
    assert len(candidatos) == 400 and len({r['numero'] for r in candidatos}) == 400
    ps = {int(r['resto']):int(r['numero']) for r in candidatos if r['primo']=='1'}
    assert ps == {3:n+5200,323:n+4720}
    print('Reproducción idéntica. Doce descartes y dos primos en el nuevo piso.')


if __name__ == '__main__':
    main()
