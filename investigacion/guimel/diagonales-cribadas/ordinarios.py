"""Barrido de desplazamientos pares y predicción del primer éxito."""

import csv
from collections import defaultdict
from math import isqrt
from pathlib import Path

import numpy as np

NUCLEO = 500000  # Solo impares. En enteros son un millón de posiciones.
RADIO = 16000
CRIBAS = (97, 997)
N_AJUSTE, N_PRUEBA = 20, 32


def primos_hasta(n):
    criba = bytearray([1]) * (n+1)
    for p in range(2, isqrt(n)+1):
        if criba[p]:
            criba[p*p::p] = bytes(1+(n-p*p)//p)
    return [p for p in range(2, n+1) if criba[p]]


def bloque(base, primos):
    inicio = base+1
    ancho = NUCLEO+RADIO
    criba = bytearray([1])*ancho
    filtros = []
    for p in primos:
        if p == 2:
            continue
        if p*p >= inicio+2*ancho:
            break
        i = (-inicio * ((p+1)//2)) % p
        criba[i::p] = bytes(1+(ancho-1-i)//p)
        if p in CRIBAS:
            filtros.append(np.frombuffer(criba, dtype=bool).copy())
    return np.frombuffer(criba, dtype=bool), filtros


def correlacion(a, b, n):
    freq = np.fft.rfft(b, n=n)
    sal = np.fft.irfft(a.conj()*freq, n=n)[1:RADIO+1]
    cuentas = np.rint(sal).astype(np.int64)
    assert np.max(np.abs(sal-cuentas)) < 1e-6 and (cuentas >= 0).all()
    return cuentas


def familias(primos):
    hi = [p for p in primos if 97 < p <= RADIO//101]
    saltos = [p*q for p in hi for q in hi if p < q and p*q <= RADIO]
    def control(k):
        for p in primos:
            if p > 97:
                break
            while k % p == 0:
                k //= p
        return k == 1
    grupos = {k: [j for j in range(k-3,k+4) if j != k and j <= RADIO and control(j)] for k in saltos}
    return {k: js for k, js in grupos.items() if js}


def proximo(v, filtro):
    primos = np.flatnonzero(v)
    largo = int(np.searchsorted(primos, NUCLEO))
    origen = primos[:largo]
    distancia = primos[1:largo+1]-origen
    sobrevivientes = np.flatnonzero(filtro)
    pos = np.searchsorted(sobrevivientes, origen, side="right")
    return origen, distancia, sobrevivientes, pos


def riesgo(v, filtro):
    orig, gaps, vivos, pos = proximo(v, filtro)
    dest = vivos[pos[:,None]+np.arange(64)]-orig[:,None]
    assert (dest[:,-1] > gaps).all()
    exp = np.bincount(dest[(dest<=gaps[:,None]) & (dest<=RADIO)], minlength=RADIO+1)[1:]
    llegada = np.bincount(gaps[gaps<=RADIO], minlength=RADIO+1)[1:]
    return exp, llegada


def pronosticar(v, filtro, tasas):
    orig, real, vivos, pos = proximo(v, filtro)
    dest = vivos[pos[:,None]+np.arange(64)]-orig[:,None]
    assert (dest[:,-1] <= RADIO).all() and (dest[:,-1] > 12).all()
    p = tasas[dest-1]
    cola = np.cumprod(1-p, axis=1)
    masa = p.copy()
    masa[:,1:] *= cola[:,:-1]
    assert (cola[:,-1] < masa.max(axis=1)).all() and (cola[:,-1] < .5).all()
    i = np.arange(len(real))
    med = dest[i,(cola <= .5).argmax(axis=1)]
    moda = dest[i,masa.argmax(axis=1)]
    prob = (masa*(dest <= 12)).sum(axis=1)
    return [len(real), int((moda==real).sum()), 2*int(np.abs(med-real).sum()),
            float(((prob-(real<=12))**2).sum())]


def intervalos(x,y,alpha=.05):
    x,y = np.asarray(x,dtype=float),np.asarray(y,dtype=float)
    assert x.shape == y.shape and x.shape[1] == 2
    ii = np.random.default_rng(20806).integers(0,len(x),(10000,len(x)))
    def tasa(a):
        return a[...,0]/a[...,1]
    diferencia = tasa(x[ii].sum(axis=1))-tasa(y[ii].sum(axis=1))
    return [float(tasa(x.sum(axis=0))),float(tasa(y.sum(axis=0))),
            *map(float,np.quantile(diferencia,[alpha/2,1-alpha/2]))]


def main():
    primos = primos_hasta(isqrt(2*10**11+2*10**8))
    grupo = familias(primos)
    assert grupo and all(grupo.values())
    n_fft = 1<<(NUCLEO+RADIO-1).bit_length()
    globales = {b: np.zeros((4,RADIO),dtype=np.int64) for b in CRIBAS}
    resultados, distancias = defaultdict(list), defaultdict(list)
    for etapa, cantidad in (("ajuste",N_AJUSTE),("prueba",N_PRUEBA)):
        for i in range(cantidad):
            base = 2*10**11+(0 if etapa=="ajuste" else 10**8)+2000000*i
            v, fs = bloque(base,primos)
            a = np.fft.rfft(v[:NUCLEO],n=n_fft)
            pares = correlacion(a,v,n_fft)
            # Contrastar algunas celdas con el recuento directo.
            for k in (1,399,10403,RADIO):
                assert pares[k-1] == np.count_nonzero(v[:NUCLEO] & v[k:k+NUCLEO])
            for b, filtro in zip(CRIBAS,fs):
                exp = correlacion(a,filtro,n_fft)
                assert (exp >= pares).all()
                if etapa=="ajuste":
                    hp, hx = riesgo(v,filtro)
                    globales[b] += [exp,pares,hp,hx]
                    continue
                for n, modelo in modelos[b].items():
                    distancias[b,n].append([i+1,*pronosticar(v,filtro,modelo)])
                def cuenta(js):
                    idx=np.asarray(js)-1
                    return np.array([pares[idx].sum(),exp[idx].sum()])
                resultados[b,"grupo"].append((cuenta(list(grupo)),cuenta([j for ks in grupo.values() for j in ks])))
                for k in set(mejores[b])|{399,10403}:
                    ref=grupo[10403] if k==10403 else [j for j in range(max(1,k-20),min(RADIO,k+20)+1) if j!=k]
                    resultados[b,str(k*2)].append((cuenta([k]),cuenta(ref)))
            if (i+1)%8 == 0:
                print(etapa,i+1,flush=True)
        if etapa=="ajuste":
            modelos, mejores = {}, {}
            for b,(exp,pares,hp,hx) in globales.items():
                tasa=pares.sum()/exp.sum()
                z=(pares-exp*tasa)/np.sqrt(exp*tasa*(1-tasa))
                mejores[b]=(np.argsort(-z)[:8]+1).tolist()
                base=hx.sum()/hp.sum()
                modelos[b]={"criba":np.full(RADIO,base),
                            "pares":(pares+4096*base)/(exp+4096),
                            "riesgo":(hx+4096*base)/(hp+4096)}
            print("Diagonales elegidas", {b:[2*k for k in ks] for b,ks in mejores.items()},flush=True)
    def guardar(nombre,header,filas):
        with Path(nombre+".csv").open("x",newline="") as archivo:
            w=csv.writer(archivo,lineterminator="\n")
            w.writerow(header.split())
            w.writerows(filas)
    guardar("familias","salto controles",
            ([2*k," ".join(str(2*j) for j in ks)] for k,ks in grupo.items()))
    guardar("diagonales","criba caso elegido primos exp primos_control exp_control tasa tasa_control li ls",
            ([b,k,int(k!="grupo" and int(k)//2 in mejores[b]),
              *np.sum(x,axis=0),*np.sum(y,axis=0),*intervalos(x,y,.05/16 if k!="grupo" and int(k)//2 in mejores[b] else .05)]
             for (b,k),datos in resultados.items() for x,y in [zip(*datos)]))
    guardar("bloques-diagonales","criba caso bloque primos exp primos_control exp_control",
            ([b,k,i+1,*x,*y] for (b,k),datos in resultados.items() for i,(x,y) in enumerate(datos)))
    guardar("pronosticos","criba modelo bloque casos aciertos suma_error suma_brier",
            ([b,n,*x] for (b,n),datos in distancias.items() for x in datos))


if __name__=="__main__":
    main()
