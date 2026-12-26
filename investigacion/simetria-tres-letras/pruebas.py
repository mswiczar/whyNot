"""Controles de integridad y casos límite. Python 3.9+, sin paquetes de terceros."""
import math,statistics,csv,unittest
from primalidad import *
from estudio import criba
def cargar(name):
    with open(name+'.csv')as f:return list(csv.DictReader(f))
class Pruebas(unittest.TestCase):
    def test_contraste(self):
        primos=criba(1000000)
        self.assertEqual(bytes(exacto(i) for i in range(1_000_001)),primos)
    def test_cadenas(self):
        for n in range(403,3000,2):
            for a in (*BASES,*V):
                self.assertEqual(ronda(n,a)[0],pasa(n,a))
        self.assertEqual(ronda(1729,20)[:2],(False,[1084,1065,1]))
        self.assertEqual(1065**2,656*1729+1)
        self.assertEqual(math.comb(1729,7)%1729,247)
        self.assertTrue(all(math.comb(929,j)%929==0 for j in range(1,929)))
    def test_limites(self):
        for k,t in [(0,(9,20,100)),(1,(9,20)),(2,(9,12,100)),(0.1,(1,1,1)),(LIMIT,(1,1,1))]:
            self.assertRaises(ValueError,desde_letras,k,t)
        self.assertRaises(ValueError,exacto,LIMIT)
        self.assertFalse(exacto(LIMIT-1))
        self.assertTrue(exacto(2**61-1))
        self.assertTrue(exacto(18446744073709551557))
        for n in (2**61-1,18446744073709551557,LIMIT-1):
            for k,t in formas(n):self.assertEqual(desde_letras(k,t),exacto(n))
    def test_contraejemplos(self):
        self.assertEqual({t for k,t in formas(929)},{t for k,t in formas(1729)})
        self.assertEqual(len(formas(929)),5)
        for m in (1,21,3003,30030):
            n=929*(1+400*m)
            self.assertFalse(exacto(n))
            self.assertEqual({(k%m,t) for k,t in formas(n)},{(k%m,t) for k,t in formas(929)})
        self.assertTrue(exacto(433))
        self.assertEqual(437,19*23)
        self.assertTrue(una_vuelta(1729,(9,20,100)))
        self.assertTrue(una_vuelta(11041,(1,40,200)))
        self.assertTrue(fuerte(11041,(1,40,200)))
        self.assertFalse(exacto(11041))
        self.assertTrue(all(pow(x,1729,1729)==x for x in pasos((9,20,100))))
    def test_censo(self):
        filas=cargar('sufijos')
        self.assertEqual({int(x['suma']) for x in filas},{sum(t) for t in TRIPLES if gcd(sum(t),400)==1})
        for a in filas:
            for tipo in ('primo','compuesto'):
                n=int(a[tipo]);k=int(a['k_'+tipo])
                self.assertTrue(1<=k<=8)
                self.assertEqual(n,400*k+int(a['suma']))
                es=all(n%d for d in range(2,math.isqrt(n)+1))
                self.assertEqual(es,tipo=='primo')
        for row in cargar('resultados'):
            self.assertEqual(int(row['compuestos_detectados'])+int(row['compuestos_que_pasan']),321420)
            self.assertEqual((int(row['primos_conservados']),int(row['primos_rechazados'])),(78419,0))
        self.assertEqual(len(cargar('fallos_todas')),5)
        for q in cargar('fallos_todas'):
            n=int(q['n'])
            self.assertFalse(exacto(n))
            self.assertTrue(all(pasa(n,x) for _,t in formas(n) for x in t))
    def test_grandes(self):
        for archivo in ('fila_grande','siete_grupos'):
            for r in cargar(archivo):
                n=int(r['numero'])
                self.assertEqual(exacto(n),r['estado']=='primo')
                fs=formas(n)
                self.assertTrue(fs)
                for k,t in fs:self.assertEqual(desde_letras(k,t),r['estado']=='primo')
    def test_tiempos(self):
        for r in cargar('tiempos'):
            tiempos=[int(x['ns'])/1e6 for x in cargar('mediciones') if x['metodo']==r['metodo']]
            self.assertEqual(len(tiempos),int(r['rondas']))
            self.assertAlmostEqual(statistics.median(tiempos),float(r['mediana_ms']))
        self.assertEqual(len(cargar('control_mediciones')),480)
if __name__=='__main__':unittest.main(verbosity=2)
