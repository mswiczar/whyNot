# ¿Se sostienen las primeras columnas de 400, 1.495 y 613?

**Ninguna tabla conservó la columna líder de un rango al siguiente.** La mayor permanencia dentro de los diez primeros se vio en la tabla de 400. Su resto **299** quedó **tercero, noveno y quinto** en las tres bandas mayores. En la de 1.495, el resto **1.019** pasó del segundo puesto cerca de $10^{12}$ al primero cerca de $10^{14}$. La prueba dentro de cada rango no mostró una ventaja repetida para los líderes seleccionados en su primera mitad.

## Los mismos primos en tres tablas

Se usaron los mismos 64 bloques del [censo de 613](../ranking-613/INFORME.md). Las cuatro bandas abarcan 19.616.000 enteros consecutivos cada una y reúnen **3.230.165 primos**. Cada primo se contó una vez en cada tabla, según su resto. La cuenta de primos y de candidatos que pasaron la criba hasta 997 reprodujo el CSV de 613 en cada resto de cada bloque.

Hay **160** columnas admisibles en 400, **1.056** en 1.495 y **612** en 613. Dentro de cada banda, hay 49.040 candidatos impares por columna de 400, 16.000 por columna de 613 y 6.560 o 6.561 por columna de 1.495. Todos los enteros de la muestra superan a los divisores de los tres anchos, por lo que excluir restos no coprimos no elimina ningún primo de las bandas. El mismo rótulo en dos anchos distintos representa conjuntos distintos de enteros.

| Banda | Ancho 400 | Ancho 1.495 | Ancho 613 |
|---|---|---|---|
| Cerca de $10^8$ | **253** (6.748), 17 (6.720), 173 (6.702) | **803** (1.068), 119 (1.057), 268 (1.056) | **126** (1.797), 191 y 310 (1.794 cada uno) |
| Cerca de $10^{10}$ | **249** (5.489), 71 (5.451), 299 (5.424) | **191** (867), 1.253 (861), 346 (860) | **530** (1.483), 602 (1.468), 587 (1.467) |
| Cerca de $10^{12}$ | **241** (4.557), 71 (4.545), 171 (4.544) | **777** (743), 1.019 (729), 886 (727) | **496** (1.230), 53 (1.225), 286 y 338 (1.220 cada uno) |
| Cerca de $10^{14}$ | **289** (3.919), 337 (3.914), 7 (3.913) | **1.019** (635), 397 (634), 491 (629) | **593** (1.067), 491 (1.066), 433 (1.062) |

Cada celda muestra el resto y la cantidad de primos. Al ordenar por primos por candidato impar en lugar de por conteo, **los doce líderes quedaron iguales**. [Ranking completo y tasas](ranking.csv) · [Líderes y exposiciones](lideres.csv)

Como referencia también se contaron los primos acumulados hasta 100.000, un millón y diez millones. Cerca del primer millón, 400 tiene por líder al resto 127 con 518 primos. En 1.495 empatan 687 y 1.141 con 89, y en 613 empatan 57 y 103 con 144. Los acumulados comparten los primos anteriores. Por eso el contraste de permanencia usa las bandas disjuntas. [Conteos acumulados](acumulados.csv)

## Cuánto se repiten los primeros diez

| Ancho | De $10^8$ a $10^{10}$ | De $10^{10}$ a $10^{12}$ | De $10^{12}$ a $10^{14}$ | De primera a segunda mitad de cada banda |
|---:|---:|---:|---:|---|
| 400 | 0 | 2 | 1 | 0, 1, 1, 1 |
| 1.495 | 0 | 0 | 1 | 0, 0, 0, 0 |
| 613 | 0 | 1 | 1 | 0, 0, 0, 0 |

En 400 se repitieron más columnas. La comparación incluye solo 160 columnas para ese ancho, frente a 1.056 y 612 para los otros dos. Como referencia matemática, dos listas independientes de diez columnas escogidas al azar compartirían en promedio $100/m$ restos si hay $m$ columnas. Eso da 0,625 para 400, 0,095 para 1.495 y 0,163 para 613. La referencia ayuda a interpretar el solapamiento. Los rankings observados vienen de los mismos primos expresados en tres tablas.

Se desempataron los grupos exactos de diez por resto ascendente. Los solapamientos anteriores se mantienen al incluir todos los empates en el décimo puesto y al seleccionar por tasa por candidato impar. Ningún resto estuvo entre los diez primeros en las cuatro bandas. El 299 de la tabla de 400 fue el único que ocupó ese grupo en tres de ellas. En la primera banda había quedado 25.º. [Comparaciones, empates y correlaciones](concordancia.csv)

## ¿Elegir los primeros sirve en el tramo nuevo?

Se fijaron los diez líderes de la primera mitad de cada banda y se midió la proporción de primos en esas mismas columnas en la segunda. En los tres anchos y en las cuatro bandas, la comparación por candidato impar, y también por candidato que pasó la criba hasta 997, arrojó intervalos descriptivos que incluyen la igualdad con las demás columnas.

Al pasar de una banda completa a la siguiente, hubo una señal pequeña en una comparación de 400. Los diez seleccionados cerca de $10^{10}$ dieron **0,65 %** más primos por candidato impar que las demás columnas cerca de $10^{12}$ [0,06 % a 1,22 %]. La diferencia ajustada por criba fue **0,69 %** [0,11 % a 1,24 %]. En las otras transiciones de ese ancho los intervalos incluyeron la igualdad. Esa señal aislada entre nueve comparaciones no confirma una ventaja repetida. [Mitades](mitades.csv) · [Bandas sucesivas](traslado.csv)

**El resultado práctico** es que el ancho 400 mostró el caso más visible de permanencia entre los primeros diez, con el resto 299. Elegir columnas por el ranking anterior no produjo un aumento estable de la tasa de primos en las muestras posteriores. Esta comparación usa primos ordinarios de esas bandas. Las familias de potencias de tres usadas para certificar primos de 5.000 cifras tienen un universo distinto.

## Verificación y reproducción

La separación por restos reutiliza la criba segmentada exacta de 613 y coteja 39.168 celdas de ese censo, tanto en primos como en sobrevivientes hasta 997. Se recalcularon por separado con FLINT todos los impares del último bloque de cada banda, **2.452.000 candidatos** en total. Coincidieron los recuentos por resto en los tres anchos. Los intervalos son descriptivos y se obtienen con 10.000 remuestreos de bloques completos.

El [plan](PLAN.md) conserva los rangos, los criterios de ranking y las pruebas de permanencia. Para repetir el conteo con Python 3.12, NumPy y python-flint, copiá ambos programas a una carpeta vacía junto a una copia del directorio hermano de 613.

~~~sh
python3 -B censo_comparado.py
python3 -B resumir.py
~~~
