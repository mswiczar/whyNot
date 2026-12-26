from pathlib import Path
def crear():
    p=Path('espejo')
    p.mkdir(exist_ok=True)
    todos = [tuple(map(int,line.split())) for line in Path('bases4.txt').read_text().splitlines()]
    sim=[b for b in todos if b[0]+b[3]==b[1]+b[2]]
    (p/'bases4.txt').write_text(''.join(' '.join(map(str,s))+'\n' for s in sim))
    print('Familias de 4 cuartetos con centro común',len(sim))
if __name__=='__main__': crear()
