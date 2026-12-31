# Diagonales que conservan una ventaja después de la criba

El salto **20.806** en la grilla de 160 columnas conservó una ventaja al cribar hasta 97. Entre los destinos que pasaron la criba, resultaron primos el **32,52 %** frente al **31,95 %** de tres saltos cercanos. La ventaja se explica por **101 y 103**, que quedaron fuera de esa criba. Al extenderla hasta 997, las tasas quedaron en 47,49 % y 47,54 %. La criba hasta 997 deja pasar menos candidatos y los que quedan tienen mayor proporción de primos.

## Qué medimos

La fila de $n=400q+r$ es $q$. Su columna es $r$, uno de los 160 restos coprimos con 400 si $n$ es un primo mayor que 5. Escribimos $20.806=52\cdot400+6$. Este salto avanza 52 filas y mueve el resto 6 unidades, con un acarreo cuando cruza el borde de la fila. El ensayo anterior de [798, 800 y 802](../historia-160/INFORME.md) había mostrado una diferencia que desaparecía al cribar hasta 97. Ahora cubrimos los 16.000 saltos pares de 2 a 32.000.

En todos los saltos se parte del mismo conjunto de primos y se cuentan dos cosas por separado. Primero, cuántos destinos sobreviven a la criba. Segundo, cuántos de esos destinos son realmente primos. La tasa se calcula sobre los sobrevivientes de cada salto. Un origen y un destino pueden tener muchos primos intermedios.

Se cribaron 20 bloques de un millón de enteros para ajustar y seleccionar resultados. Se evaluaron otros 32 bloques de un millón, cada uno con margen de 32.000 y con separación suficiente para que los bloques no se superpongan. La verdad de primalidad en estos bloques de doce cifras se obtuvo por división con todos los primos hasta la raíz cuadrada, usando una criba segmentada. Los conteos de pares se calcularon con correlación discreta y se cotejaron con recuentos directos.

## Resultados de los 32 bloques reservados

El grupo principal comprende 33 saltos de la forma $2pq\le32.000$ con $97<p<q$ primos y al menos un control válido. Para cada salto se eligieron como controles sus vecinos a distancia 2, 4 o 6 cuyos factores primos entran todos en la criba hasta 97. El salto 20.806 se comparó con 20.800, 20.808 y 20.812.

| Criba | Saltos | Tasa de destinos primos | Controles | Ventaja en puntos porcentuales, intervalo del 95 % |
|---:|---|---:|---:|---:|
| 97 | 20.806 | 32,518 % | 31,945 % | +0,573 [0,375 a 0,766] |
| 97 | Grupo de 33 | 32,464 % | 31,894 % | +0,570 [0,534 a 0,607] |
| 997 | 20.806 | 47,490 % | 47,543 % | −0,053 [−0,331 a 0,228] |
| 997 | Grupo de 33 | 47,508 % | 47,488 % | +0,021 [−0,028 a 0,068] |

Los intervalos se calcularon con 10.000 remuestreos por bloque. Un mismo primo de origen puede aportar varios saltos. Contar cada uno como observación independiente daría una incertidumbre demasiado baja.

En el barrido exploratorio, siete de los ocho saltos elegidos con criba hasta 97 conservaron un exceso frente a sus vecinos en la reserva, aun con el ajuste de Bonferroni para 16 comparaciones. Ejemplos son 22.018, 21.614 y 28.222, todos con factores primos por encima de 97. **Con criba hasta 997, ninguno de los ocho elegidos para ese filtro conservó una ventaja detectable.** La [tabla de contrastes](diagonales.csv) conserva los denominadores y la corrección.

### Réplica con una criba intermedia

Se repitió el contraste en 48 bloques adicionales de un millón de enteros. La criba intermedia añadió exactamente **101 y 103** a la lista de primos hasta 97. Los destinos de 20.806 que ya pasaban se mantuvieron idénticos. En los controles la tasa de primalidad subió de 31,880 % a 32,522 %.

| Criba | 20.806 | Controles cercanos | Diferencia en puntos porcentuales |
|---|---:|---:|---:|
| Hasta 97 | 32,584 % | 31,880 % | +0,704 [0,535 a 0,877] |
| Hasta 97 más 101 y 103 | 32,584 % | 32,522 % | +0,062 [−0,108 a 0,236] |
| Hasta 997 | 47,529 % | 47,467 % | +0,062 [−0,158 a 0,288] |

Si se usan solo los orígenes donde **ambos** destinos de cada comparación pasan la criba, la ventaja de 20.806 baja de +0,916 a +0,263 y luego a +0,162 puntos. El último intervalo fue [−0,161 a +0,493]. Al agrupar los 33 saltos, la ventaja con criba hasta 997 fue +0,007 puntos [−0,032 a +0,047], y con orígenes comunes fue −0,003 puntos [−0,074 a +0,065]. El pequeño exceso nominal de 798 a 997 en el barrido tampoco se repitió al compararlo con 800 y 802. El [CSV de la réplica](replica-diagonales.csv) identifica la criba intermedia con 103 y distingue los dos denominadores.

## La cuenta modular

Tenemos $20.806=2\cdot101\cdot103$. Al sumar esa cantidad a un primo mayor que 103, el destino conserva su resto módulo 101 y módulo 103. Para cada primo $\ell$ de esos dos, hay $\ell-1$ restos posibles del origen. Si $\ell$ divide al salto, todos conservan un destino libre de $\ell$. Si no lo divide, exactamente uno produce un destino divisible por $\ell$. Al comparar con saltos cuyas factorizaciones solo tienen primos hasta 97, el cociente de las proporciones de clases admitidas por estos dos divisores es

$$\frac{100}{99}\cdot\frac{102}{101}=\frac{3400}{3333}=1,02010\ldots$$

Es un aumento relativo de aproximadamente 2,01 % en la cantidad de clases admitidas por 101 y 103. El cociente empírico de tasas de primalidad fue aproximadamente 1,018 en la reserva. La cuenta modular es exacta sobre un período completo. Su aplicación a las tasas de primos tiene el alcance de una comparación empírica y es coherente con los factores locales usados por [Lemke Oliver y Soundararajan](https://arxiv.org/abs/1603.03720) al estudiar la distribución de primos consecutivos.

En las búsquedas recreativas con $N=2jF+1$ y $F$ potencia de 3, el cambio numérico de un salto de $u$ posiciones es $2uF$. Los divisores primos del cambio que quedan fuera de la criba grande solo pueden venir de $u$. En una ventana con $1\le u\le65.600$ no caben dos factores primos distintos mayores que 10.000. El mayor factor relativo que pueden aportar los divisores del salto contra un salto sin esos factores está acotado por $10.000/9.999$ con criba hasta 10.000. Con criba hasta 65.536 queda acotado por $65.536/65.535$. Estas cotas cubren ese mecanismo modular. El costo total de buscar también depende del orden, el tamaño de la ventana, los exponentes y las pruebas.

## Predicción del próximo primo ordinario

Comparamos una tasa constante entre supervivientes, una tasa aprendida de los pares y otra aprendida solo de los casos en que todos los supervivientes anteriores fallaron. El ajuste usa el mismo universo de candidatos conocido al comenzar cada pronóstico. La mediana se evalúa por su distancia al salto real. Se usa la posición de mayor probabilidad para el acierto exacto.

| Criba | Consultas | Aciertos exactos de cada modelo | Error absoluto medio de los tres modelos |
|---:|---:|---:|---:|
| 97 | 1.230.377 | 392.991 (31,94 %) | 14,699 enteros |
| 997 | 1.230.377 | 585.078 (47,55 %) | 13,057 enteros |

Los tres modelos tuvieron el mismo número de aciertos y el mismo error absoluto. El error cuadrático de la probabilidad de llegar en 24 unidades fue ligeramente menor con la tasa constante en ambos filtros. El salto 20.806 describe pares lejanos. La mayoría de las consultas termina mucho antes, dentro de la misma fila o en la siguiente.

## Predicción y velocidad a 299 y 1.000 cifras

Usamos la familia especial $N=2jF+1$ del [ensayo anterior](../distancias-160/INFORME.md). El próximo primo de la familia puede saltar otros primos ordinarios. El ajuste se reconstruyó a partir de los 4.097 primos guardados de 299 cifras. A 1.000 cifras se trasladó la tasa de referencia con el cambio de escala y de criba. Se evaluó en ocho regiones nuevas por tamaño. Dentro de cada región se parte sucesivamente del último primo certificado en orden creciente. Todos los métodos reciben el mismo origen en cada consulta.

| Cifras | Consultas | Error de la criba sola | Error con diagonales | Aciertos exactos |
|---:|---:|---:|---:|---:|
| 299 | 256 | 146,875 | 147,371 | 6 en ambos casos |
| 1.000 | 48 | 477,333 | 476,125 | 0 en ambos casos |

El error está en pasos de $j$. La reducción a 1.000 cifras fue de 1,208 pasos [0,500 a 1,979], cerca de **0,25 %** del error de referencia. También bajó ligeramente el error probabilístico. El cambio se observó en estas ocho regiones y todavía requiere una réplica independiente. No se tradujo en aciertos exactos.

Se cronometró el tiempo hasta **algún** primo certificado. Los órdenes creciente y por diagonales usan la misma progresión, la misma criba y Pocklington. Proth comienza desde el mismo entero de partida y usa su propia familia con potencia de 2. La criba de candidatos llega hasta 10.000 a 299 cifras y hasta 65.536 a 1.000 cifras.

| Cifras | Pocklington creciente | Pocklington por diagonales | Proth |
|---:|---:|---:|---:|
| 299 | 6,80 ms | 6,85 ms | 7,06 ms |
| 1.000 | 420,99 ms | 465,03 ms | 513,49 ms |

A 1.000 cifras, priorizar las diagonales examinó 105,35 candidatos por consulta frente a 94,75 en orden creciente. Tardó el **10,46 %** más en promedio. La razón de tiempos creciente/diagonales fue 0,905 [0,814 a 0,984]. El resultado frente a Proth varió demasiado entre regiones para sostener una ventaja. A 299 cifras los dos intervalos de velocidad incluyeron 1. Para incluir las dependencias, el remuestreo fue por regiones completas. En orden por diagonales se llegó al mismo siguiente primo en 105 de 256 consultas a 299 cifras y en 29 de 48 a 1.000 cifras.

Se midió por separado el costo de producir el primer primo de cada región y los 86 ms del ajuste con datos ya guardados. Al repartirlos entre las consultas de cada tamaño, la búsqueda con diagonales promedió 7,34 ms a 299 cifras y 491,87 ms a 1.000 cifras, frente a 6,96 y 446,04 ms en orden creciente. Queda fuera de ese ajuste el costo de producir el archivo histórico original, que había sido de unos 33 s.

**Resultado.** Una diagonal puede conservar un exceso de pares primos cuando sus divisores quedan fuera de la criba. En este ensayo, ampliar la criba explica la ventaja medible y predice mejor el salto ordinario. A 1.000 cifras apareció una mejora de aproximadamente un paso para la mediana prevista, junto con un aumento del tiempo hasta el certificado.

## Archivos y reproducción

- [Protocolo](PLAN.md), [saltos del grupo principal](familias.csv), [barrido reservado](diagonales.csv) y [réplica](replica-diagonales.csv).
- [Pronósticos resumidos](resumen-pronostico.csv), [saltos grandes](saltos.csv), [tiempos resumidos](resumen-tiempos.csv) y [búsquedas con testigos](busquedas.csv).

Se usaron Python 3.12.16, NumPy 2.3.5 y python-flint 0.9.0 con FLINT 3.6.0 en macOS arm64. Se verificaron 928 certificados, contando las 912 búsquedas y los 16 primos de origen. Se comprobó la distancia de los 304 primeros éxitos mediante una segunda criba y el descarte por Fermat. De las 83.898 posiciones intermedias compuestas, 14.320 necesitaron ese segundo descarte. El verificador de los datos ordinarios cotejó el primer bloque reservado de forma directa y contrastó una muestra predeterminada de primalidades con FLINT. Una primera corrida de tiempo se reinició porque la banda de exclusión computada para un piloto previo de 1.000 cifras cubría todo el rango. Se sustituyó esa banda por el intervalo real del piloto antes de obtener tiempos de 1.000 cifras. Los tiempos del intento interrumpido quedaron fuera de este informe.

Para auditar los datos en esta carpeta se puede ejecutar `python3 -B verificar.py`. Para repetir el estudio, copiar los programas a otra carpeta al mismo nivel, conservando las carpetas hermanas. Los comandos de medición y réplica crean archivos nuevos. El resumen regenera solo sus dos tablas.

~~~sh
export OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1
python3 -B ordinarios.py
python3 -B grandes.py
python3 -B replica.py
python3 -B verificar.py
python3 -B resumen.py
~~~
