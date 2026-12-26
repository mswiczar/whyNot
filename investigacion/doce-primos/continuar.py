"""Completar por bloques disjuntos la búsqueda original sin leer la segunda criba."""
from pathlib import Path
from subprocess import run
import sys
g=int(sys.argv[1])
assert 1 <= g <= 3
TOPE=20_000_000_000_000
f=Path(f'busqueda{g}.txt')
s=f.read_text()
with open(f'continuacion{g}.txt','w') as out:
    while True:
        a=int([x.split()[1] for x in s.splitlines() if x.startswith('hasta ')][-1])+1
        if a>TOPE:break
        s=run(['./buscar',str(g),str(TOPE),str(a)],check=True,capture_output=True,text=True).stdout
        assert int(s.splitlines()[0].split('inicio ')[1].split()[0])==a
        out.write(s)
        out.flush()
