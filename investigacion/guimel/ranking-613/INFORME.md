# ¿Qué columnas de 613 tienen más primos?

**El primer puesto cambió en las cuatro bandas medidas.** Los líderes fueron los restos **126, 530, 496 y 593** cerca de $10^8$, $10^{10}$, $10^{12}$ y $10^{14}$, respectivamente. Los diez primeros de la primera mitad de cada banda quedaron todos fuera de los diez primeros de la segunda.

## Conteo por banda

Cada columna identifica el resto al dividir un primo por 613. La columna 0 contiene un único primo, el propio 613, y se cuenta por separado. Los 612 restos no nulos tienen exactamente **16.000 candidatos impares** cada uno en cada banda. Las bandas contienen 19.616.000 enteros consecutivos, con el mismo ancho. Sus inicios se alinearon al primer múltiplo de 1.226 a partir de cada umbral.

| Banda | Primos en la banda | Primer resto | Siguientes puestos |
|---|---:|---|---|
| Cerca de $10^8$ | 1.059.522 | **126**, 1.797 primos | 191 y 310, 1.794 cada uno |
| Cerca de $10^{10}$ | 852.586 | **530**, 1.483 | 602, 1.468 · 587, 1.467 |
| Cerca de $10^{12}$ | 709.018 | **496**, 1.230 | 53, 1.225 · 286 y 338, 1.220 cada uno |
| Cerca de $10^{14}$ | 609.039 | **593**, 1.067 | 491, 1.066 · 433, 1.062 |

En total se contaron 3.230.165 primos ordinarios en las cuatro bandas. En la banda mayor, por ejemplo, el promedio fue de 995,16 primos por columna. Solo **un primo** separó al primer lugar del segundo. [Orden de los 612 restos](ranking.csv) · [Datos por bloque](bloques.csv)

Como referencia, hasta un millón los restos **57 y 103** empatan con **144 primos cada uno**. Hasta 100.000 lidera 324 con 24, y hasta 10 millones lidera 249 con 1.135. Estos conteos son acumulados. Para comprobar si un líder vuelve a destacar se usan las bandas separadas de la tabla. [Conteos acumulados](acumulados.csv)

## ¿Se sostiene el orden?

Se compararon los diez primeros de cada banda. Para seleccionar exactamente diez se eligió el resto menor al desempatar. En las seis comparaciones entre pares de bandas, cuatro compartieron **cero** columnas y dos compartieron **una**. Los restos compartidos fueron 247 entre $10^{10}$ y $10^{12}$, y 352 entre $10^{12}$ y $10^{14}$. La correlación de rangos de Spearman, con empates promediados, quedó entre −0,044 y +0,043. [Concordancia de los rankings](concordancia.csv)

También dividimos cada banda en ocho bloques iniciales y ocho posteriores. Se fijaron los diez restos líderes del tramo inicial y se midió su tasa en el tramo posterior. La lista posterior no compartió ninguna de esas columnas, incluso al incluir los empates en el décimo puesto de ambos tramos. Por candidato impar, la tasa de los elegidos respecto de las demás columnas quedó entre **0,990 y 1,001** según la banda. Al restringir el conteo a los candidatos que ya pasaron la criba hasta 997, la razón quedó entre **0,999 y 1,002** al redondear a tres decimales. Todos los intervalos descriptivos por bloques incluyeron la igualdad. [Comparación entre mitades](mitades.csv) · [Transferencia a la banda siguiente](traslado.csv)

Los restos **1 y 7**, que habíamos comparado en la búsqueda de primos de 5.000 cifras, tampoco dominaron estos rangos ordinarios. El resto 7 contó 82, 42, 13 y 1 primo más que el resto 1 en las cuatro bandas, sucesivamente. Los intervalos descriptivos de esa comparación incluyen igualdad. El censo y la búsqueda de 5.000 cifras cuentan primos en conjuntos distintos. [Restos 1 y 7](restos-1-y-7.csv) · [Ensayo de 5.000 cifras](../613-columnas/INFORME.md)

## Interpretación y verificación

Para un módulo fijo, el teorema de los números primos en progresiones aritméticas da la misma proporción asintótica a los restos coprimos cuando se acumula el conteo hasta un límite creciente. Eso no fija una clasificación en tramos finitos. En los tramos de este censo, elegir una columna porque acababa de quedar arriba no dio una ventaja que se sostuviera en la muestra reservada. [Teorema de los números primos en progresiones](https://personal.science.psu.edu/rcv4/568s20/568chapter11.pdf)

El censo utiliza una criba segmentada exacta sobre candidatos impares, con primos base hasta la raíz del extremo de cada banda. Se realizaron 10.240 comprobaciones con FLINT en muestras fijadas por semilla, más un cotejo de 122.600 impares consecutivos en los dos bordes de la banda mayor. Todos coincidieron. Los intervalos usan 10.000 remuestreos de bloques completos de 1.226.000 enteros. Describen la variación de estas muestras.

El [plan](PLAN.md) fija el tamaño y la posición de las bandas. Para repetir el censo, correr en una carpeta vacía con los dos programas, Python 3.12, NumPy y python-flint.

~~~sh
python3 -B contar.py
python3 -B resumir.py
~~~
