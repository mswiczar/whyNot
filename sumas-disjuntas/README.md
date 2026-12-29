# Sumas disjuntas con los 22 valores hebreos

**Moises Swiczar** · Investigador independiente · Prepublicación 1.0 · 29 de diciembre de 2026

[Artículo en español (PDF)](sumas-disjuntas.pdf) · [English paper (PDF)](disjoint-sums.pdf) · [Verificador](verify.py) · [Certificado](certificate.csv)

Dos sumas son disjuntas si ningún valor usado en una aparece en la otra. Se permiten repeticiones internas. Con los 22 valores hebreos clásicos, exactamente siete primos admiten un par disjunto de longitud mínima. Para todo entero desde 4 las longitudes disjuntas forman un intervalo, con una sola excepción. El 1200 admite cuatro letras y de seis a seiscientas, pero falla con cinco.

Para explorar los ejemplos en una copia del repositorio, abrí [index.html](index.html) en el navegador o iniciá la vista local de whyNot y visitá [/sumas-disjuntas/](http://127.0.0.1:8470/sumas-disjuntas/). La prueba escrita se puede leer sin JavaScript.

## Verificación de los resultados

Con [verify.py](verify.py) y [certificate.csv](certificate.csv) en la misma carpeta, ejecutá desde allí

```sh
python3 verify.py
```

Se requiere Python 3.9 o posterior y su biblioteca estándar. El programa recalcula las tablas y comprueba su coincidencia. La opción `--generate` reemplaza el certificado con una copia recalculada. La demostración de las secciones 4 y 5 extiende el resultado a longitudes arbitrarias.

| Registro | Interpretación |
|---|---|
| `prime_minimum`, `composite_minimum` | Los 67 enteros con alternativas mínimas disjuntas, cantidad de parejas y un ejemplo por entero. |
| `positive_row` | Para cada largo de 1 a 200, cantidad de valores admitidos e intervalos inclusivos separados por punto y coma. |
| `gap` | Pérdida de la propiedad antes del límite superior de longitud. |
| `pair_count` | Número de pares disjuntos de 1200 en las longitudes 4, 5 y 6. |

Los dos manuscritos se generan a partir de las secciones de los HTML. Para regenerarlos, desde la raíz del repositorio ejecutá `python3 tools/render-disjoint-pdfs.py RUTA_DE_FUENTES_DEJAVU` con ReportLab y las fuentes DejaVu Sans, Serif y Sans Mono. Esta dependencia solo se usa para componer los PDF.

## Disjoint sums with the 22 Hebrew letter values

**Moises Swiczar** · Independent researcher · Preprint 1.0 · 29 December 2026

Two sums are disjoint if they have no term value in common. Repetitions within each sum are allowed. Exactly seven primes admit disjoint shortest representations. For every integer from 4 onward the admissible lengths form an interval, except for 1200, whose admissible lengths are 4 and 6 through 600.

Open the [English article](en/index.html) in a local copy, or visit [the local preview](http://127.0.0.1:8470/sumas-disjuntas/en/) with the repository server running. To check the certificate, place both files in the same folder and run `python3 verify.py`. The verifier uses Python 3.9+ with no external packages. The certificate contains 67 minimum-length cases, 200 rows of inclusive intervals, the single gap and three pair counts. The proof for unbounded lengths is in Sections 4 and 5.

This preprint has not been peer reviewed. The repository's root DOI refers to a separate paper on Hilbert cubes.
