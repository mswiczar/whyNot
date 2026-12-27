"""Sensibilidad retrospectiva del descarte por bloques al límite de la criba."""
import csv
from proponer import M, N0, cribar, clases
with open('filtros.csv','w',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['serie','tope','primera_propuesta','descartados','candidatos_incluido_el_primo'])
    for etiqueta,paso in [('A',1),('B',M)]:
        with open('primos_'+etiqueta+'.csv')as e:j=int(next(csv.DictReader(e))['j'])
        for b in (7,13,97,397,1091,10000,100000):
            v=cribar(paso,b,1,j)
            assert v[-1]==1
            w.writerow([etiqueta,b,v.find(1)+1,j-sum(v),sum(v)])
with open('reglas.csv','w',newline='')as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['serie','divisor','resto_del_indice_que_se_descarta'])
    for etiqueta,paso in [('A',1),('B',M)]:
        for p,r in clases(paso,1091):
            assert (N0+400*paso*r)%p==0
            w.writerow([etiqueta,p,r])
