"""Agrega lotes.csv sin consultar etiquetas ni reentrenar reglas. Python 3.9+."""

import csv
import math
import statistics
from pathlib import Path


ZONAS = ("A", "B", "C")
LOTES, TAMANO, FACTOR = 100, 1000, 2.64
METODOS = ("base97", "longitud", "caminos", "base1091", "aritmetico", "ampliado")
OBJETIVOS = ("any", "first")
ACIERTOS = tuple(f"{m}_{o}" for m in METODOS for o in OBJETIVOS)
PARES = tuple(f"{v}_{o}" for o in OBJETIVOS for v in ("gana", "pierde"))
TOTALES = (
    "bloques", "vacios", "candidatos97", "candidatosL", "candidatosP",
    "candidatos1091", "primos", "uniforme",
) + ACIERTOS + PARES
CAMPOS = ("zona", "lote") + TOTALES


def exigir(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)


def validar(f):
    """Los filtros conservan todos los primos y nunca aportan aciertos en vacíos."""
    exigir(f["zona"] in ZONAS, "zona desconocida")
    exigir(all(math.isfinite(f[c]) and f[c] >= 0 for c in CAMPOS[1:]),
           "cantidad negativa o no finita")
    exigir(f["bloques"] == TAMANO, "tamaño de lote incorrecto")
    ocupados = f["bloques"] - f["vacios"]
    exigir(0 <= ocupados <= f["primos"] <= 160 * ocupados,
           "vacíos o cantidad de primos incoherentes")
    exigir(f["primos"] <= f["candidatosP"] <= f["candidatosL"]
           <= f["candidatos97"] <= 160 * TAMANO, "filtros no anidados")
    exigir(f["primos"] <= f["candidatos1091"] <= f["candidatos97"],
           "recuento de la criba hasta 1091 incoherente")
    exigir(f["primos"] / 160 - 1e-6 <= f["uniforme"] <= ocupados + 1e-6,
           "esperanza uniforme fuera de rango")
    for metodo in METODOS:
        exigir(f[metodo + "_first"] <= f[metodo + "_any"] <= ocupados,
               f"aciertos incoherentes en {metodo}")
    for obj in OBJETIVOS:
        a, b = f["aritmetico_" + obj], f["ampliado_" + obj]
        g, p = f["gana_" + obj], f["pierde_" + obj]
        exigir(g - p == b - a and g <= b and p <= a and a + g <= ocupados,
               f"pares incompatibles con los aciertos de {obj}")


def leer(ruta):
    zonas = {z: {} for z in ZONAS}
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.DictReader(archivo)
        nombres = lector.fieldnames or []
        exigir(len(nombres) == len(CAMPOS) and set(nombres) == set(CAMPOS),
               "columnas inesperadas, ausentes o repetidas en lotes.csv")
        for n, fila in enumerate(lector, 2):
            try:
                exigir(None not in fila and None not in fila.values(), "faltan o sobran campos")
                for campo in CAMPOS[1:]:
                    fila[campo] = (float if campo == "uniforme" else int)(fila[campo])
                validar(fila)
                zona = zonas[fila["zona"]]
                exigir(fila["lote"] not in zona, "lote duplicado en la zona")
                zona[fila["lote"]] = fila
            except ValueError as exc:
                raise ValueError(f"{ruta}, fila {n}, {exc}") from exc
    for z, lotes in zonas.items():
        exigir(sorted(lotes) in (list(range(LOTES)), list(range(1, LOTES + 1))),
               f"la zona {z} requiere {LOTES} lotes consecutivos desde 0 o 1")
    return zonas


def resumir(zona, filas):
    tot = {c: sum(f[c] for f in filas) for c in TOTALES}
    tot["uniforme"] = math.fsum(f["uniforme"] for f in filas)
    n = tot["bloques"]
    resumen = {"zona": zona, **tot}
    for c in ("uniforme",) + ACIERTOS:
        resumen[c + "_pct"] = 100 * tot[c] / n

    contrastes = []
    for obj in OBJETIVOS:
        g, p = "gana_" + obj, "pierde_" + obj
        # Diferencias emparejadas en puntos porcentuales. Cada lote pesa igual.
        diferencias = [100 * (f[g] - f[p]) / f["bloques"] for f in filas]
        diferencia = 100 * (tot[g] - tot[p]) / n
        error = statistics.stdev(diferencias) / math.sqrt(len(diferencias))
        margen = FACTOR * error
        contrastes.append({
            "zona": zona, "objetivo": obj, "bloques": n, "lotes": len(filas),
            "gana": tot[g], "pierde": tot[p], "empates": n - tot[g] - tot[p],
            "aritmetico_pct": resumen["aritmetico_" + obj + "_pct"],
            "ampliado_pct": resumen["ampliado_" + obj + "_pct"],
            "caminos_pct": resumen["caminos_" + obj + "_pct"],
            "diferencia_pp": diferencia, "error_estandar_pp": error,
            "margen_pp": margen, "inferior_pp": diferencia - margen,
            "superior_pp": diferencia + margen,
        })
    return resumen, contrastes


def guardar(ruta, filas):
    with ruta.open("w", newline="", encoding="utf-8") as archivo:
        w = csv.DictWriter(archivo, fieldnames=list(filas[0]), lineterminator="\n")
        w.writeheader()
        for fila in filas:
            w.writerow({k: f"{v:.12f}" if isinstance(v, float) else v
                        for k, v in fila.items()})


def main():
    zonas = leer(Path("lotes.csv"))
    resumenes, contrastes = [], []
    print("Aciertos sobre todos los bloques, incluidos vacíos y abstenciones.")
    print("Diferencia del ampliado menos el aritmético, en puntos porcentuales.")
    for z, lotes in zonas.items():
        r, cs = resumir(z, list(lotes.values()))
        resumenes.append(r)
        contrastes.extend(cs)
        print(f"\nZona {z} · {r['bloques']} bloques · {r['vacios']} vacíos")
        print("Método           Cualquier primo    Primer primo")
        for m in METODOS:
            print(f"{m:<16} {r[m + '_any_pct']:14.3f} % {r[m + '_first_pct']:13.3f} %")
        print(f"Uniforme esperado {r['uniforme_pct']:14.3f} %")
        for c in cs:
            obj = "Cualquier primo" if c["objetivo"] == "any" else "Primer primo"
            print(f"{obj} · {c['gana']} victorias, {c['pierde']} derrotas, "
                  f"{c['empates']} empates · diferencia {c['diferencia_pp']:+.4f} pp "
                  f"· intervalo descriptivo [{c['inferior_pp']:+.4f}, "
                  f"{c['superior_pp']:+.4f}] pp")
    guardar(Path("resumen.csv"), resumenes)
    guardar(Path("contrastes.csv"), contrastes)


if __name__ == "__main__":
    main()
