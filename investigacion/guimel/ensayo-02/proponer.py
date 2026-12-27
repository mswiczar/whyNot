"""Etapa previa. No usa un verificador de primalidad para aceptar la propuesta."""
import csv
from math import isqrt
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ORIGEN = AQUI.parent / 'ensayo-01' / 'primos_A.csv'
ANTERIOR = 1091
LIMITE = 100_000
TAM = 2048


def origen():
    with ORIGEN.open(encoding='utf8') as f:
        fila, = csv.DictReader(f)
    piso, n = int(fila['piso']), int(fila['primo'])
    assert int(fila['j']) == 491 and n == 400 * piso - 397
    return piso, n


def reglas(n):
    v = bytearray([1]) * (LIMITE + 1)
    for p in range(2, isqrt(LIMITE) + 1):
        if v[p]:
            v[p*p::p] = bytes(1 + (LIMITE - p*p)//p)
    for p in range(3, LIMITE + 1, 2):
        if p != 5 and v[p]:
            yield p, (-n * pow(400, -1, p)) % p


def propuesta():
    piso, n = origen()
    filtros = list(reglas(n))
    controles = {}
    intentos = 0
    inicio = 1
    while True:
        vivos = bytearray([1]) * TAM
        for p, residuo in filtros:
            if p > ANTERIOR and ANTERIOR not in controles:
                primer = vivos.find(1)
                if primer >= 0:
                    controles[ANTERIOR] = inicio + primer
            i = (residuo - inicio) % p
            if i < TAM:
                vivos[i::p] = bytes(1 + (TAM - i - 1)//p)
        i = vivos.find(1)
        while i >= 0:
            salto = inicio + i
            controles.setdefault(LIMITE, salto)
            intentos += 1
            x = n + 400 * salto
            if pow(2, x - 1, x) == 1:
                return [controles[ANTERIOR], controles[LIMITE], salto - intentos,
                        intentos, salto, piso + salto, x]
            i = vivos.find(1, i+1)
        inicio += TAM


def escribir(destino):
    resultado = propuesta()
    with Path(destino).open('w', newline='', encoding='utf8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['control_1091', 'control_100000', 'descartes_criba',
                    'pruebas_fermat', 'salto_propuesto', 'piso_propuesto', 'valor_propuesto'])
        w.writerow(resultado)
    return resultado


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Ejecutar sin -O')
    print(*escribir('propuesta.csv'))
