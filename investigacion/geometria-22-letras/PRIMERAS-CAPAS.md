# La primera repetición en las 22 letras

En la [muestra original](INFORME.md#comparación-controlada), **3.649 de los 7.216 compuestos ya muestran una repetición al llegar a la capa +34**. El último aparece en +519. En el intervalo completo hasta 47.999, al incluir también los múltiplos de 2, 3 y 5, la mediana baja a +3.

Para consultar un número, abrí el [intervalo completo](primera-capa-intervalo.csv) y buscá su valor en la primera columna, sin puntos de miles. Cada fila contiene todas sus primeras escrituras repetidas. También están disponibles la [muestra original](primera-capa-muestra.csv), la [distribución por capa](distribucion.csv) y el [verificador](primeras_capas.py).

## Cómo leer una capa

Cada letra ocupa una de 22 columnas. La altura de esa columna es la cantidad de veces que se usa la letra. Reordenar las mismas letras deja el punto intacto. La **capa 0** contiene las escrituras más cortas de cada número. La **capa +e** contiene todas las que usan exactamente $e$ letras adicionales. El exceso mide longitud, independientemente de cuántos canjes haya que realizar para llegar a la escritura.

Por ejemplo, **803** se escribe con dos tav y una guímel, tres letras en total. El primer reparto idéntico usa once ayin y once guímel. Son 22 letras, así que aparece en **+19**. Al dibujar las cantidades de esas dos letras, el punto (11, 11) está sobre el mismo rayo que (1, 1), de valor 73. Hay diez puntos enteros intermedios. Cada uno representa un número menor que 803.

### Casos de la conversación

| Número | Mínimo | Primera longitud repetible | Capa | Rayos | Un reparto que la alcanza |
|---:|---:|---:|---:|---:|---|
| 403 | 2 | 26 | +24 | 1 | 13 × (30 + 1) |
| 803 | 3 | 22 | +19 | 1 | 11 × (70 + 3) |
| 4.003 | 11 | — | — | 0 | Primo |
| 4.103 | 12 | 33 | +21 | 1 | 11 × (300 + 70 + 3) |
| 4.303 | 12 | 39 | +27 | 1 | 13 × (300 + 30 + 1) |
| 4.403 | 12 | 28 | +16 | 2 | 7 × (400 + 200 + 20 + 9) |
| 4.803 | 13 | 15 | +2 | 1 | 3 × (4 × 400 + 1) |
| 5.621 | 16 | 21 | +5 | 1 | 7 × (2 × 400 + 3) |
| 8.003 | 21 | 159 | +138 | 3 | 53 × (100 + 50 + 1) |
| 12.003 | 31 | 33 | +2 | 1 | 3 × (10 × 400 + 1) |

En 4.403, la otra posibilidad es siete veces 300 + 300 + 20 + 9. En 8.003, los otros bloques de 151 son 80 + 70 + 1 y 90 + 60 + 1. Los tres bloques de 151 tienen la misma longitud y ocupan columnas distintas.

## Qué se ve desde el origen

La relación geométrica es una **dilatación**. Repetir un bloque $k$ veces multiplica por $k$ las 22 coordenadas. Si dividimos todas las cantidades de letras por su máximo común divisor llegamos al primer punto entero de ese rayo. Esta es la noción habitual de [visibilidad de puntos enteros](https://arxiv.org/abs/1608.02703). Se excluye la escritura de puras álef porque repetir unidades daría una coincidencia trivial hasta en los primos.

Sobre un mismo rayo solo puede haber un punto de valor $n$ porque al multiplicar las coordenadas también se multiplica el valor. Así, dos escrituras distintas de $n$ corresponden a dos rayos distintos. Un mismo punto puede admitir varios repartos. En 28, las cuatro záyin de 7 se pueden separar en dos pares o en cuatro letras sueltas. Es un solo punto.

**En 3.317 de los 7.216 compuestos aparecen varios rayos a la vez.** En total se contaron 16.195 rayos en las primeras capas de esos 7.216 números, contando cada escritura una vez. En ocho números empatan incluso dos cantidades de grupos diferentes.

| Número | Primera capa | Letras totales | Cantidades de grupos | Rayos |
|---:|---:|---:|---:|---:|
| 23.177 | +17 | 77 | 7 y 11 | 22 |
| 25.333 | +11 | 77 | 7 y 11 | 2 |
| 29.939 | +14 | 91 | 7 y 13 | 3 |
| 31.213 | +11 | 91 | 7 y 13 | 2 |
| 40.817 | +15 | 119 | 7 y 17 | 3 |
| 45.331 | +27 | 143 | 11 y 13 | 9 |
| 45.619 | +17 | 133 | 7 y 19 | 11 |
| 46.189 | +25 | 143 | 11 y 13 | 4 |

En **23.177**, la escritura más corta usa 60 letras. Al llegar a 77 letras, aparecen **19** maneras de repetir siete veces un bloque de 3.311 y **3** maneras de repetir once veces un bloque de 2.107. Por ejemplo, el primer bloque puede usar ocho tav, 100, 10 y 1. El segundo puede usar cinco tav, 100 y 7. Los 22 rayos son el máximo observado en todo el intervalo. Que su cantidad coincida con el tamaño del alfabeto no establece una ley.

El extremo opuesto en longitud es **44.521**. Pasa de 114 a 633 letras, un exceso de 519. Se repite 211 veces un bloque de valor 211. Hay cinco formas mínimas para ese bloque, todas con 200 y una pareja que suma 11.

## Cuánto influye la selección de números

| Conjunto | Compuestos | Mediana de la primera capa | Hasta +5 inclusive |
|---|---:|---:|---:|
| Parejas del estudio previo | 7.216 | +34 | 32 |
| Del 4.400 al 47.999 sin múltiplos de 2, 3 o 5 | 7.279 | +34 | 32 |
| Del 4.400 al 47.999 sin filtros | 39.253 | +3 | 28.153 |
| Del 2 al 47.999 sin filtros | 43.052 | +3 | 30.982 |

Mantener la misma franja permite ver que el cambio principal de mediana se produce al quitar el filtro de divisibilidad. El requisito adicional de formar parejas separadas por una tav deja fuera a 63 compuestos de la franja filtrada. Estos recuentos describen los intervalos indicados.

En la muestra, la capa más frecuente es **+14** con 293 compuestos. La primera aparición se reparte entre 455 capas distintas.

| Capas | Casos nuevos | Acumulado |
|---|---:|---:|
| +5 | 32 | 32 |
| +6 a +10 | 256 | 288 |
| +11 a +20 | 1.818 | 2.106 |
| +21 a +34 | 1.543 | 3.649 |
| +35 a +100 | 1.793 | 5.442 |
| +101 a +205 | 1.058 | 6.500 |
| +206 a +519 | 716 | 7.216 |

## Cómo se certificó que era la primera

Se partió de los productos de la tabla de multiplicar en el intervalo estudiado, incluyendo ambas orientaciones. Para cada reparto $n=k\,m$ en $k\ge2$ bloques idénticos de valor $m\ge2$, un bloque necesita al menos $L_{\min}(m)$ letras. Las $k$ copias necesitan al menos $k\,L_{\min}(m)$ y repetir una escritura mínima del bloque alcanza exactamente esa longitud. Por eso basta comparar esas longitudes para **todos** los repartos del número y conservar los empates. A la menor se le resta $L_{\min}(n)$.

En 803, por ejemplo, once bloques de 73 requieren 22 letras y 73 bloques de 11 requieren 146. En 5.291, once bloques de 481 necesitan 33 letras, mientras que trece bloques de 407 necesitan 26. La menor cantidad de copias no siempre da la menor longitud.

El cálculo usa descomposiciones multiplicativas conocidas para describir la geometría. No establece una ventaja para hallar factores. La [longitud mínima](../espacio-vertical-22/INFORME.md) se contrastó para cada entero contra un recuento de [particiones con valores permitidos](https://dlmf.nist.gov/26.10). Para cada bloque ganador se enumeraron todas sus escrituras mínimas.

### Controles reproducibles

Desde la raíz del proyecto, con Python 3.9 o posterior y sin dependencias externas, ejecutá

```sh
python3 -B investigacion/geometria-22-letras/primeras_capas.py
```

- La tabla de productos y una criba independiente deben coincidir sobre qué enteros son compuestos. Para cada uno se contrasta la primera longitud con todas las parejas de divisores obtenidas por división directa.
- Las escrituras se deduplican por su vector. El segundo recuento usa inclusión y exclusión. Una escritura repartible en $a$ y en $b$ grupos también es repartible en su mínimo común múltiplo. Esto permite recalcular el número de rayos sin listar los vectores.
- Se enumeraron todas las escrituras de los enteros de 2 a 35 y se reprodujeron los recuentos de las primeras seis capas del estudio previo por resto, incluida la separación de pares mixtos.
- El programa compara los tres CSV con los resultados recalculados. La opción `--generar` vuelve a escribirlos. En `cantidades_de_grupos` figuran todos los repartos óptimos. En `repartos_por_rayo` cada vector se expresa una sola vez usando su máximo número de grupos. La barra vertical separa las alternativas.
