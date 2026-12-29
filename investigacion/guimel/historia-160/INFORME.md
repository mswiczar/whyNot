# ¿Anticipan las 160 columnas dónde aparece el próximo primo?

**El historial conjunto no mejoró de manera reproducible la distancia prevista ni el tiempo hasta un primo certificado.** Sí encontramos un patrón claro al avanzar dos filas. Entre los mismos 153.892 primos de partida, llegar a otro primo fue 2,545 veces más frecuente al sumar 798 que al sumar 802. La divisibilidad por 3, 7 y 19 explica por qué esas direcciones son tan distintas. Entre los destinos que superaron la criba hasta 97, las tasas fueron 32,79 % y 32,76 %.

## Qué sucede dos filas más arriba

Cada columna corresponde a un resto $r$ coprimo con 400. En la escritura $p=400q+r$, subir dos filas y cambiar dos unidades da tres destinos naturales. Se eligieron las 78 columnas cuyos tres destinos siguen dentro de la fila y son coprimos con 400. Se usaron **los mismos primos de partida** para las tres mediciones. Estos pares pueden tener otros primos entre sus extremos.

| Destino | Cambio de resto | Destinos primos | Sobre los 153.892 orígenes | Pasan la criba | Primos entre los que pasan |
|---|---:|---:|---:|---:|---:|
| $p+798$ | −2 | 27.207 | 17,68 % | 82.971 | 32,79 % |
| $p+800$ | 0 | 10.750 | 6,99 % | 32.710 | 32,86 % |
| $p+802$ | +2 | 10.691 | 6,95 % | 32.632 | 32,76 % |

Los puntos de partida son primos ordinarios de doce cifras. La diferencia entre +798 y +802 fue de 10,73 puntos porcentuales. Una vez aplicado el filtro, la diferencia quedó en 0,029 puntos, con intervalo del 95 % entre −0,60 y +0,67 puntos. El denominador de esa última comparación cambia en cada dirección.

### Demostración de la relación aritmética

Como $400=399+1$ y $399=3\cdot7\cdot19$, se cumple

$$400q+r\equiv q+r\pmod{399}.$$

Subir una fila y bajar una unidad de resto conserva esa clase, siempre que el desplazamiento siga en la fila. Dos movimientos dan una diferencia par de 798. Como todo primo de partida del ensayo es mayor que 19, **$p+798$ evita automáticamente los divisores 3, 7 y 19**. En $p+800$ y $p+802$ los cambios módulo 399 son 2 y 4. Ambos son coprimos con 399.

Entre los 399 restos hay $(3-1)(7-1)(19-1)=216$ coprimos. Con el desplazamiento 798 se conservan los 216. Con 800 u 802, para cada primo $\ell$ de la lista se prohíben dos clases distintas de origen, 0 y la opuesta al desplazamiento. Por el teorema chino del resto quedan $(3-2)(7-2)(19-2)=85$ clases. El cociente de conteos es $216/85=2,54118$. El cociente observado de pares de primos fue $27.207/10.691=2,54485$.

La cuenta 216 contra 85 es exacta para estos tres divisores. No es una demostración de una proporción exacta de primos. El efecto es coherente con los factores de la [conjetura de Hardy y Littlewood sobre pares de primos](https://maths-people.anu.edu.au/~hansons/Talks/gaps%20between%20primes.pdf#page=23). Los [sesgos de residuos consecutivos estudiados por Lemke Oliver y Soundararajan](https://arxiv.org/abs/1603.03720) tratan otra pregunta, donde además tiene que faltar todo primo intermedio.

En cada una de las 160 columnas, el filtro de estos tres divisores excluye 183 de cada 399 filas. En la familia especial de potencias de 3 descrita abajo, el número ya es 1 módulo 3. Para 7 y 19 se excluyen 25 de cada 133 filas. El programa comprueba ambos recuentos en las 160 columnas.

### Usar tres columnas para hacer un pronóstico real

Esta [prueba adicional](DIAGONALES.md) se diseñó después del ensayo principal. Se reservaron otros veinte bloques nuevos. Para cada posición $x$ se consultó únicamente si $x-798$, $x-800$ y $x-802$ eran primos. Las ocho combinaciones posibles de esas respuestas estiman la probabilidad de éxito del candidato con un suavizado de 256 observaciones de la tasa común.

| Filtro previo | Aciertos exactos del control | Con tres antecedentes | Error medio del control | Con tres antecedentes |
|---|---:|---:|---:|---:|
| Solo 2 y 5 | 6,93 % | 10,29 % | 15,904 | 15,915 |
| Todos los primos hasta 97 | 32,85 % | 32,85 % | 14,170 | 14,170 |

Se hicieron 315.868 predicciones justo después de un primo en cada variante. El filtro más simple deja información que las diagonales pueden aprovechar para elegir el salto exacto. La criba hasta 97 ya resuelve esas exclusiones directamente. Los [conteos de destinos](diagonales.csv) y [resultados por bloque](tres-columnas.csv) conservan las dos mediciones por separado.

## El ensayo principal con las 160 columnas

**Cómo se define el pasado.** En el [sistema de whyNot](../../espacio-vertical-22/INFORME.md), la altura aditiva mínima de $400q+r$ es $L=q+w(r)$, donde $w(r)$ es la cantidad de cifras no nulas de $r$. El orden de los números puede cambiar al agruparlos por altura. Al abrir la fila numérica $q$ usamos todas las columnas hasta $q-1$. Para la altura $L=q$, cada columna aporta su valor en la fila $q-w(r)$. Esto deja completos los dos historiales sin mirar datos posteriores al corte.

**Cómo se hizo el ajuste.** Para cada candidato se observaron ventanas de 1, 4 y 16 filas, alineadas de las dos maneras. Se contaron los primos de la propia columna, de grupos circulares de 9 y 33 columnas, de columnas que comparten unidad, decena, centena o peso y de las 160 juntas. También se usaron productos de dos conteos y cambios de actividad reciente respecto a las últimas 16 filas. Se ajustó una regresión logística con variables estandarizadas y penalización cuadrática de 0,002 por observación. El [plan](PLAN.md) identifica la versión conjunta como principal.

El control convencional asignó la misma tasa de éxito estimada en el aprendizaje a todos los candidatos que superaron la criba. Con tasas individuales $h_i$ se estimó la probabilidad de primera llegada como $h_i\prod_{j<i}(1-h_j)$. Para medir el error absoluto se usó la mediana de esa distribución y para contar aciertos exactos se usó la posición más probable. La columna Brier registra el error cuadrático de la probabilidad de llegada dentro del horizonte. Un resultado menor es mejor.

**Resultados ordinarios.** Se aprendió en doce bloques de 1.000 filas desde $10^{11}$ y se evaluó en veinte desde $10^{11}+10^8$. Los comienzos se separaron por 500.000 unidades. El ensayo adicional comenzó en $10^{11}+2\cdot10^8$. La criba de predicción usó los primos hasta 97. Una criba completa determinó los resultados. El modelo recibió únicamente datos anteriores a la apertura de la fila. Sus prioridades permanecieron fijas durante esa fila, incluso cuando la consulta partía de un primo dentro de ella.

| Corte de evaluación | Consultas | Salto real medio | Error de criba / conjunto | Aciertos de criba / conjunto |
|---|---:|---:|---:|---:|
| Al abrir una fila | 20.000 | 22,691 | 13,751 / 13,751 | 33,13 % / 33,13 % |
| Justo después de cada primo | 316.379 | 25,286 | 14,138 / 14,138 | 32,94 % / 32,94 % |

En la segunda prueba cada método acertó 104.228 veces. Para la llegada en 24 unidades, el Brier pasó de 0,206158 a 0,206145. El intervalo de la diferencia incluye cero. Los controles de historia propia, solo filas numéricas y agrupación de columnas permutada tampoco mejoraron el error de distancia ni la tasa de acierto.

### Evolución al alejarse de un piso ocupado

En todas las celdas de los veinte bloques de prueba la ocupación media fue 9,89 %. Al exigir que en la misma columna hubiera un primo cierta cantidad de filas antes se obtuvo lo siguiente.

| Filas transcurridas | Destino primo | Destino primo entre sobrevivientes a la criba |
|---:|---:|---:|
| 1 | 6,96 % | 32,64 % |
| 2 | 6,94 % | 32,86 % |
| 4 | 7,00 % | 32,90 % |
| 8 | 6,92 % | 32,62 % |
| 16 | 6,90 % | 32,61 % |

Se trata de presencia en dos celdas, sin exigir que las intermedias estén vacías. La tasa general entre sobrevivientes fue 32,87 %. La [tabla de evolución](evolucion.csv) también incluye la alineación por altura mínima.

## Predicción y búsqueda de primos grandes

Usamos la familia $N=2jF+1$, con $F=3^{600}$ o $3^{2040}$, ambas congruentes con 1 módulo 400. En esta parte la cuadrícula se construye sobre el índice comprimido $2j+1=400s+r$. Las columnas conservan el resto de $N$. Una fila avanza 200 posiciones de $j$ y la altura $s+w(r)$ corresponde a la representación del índice comprimido. **El siguiente primo de la familia puede saltar muchos primos ordinarios.**

La consulta parte de $400sF$. Si el primer primo de la familia está en la posición $i$, contando desde 1, su distancia numérica es $1+2(i-1)F$. El error de esta tabla está expresado en posiciones. El modelo se ajustó con filas completas del [historial anterior de 4.097 primos](../distancias-160/entrenamiento.csv). Quedaron 4.726 filas de aprendizaje, con 4.076 éxitos entre 172.523 candidatos. Para 1.000 cifras se modificó la tasa de referencia según el logaritmo del tamaño y la fracción que sobrevive a la criba, conservando las prioridades aprendidas. Es una extrapolación.

| Cifras y muestra | Consultas | Error de criba | Error conjunto | Aciertos de criba | Aciertos conjuntos |
|---|---:|---:|---:|---:|---:|
| 299, inicial | 256 | 143,35 | 143,70 | 5 | 9 |
| 299, réplica | 2.048 | 155,13 | 155,31 | 54 | 48 |
| 1.000 | 48 | 755,13 | 753,58 | 0 | 0 |

La réplica se añadió por los cuatro aciertos extra del primer ensayo. Se mantuvo el mismo modelo sin volver a ajustarlo y se eligieron 32 regiones nuevas de 64 consultas. La diferencia de tasas pasó de +1,56 a −0,29 puntos porcentuales. En la réplica el intervalo del 95 % fue de −0,93 a +0,39 puntos. La diferencia de error fue de +0,18 posiciones [−0,08 a +0,45]. Los cuatro aciertos extra de la muestra pequeña no se reprodujeron.

### Tiempo hasta conseguir algún primo certificado

Se eligieron ocho regiones nuevas de cada tamaño. Al primer corte lo preceden 18 filas conocidas. Los cortes siguientes están separados por cuatro filas. Se hicieron 32 consultas por región a 299 cifras y 6 por región a 1.000. Se congeló la historia en cada corte y se alternó el orden de los tres métodos. La criba empleó los primos hasta 10.000 y 65.536, respectivamente.

El orden creciente y la prioridad conjunta usan los mismos candidatos de base 3 y la misma prueba de [Pocklington](https://t5k.org/prove/prove3_1.html). El segundo puntúa las columnas y ordena los sobrevivientes de a cuatro filas, con desempate por valor creciente. El control de [Proth](https://t5k.org/prove/prove3_1.html) empieza en el mismo umbral numérico y recorre otra familia, con potencia de 2 y coeficiente impar. La preparación, la puntuación y los descartes están incluidos en la búsqueda. La prueba final se cuenta una sola vez.

| Cifras | Método | Candidatos evaluados, media | Búsqueda media, ms | Prueba media, ms | Total medio, ms | Mediana total, ms |
|---|---|---:|---:|---:|---:|---:|
| 299 | Creciente | 37,67 | 5,63 | 0,24 | 5,87 | 4,20 |
| 299 | Historial conjunto | 38,75 | 6,16 | 0,24 | 6,39 | 4,94 |
| 299 | Proth | 45,92 | 6,92 | 0,14 | 7,05 | 5,21 |
| 1.000 | Creciente | 146,06 | 627,94 | 9,47 | 637,41 | 344,44 |
| 1.000 | Historial conjunto | 139,98 | 609,01 | 7,07 | 616,08 | 291,26 |
| 1.000 | Proth | 102,06 | 448,88 | 4,56 | 453,43 | 332,99 |

| Control | Victorias del conjunto en 299 cifras | Razón e intervalo del 95 % | Victorias en 1.000 cifras | Razón e intervalo del 95 % |
|---|---:|---:|---:|---:|
| Creciente | 117/256 | 0,92 [0,82 a 1,04] | 23/48 | 1,03 [0,87 a 1,25] |
| Proth | 141/256 | 1,10 [0,93 a 1,30] | 25/48 | 0,74 [0,45 a 1,51] |

La razón es tiempo acumulado del control dividido por el del conjunto. Los intervalos incluyen 1. Solo hay ocho regiones de tiempo por tamaño. Las consultas de una misma región comparten historial y pueden llegar al mismo primo. En particular, las 48 consultas de 1.000 cifras en orden creciente devolvieron 33 primos distintos. Por ese motivo los intervalos se calcularon remuestreando regiones completas, con 10.000 repeticiones emparejadas. Los intervalos de pronósticos ordinarios usan bloques completos. Los resultados describen estas pruebas y no demuestran que todo predictor posible sea inútil.

**Costo de mantener el historial.** Las medias anteriores suponen que los resultados anteriores están disponibles. Construir el historial de las ocho regiones tomó 5,76 s para 299 cifras y 38,23 s para 1.000. Reajustar los coeficientes sobre el archivo previo tomó 0,254 s. Si cada tanda por separado paga sus filas y el ajuste completo, el costo medio del modelo sube a **29,91 ms y 1.417,80 ms** por consulta. No se incluye volver a generar el archivo previo, cuya construcción original costó 33 s. Esta forma de repartir el costo corresponde a la implementación ensayada, que preparó los historiales por separado. Una búsqueda que ya conservase esa información tendría otro costo.

**Diferencia entre el siguiente y cualquier primo.** El modelo devolvió el mismo número que el orden creciente en 97 de 256 y 27 de 48 casos. En los demás encontró uno posterior. Si se pide el siguiente en orden, además hay que excluir todos los candidatos anteriores. Los tiempos del orden alternativo son para obtener algún primo certificado.

## Datos y verificaciones

Se comprobaron los testigos de los 912 resultados cronometrados y de los 1.150 registros históricos, contando una vez cada par de entero y testigo repetido dentro de una región. Una segunda criba y Fermat confirmaron el prefijo hasta los primeros éxitos, con 51.211 descartes por Fermat después de cribar. En la réplica se verificaron 8.466 primos y 344.534 descartes por Fermat. Los dos recuentos de primos ordinarios se revisaron con FLINT en 632.247 puntos de partida. También se contrastaron puntuaciones calculadas en bloque con las obtenidas al entregar únicamente las 18 filas previas.

- [Plan](PLAN.md) y [especificación de las diagonales](DIAGONALES.md).
- [Resultados de distancia](pronosticos.csv), [tiempos resumidos](velocidad.csv) y [comparación de las diagonales](contrastes.csv).
- [Datos ordinarios](ordinarios.csv), [retardos](retardos.csv) y [tasas de ocupación](evolucion.csv).
- [Tiempos individuales](tiempos.csv), [saltos grandes](saltos.csv), [historial](historia.csv) y [costos por región](regiones.csv).
- [Réplica de 299 cifras](replica.csv) y [sus certificados](replica-primos.csv).

### Reproducción

Se usó macOS arm64, Python 3.12.16, NumPy 2.3.5, python-flint 0.9.0 y FLINT 3.6.0. Se ejecutó una búsqueda por vez. Se excluyeron la tabla de divisores compartida, la escritura de los resultados, la auditoría y el cálculo de pronósticos de distancia ajenos al orden de búsqueda. Los tiempos dependen del equipo.

Con los archivos guardados y las dependencias instaladas, los controles de lectura se ejecutan desde esta carpeta.

~~~sh
python3 -B control.py
python3 -B verificar.py --descartes
python3 -B verificar_replica.py
~~~

Para regenerar el ensayo se copian los programas Python a una carpeta nueva al mismo nivel que esta, conservando las carpetas hermanas de los experimentos previos. Las mediciones y los ajustes requieren nombres de salida libres. El último programa regenera solo tablas derivadas.

~~~sh
export OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1
python3 -B historia.py
python3 -B grandes.py
python3 -B ordinarios.py
python3 -B diagonales.py
python3 -B replica.py
python3 -B resumen.py
~~~
