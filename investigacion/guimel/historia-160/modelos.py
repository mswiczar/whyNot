"""Variables de ocupación de columnas, ajuste y pronósticos de distancia."""

from math import gcd, log, prod
import numpy as np

from historia import PASADO, FILTROS, tabla

R = np.array([r for r in range(400) if gcd(r, 400) == 1])
PESO = 1+(R >= 100).astype(int)+(R//10 % 10 > 0)
IND = np.full(400, -1)
IND[R] = np.arange(160)
PERM = np.random.default_rng(40160).permutation(160)
ALFA = .002


def matriz(grupo):
    return (grupo[:, None] == grupo[None, :]).astype("f")


def ventana(radio):
    i = np.arange(160)
    return (np.abs((i[:, None]-i[None, :]+80) % 160-80) <= radio).astype("f")


GRUPOS = {"nueve": ventana(4), "treinta_y_tres": ventana(16),
          "unidad": matriz(R % 10), "decena": matriz(R//10 % 10),
          "centena": matriz(R//100), "peso": matriz(PESO)}


def variables(pasado, seleccion, modo):
    # Una fila de salida por cada candidato seleccionado, en orden de valor.
    # 'pasado' solo incluye filas anteriores al último pronóstico.
    n = len(seleccion)
    assert pasado.shape == (n+PASADO-1, 160)
    i, c = np.nonzero(seleccion)
    if modo == "permutado":
        pasado = pasado[:, PERM]
        c = np.argsort(PERM)[c]
    resultado = {}
    for alineacion in (["fila"] if modo in ("propia", "numerico") else ["fila", "altura"]):
        if alineacion == "fila":
            panel = pasado[2:]
        else:
            panel = pasado[np.arange(n+15)[:, None]+3-PESO, np.arange(160)]
        assert panel.shape == (n+15, 160)
        acumulado = np.vstack((np.zeros((1,160), dtype="f"), panel)).cumsum(axis=0, dtype="f")
        for t in (1, 4, 16):
            nombre = f"{alineacion}_{t}_"
            x = acumulado[16:]-acumulado[16-t:16-t+n]
            resultado[nombre+"propia"] = x[i, c]
            if modo == "propia":
                continue
            resultado[nombre+"total"] = x.sum(axis=1)[i]
            for grupo, m in GRUPOS.items():
                resultado[nombre+grupo] = (x @ m)[i, c]
            resultado[nombre+"cruce"] = resultado[nombre+"unidad"]*resultado[nombre+"nueve"]
            resultado[nombre+"coincidencia"] = resultado[nombre+"decena"]*resultado[nombre+"centena"]
        if modo != "propia":
            for grupo in ("nueve", "unidad", "total"):
                resultado[f"{alineacion}_cambio_{grupo}"] = (
                    resultado[f"{alineacion}_4_{grupo}"]-resultado[f"{alineacion}_16_{grupo}"]/4)
    return resultado


def logit(p):
    return log(p/(1-p))


def sigmoide(z):
    return 1/(1+np.exp(-np.clip(z, -30, 30)))


def ajustar(muestras, modo):
    etiquetas = np.concatenate([verdad[seleccion] for pasado, seleccion, verdad in muestras]).astype("f")
    tasa = float(etiquetas.mean(dtype="d"))
    if modo == "criba":
        return {"modo": modo, "tasa": tasa}
    offset = 0
    for pasado, seleccion, _ in muestras:
        v = variables(pasado, seleccion, modo)
        if offset == 0:
            nombres = list(v)
            x = np.empty((len(etiquetas), len(nombres)+1), dtype="f")
        filas = len(v[nombres[0]])
        for j, nombre in enumerate(nombres):
            x[offset:offset+filas, j] = v[nombre]
        offset += filas
    assert offset == len(etiquetas)
    x[:, -1] = 1
    mu = x.mean(axis=0, dtype="d")
    mu[-1] = 0
    sigma = x.std(axis=0, dtype="d")
    sigma[sigma < 1e-8] = 1
    x -= mu
    x /= sigma
    # Newton con término independiente sin penalización.
    pesos = np.zeros(x.shape[1], dtype="d")
    pesos[-1] = logit(tasa)
    penalidad = np.eye(len(pesos))*(len(etiquetas)*ALFA)
    penalidad[-1, -1] = 0
    for _ in range(10):
        p = sigmoide(x @ pesos.astype("f"))
        grad = x.T @ (p-etiquetas)+penalidad @ pesos
        hess = x.T @ (x*(p*(1-p))[:, None])+penalidad
        cambio = np.linalg.solve(hess, grad)
        pesos -= cambio
        if np.max(np.abs(cambio)) < 1e-5:
            break
    beta = pesos/sigma
    return {"modo": modo, "tasa": tasa, "intercepto": float(beta[-1]-mu@beta),
            "coeficientes": dict(zip(nombres, map(float, beta[:-1])))}


def puntuar(historia, modelo):
    n = len(historia)-PASADO+1
    if modelo["modo"] == "criba":
        return np.full((n, 160), logit(modelo["tasa"]))
    xs = variables(historia, np.ones((n, 160), bool), modelo["modo"])
    z = np.full(n*160, modelo["intercepto"])
    for nombre, beta in modelo["coeficientes"].items():
        z += xs[nombre]*beta
    return z.reshape(n, 160)


def traslado(tasa):
    fracciones = {d: prod(1-1/p for p in tabla(limite)) for d, limite in FILTROS.items()}
    otra = tasa*298.5/999.5*fracciones[299]/fracciones[1000]
    return logit(otra)-logit(tasa)


def pronosticar(distancias, tasas, horizonte):
    # La llegada se modela como el primer éxito con tasas específicas por columna.
    restante = np.cumprod(1-np.asarray(tasas, dtype="d"))
    masa = np.r_[1., restante[:-1]]*tasas
    moda = int(np.argmax(masa))
    assert restante[-1] < min(.5, masa[moda]) and distancias[-1] > horizonte
    mediana = int(np.argmax(restante <= .5))
    return int(distancias[mediana]), int(distancias[moda]), float(masa[distancias <= horizonte].sum())
