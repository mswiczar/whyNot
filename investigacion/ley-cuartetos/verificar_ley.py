"""Censo de familias modulares de cuartetos. Python 3.9+ sin dependencias."""
from argparse import ArgumentParser
from csv import writer
from functools import lru_cache
from io import StringIO
from math import isqrt
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
LETRAS = (*range(1, 10), *range(10, 100, 10), 100, 200, 300, 400)
FINALES = (1, 3, 7, 9)
cuenta = int.bit_count if hasattr(int, 'bit_count') else lambda x: bin(x).count('1')


def primos(n):
    return [p for p in range(2, n + 1) if all(p % d for d in range(2, isqrt(p) + 1))]


def bases(largo):
    """Sumas exactas de L letras mediante bits. Contraste con la fórmula."""
    sumas = 1
    for _ in range(largo):
        siguientes = 0
        for letra in LETRAS:
            siguientes |= sumas << letra
        sumas = siguientes
    comunes = (sumas >> 1) & (sumas >> 3) & (sumas >> 7) & (sumas >> 9)
    lista = [b for b in range(0, comunes.bit_length(), 10) if (comunes >> b) & 1]
    if largo == 1:
        assert lista == [0]
    else:
        origen = 40 * (largo - 2)
        indices = list(range((largo + 8) // 10, origen + 11))
        indices.extend(origen + t for t in (20, 30, 40))
        assert lista == [10 * j for j in indices]
    return lista


def libres(familia, p):
    """Comprobación directa de las clases de k que conservan la familia."""
    ocupados = {(b + r) % p for b in familia for r in FINALES}
    return [k for k in range(p) if (-400 * k) % p not in ocupados]


def columna(valores):
    return ' '.join(map(str, valores))


class Censo:
    def __init__(self, largo):
        self.bases = bases(largo)
        self.todos = (1 << len(self.bases)) - 1
        self.primos = [p for p in primos(4 * len(self.bases)) if p not in (2, 5)]
        self.mascaras = {}

    def lista(self, estado):
        return tuple(b for i, b in enumerate(self.bases) if (estado >> i) & 1)

    def siguientes(self, estado, p, minimo):
        """Intersecciones posibles al fijar una clase prohibida de b+r."""
        if p not in self.mascaras:
            vetos = [0] * p
            for i, b in enumerate(self.bases):
                for r in FINALES:
                    vetos[(b + r) % p] |= 1 << i
            self.mascaras[p] = tuple(~v for v in set(vetos))
        candidatos = set()
        for m in self.mascaras[p]:
            otro = estado & m
            if otro == estado:
                # Cualquier otra rama de este mismo estado es un subconjunto.
                return {estado}
            if cuenta(otro) >= minimo:
                candidatos.add(otro)
        return candidatos

    def buscar(self, objetivo, omitir=None):
        """Test de existencia, devuelve una familia testigo o la tupla vacía."""
        if objetivo > len(self.bases):
            return ()
        filtros = [p for p in self.primos if p <= 4 * objetivo and p != omitir]

        @lru_cache(maxsize=None)
        def existe(i, estado):
            if i == len(filtros):
                return estado
            opciones = self.siguientes(estado, filtros[i], objetivo)
            for otro in sorted(opciones, key=lambda z: (-cuenta(z), z)):
                resultado = existe(i + 1, otro)
                if resultado:
                    return resultado
            return 0

        testigo = self.lista(existe(0, self.todos))[:objetivo]
        existe.cache_clear()
        if testigo:
            assert len(testigo) == objetivo
            assert all(libres(testigo, p) for p in filtros)
        return testigo

    def techo(self):
        inferior, superior = 0, len(self.bases) + 1
        while superior - inferior > 1:
            t = (inferior + superior) // 2
            if self.buscar(t):
                inferior = t
            else:
                superior = t
        return inferior

    def recorrido(self, piso):
        """Todas las familias máximas de cada corte, conservando alternativas."""
        estados = {self.todos}
        maximo = len(self.bases)
        for p in self.primos:
            if p > 4 * maximo:
                break
            nuevos = set()
            for estado in estados:
                nuevos.update(self.siguientes(estado, p, piso))
            estados = nuevos
            assert estados
            maximo = max(map(cuenta, estados))
            yield p, maximo, [z for z in estados if cuenta(z) == maximo]


def calcular():
    tablas = {
        'resumen.csv': [('L', 'bases', 'maximo_modular', 'posiciones', 'familias_maximas',
                         'ultimo_que_baja', 'ultimo_indispensable', 'indispensables')],
        'recorrido.csv': [('L', 'primo', 'antes', 'despues', 'baja', 'familias_en_el_maximo')],
        'familias.csv': [('L', 'cuartetos', 'bases')],
        'omisiones.csv': [('L', 'omitir', 'objetivo', 'indispensable', 'testigo_sin_ese_primo')],
        'ruptura_19.csv': [('primo', 'cantidad_de_restos_de_k_libres', 'restos_de_k_libres')],
    }
    for largo in range(1, 16):
        censo = Censo(largo)
        h = censo.techo()
        previo = len(censo.bases)
        ultimo = None
        maximas = [censo.todos]
        for p, techo, maximas in censo.recorrido(h):
            tablas['recorrido.csv'].append((largo, p, previo, techo, previo - techo, len(maximas)))
            if techo < previo:
                ultimo = p
            previo = techo
            # Dos últimos filtros sustituibles. La única familia previa
            # tampoco pasa la prueba del primo siguiente.
            if (largo, p) in ((11, 19), (13, 29)):
                assert techo == h + 1 and len(maximas) == 1
                fila = censo.lista(maximas[0])
                obstrucciones = [q for q in primos(4 * techo) if not libres(fila, q)]
                assert obstrucciones == ([23, 29] if largo == 11 else [31, 37])
            if largo == 5 and p == 17:
                assert techo == 12 and len(maximas) == 1
                doce = censo.lista(maximas[0])
                for q in primos(4 * len(doce)):
                    restos = libres(doce, q)
                    assert bool(restos) == (q != 19)
                    tablas['ruptura_19.csv'].append((q, len(restos), columna(restos)))
        assert previo == h and 4 * h < 401
        for familia in sorted(censo.lista(z) for z in maximas):
            assert len(familia) == h
            assert all(libres(familia, p) for p in primos(4 * h))
            tablas['familias.csv'].append((largo, h, columna(familia)))
        indispensables = []
        for p in censo.primos:
            if ultimo is None or p > ultimo:
                break
            testigo = censo.buscar(h + 1, omitir=p)
            if testigo:
                assert not libres(testigo, p)
                indispensables.append(p)
            tablas['omisiones.csv'].append((largo, p, h + 1, int(bool(testigo)), columna(testigo)))
        if largo == 5:
            assert censo.buscar(12, omitir=19) == doce
        resumen = (largo, len(censo.bases), h, 4*h, len(maximas), ultimo or '',
                   int(ultimo in indispensables) if ultimo else '', columna(indispensables))
        tablas['resumen.csv'].append(resumen)
        print(*resumen, sep=' | ')
    return tablas


def main():
    if not __debug__:
        raise SystemExit('Ejecutar sin -O para mantener activas las pruebas.')
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--generar', action='store_true', help='regenerar los cinco CSV')
    args = parser.parse_args()
    tablas = calcular()
    for archivo, datos in tablas.items():
        s = StringIO()
        writer(s, lineterminator='\n').writerows(datos)
        contenido = s.getvalue().encode('utf8')
        ruta = RAIZ / archivo
        if args.generar:
            ruta.write_bytes(contenido)
        else:
            assert ruta.read_bytes() == contenido, archivo
    print('Tablas regeneradas.' if args.generar else 'Cinco tablas verificadas, sin diferencias.')


if __name__ == '__main__':
    main()
