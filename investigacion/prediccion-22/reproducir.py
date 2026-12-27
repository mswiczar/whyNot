"""Repite el protocolo en un directorio aislado y compara los artefactos con el corte."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

RAIZ = Path(__file__).resolve().parent
DATOS = RAIZ / 'datos'


def huella(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for bloque in iter(lambda: f.read(1 << 20), b''):
            h.update(bloque)
    return h.hexdigest()


def repetir(salida, flint):
    def ejecutar(*cmd, registro=None):
        if registro is None:
            subprocess.run(cmd, cwd=salida, check=True)
        else:
            with (salida / registro).open('wb') as log:
                subprocess.run(cmd, cwd=salida, stdout=log, check=True)

    def igual(nombre):
        if (DATOS/nombre).read_bytes() != (salida/nombre).read_bytes():
            raise ValueError('El resultado difiere del archivo de referencia '+nombre)

    if not __debug__:
        raise SystemExit('Ejecutar sin -O')
    py = (sys.executable, '-B')
    ejecutar(*py, RAIZ/'geometria.py', registro='geometria.txt')
    igual('geometria.csv')
    for binario in ('proponer','evaluar'):
        ejecutar(os.environ.get('CXX','c++'), '-std=c++17','-Wall','-Wextra','-O3',
                 '-ffp-contract=off',RAIZ/(binario+'.cpp'),'-o',salida/binario)
    ejecutar(salida/'proponer', registro='generacion.txt')
    igual('generacion.txt')
    digest = huella(salida/'propuestas.csv')
    if digest != (DATOS/'propuestas.sha256').read_text().split()[0]:
        raise ValueError('No se reproduce el pronóstico fijado. Se detiene antes de evaluar.')
    print('Huella de propuestas correcta',digest,flush=True)
    ejecutar(salida/'evaluar', registro='evaluacion.txt')
    ejecutar(*py, RAIZ/'resumir.py', registro='resultados.txt')
    for salida_csv in ('lotes.csv','ejemplos.csv','resumen.csv','contrastes.csv','evaluacion.txt'):
        igual(salida_csv)
    ejecutar(*py,RAIZ/'comprobar.py')
    if flint:
        ejecutar(*py,RAIZ/'aislar.py', registro='aislamiento.txt')
        igual('aislamiento.csv')
        # La cabecera informa la versión local de FLINT.
        ref = (DATOS/'aislamiento.txt').read_text().splitlines()[1:]
        if ref != (salida/'aislamiento.txt').read_text().splitlines()[1:]:
            raise ValueError('Diferencia en la construcción del piso con un primo')
        print('FLINT confirmó la prueba de primalidad y la construcción con guímel.')
    print('Reproducción completa de las dos comparaciones en las tres zonas.')


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--flint',action='store_true',help='Comprobar también el primo de 299 cifras')
    p.add_argument('--guardar',type=Path,help='Crear una carpeta nueva y conservar las propuestas')
    args=p.parse_args()
    if args.guardar is None:
        with TemporaryDirectory() as temp:
            repetir(Path(temp),args.flint)
    else:
        destino=args.guardar.resolve()
        destino.mkdir()
        repetir(destino,args.flint)


if __name__=='__main__':
    main()
