from pathlib import Path
from cifras import *
from revisar import leer
def fmt(n):return format(int(n),',').replace(',','.')
def listas():
 s=['# Ejemplos de tres letras finales','']
 for k in (39,3215009637779):
    d=leer('fila_'+str(k))
    prim={int(x['sufijo']) for x in d if x['estado']=='primo'}
    grupos=[b for b in B if all(b+r in prim for r in R)]
    s+=['## '+fmt(k)+' tav iniciales','',f'Valor del prefijo de tav {fmt(400*k)}. Hay {len(prim)} primos distintos y {len(grupos)} cuartetos completos. Las dos letras de cada fila se combinan con la letra de cada columna.','', '| Dos letras | Base | א (1) | ג (3) | ז (7) | ט (9) |','|---|---:|---:|---:|---:|---:|']
    for b in grupos:s.append('| '+letras(par(b))+' | '+str(b)+' | '+' | '.join(fmt(k*400+b+r) for r in R)+' |')
    s.append('')
 s+=['## Las 23 parejas alrededor de 1.050','', 'Cada número parte de dos tav iniciales, de valor total 800, y agrega las tres letras indicadas. Se muestra una escritura por número.','', '| Letras | Menor | Distancia | Mayor | Letras |','|---|---:|---:|---:|---|']
 for x in leer('espejo1050'):s.append('| '+' | '.join([x['letras_menor'],fmt(x['menor']),x['distancia'],fmt(x['mayor']),x['letras_mayor']])+' |')
 s+=['','## Los 80 primos con una tav inicial','', 'La escritura completa está en [la tabla de las 215 opciones](fila_1.csv).','',', '.join(fmt(x['numero']) for x in leer('fila_1') if x['estado']=='primo')+'.','']
 Path('EJEMPLOS.md').write_text('\n'.join(s))
if __name__=='__main__':listas()
