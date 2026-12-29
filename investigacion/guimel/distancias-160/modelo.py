"""Frecuencias de éxito por candidato que supera la criba."""

from collections import Counter


class Riesgo:
    def __init__(self):
        self.casos = [Counter(), Counter(), Counter(), Counter()]
        self.exitos = [Counter(), Counter(), Counter(), Counter()]

    def observar(self, claves, exito):
        for nivel, clave in enumerate((None, *claves)):
            self.casos[nivel][clave] += 1
            if exito:
                self.exitos[nivel][clave] += 1

    @property
    def tasa(self):
        return self.exitos[0][None] / self.casos[0][None]

    def estimar(self, *claves):
        p = self.tasa
        for nivel, clave in enumerate(claves, 1):
            p = (self.exitos[nivel][clave]+256*p)/(self.casos[nivel][clave]+256)
        return p


def par(origen, destino):
    return (destino-origen) % 400, (origen, destino)


def pronostico(opciones, horizonte):
    """Mediana, moda y probabilidad acumulada. No recibe el salto real."""
    queda, mejor, mediana, moda, acumulada = 1., 0., None, None, 0.
    for distancia, p in opciones:
        assert 0 < p < 1
        masa = queda*p
        if masa > mejor:
            mejor, moda = masa, distancia
        queda *= 1-p
        if distancia <= horizonte:
            acumulada = 1-queda
        if mediana is None and queda <= .5:
            mediana = distancia
        # Ninguna masa posterior puede exceder toda la probabilidad restante.
        if distancia >= horizonte and mediana is not None and queda <= mejor:
            return mediana, moda, acumulada
    raise ValueError("Margen insuficiente para el pronóstico")
