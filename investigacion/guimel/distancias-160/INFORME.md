# ¿Las 160 columnas ayudan a anticipar el próximo primo?

**Los pares de columnas mejoraron un pronóstico que solo descartaba múltiplos de 2 y 5. La ventaja desapareció al usar una criba convencional más completa.** En 173.870 predicciones ordinarias, con la criba hasta 97 el modelo de pares y el control acertaron el mismo salto en 62.853 casos. En la prueba de velocidad con primos de 1.000 cifras, ordenar por pares tardó en promedio 939 ms, frente a 942 ms en orden creciente y 847 ms con Proth. Los intervalos no demuestran una mejora de velocidad.

### Resultado en los enteros ordinarios

La muestra reservada contiene 173.870 puntos de partida de 11 cifras, separados de los 173.607 usados para aprender. En el 18,80 % de los pares de prueba, el último dígito del primo se repitió en el siguiente. En la muestra de aprendizaje fue el 18,63 %. La referencia de dos dígitos independientes y uniformes en 1, 3, 7 y 9 daría el 25 %. Esta diferencia describe un patrón poblacional. Por sí sola no identifica la distancia individual.

En la siguiente tabla el error es la media de las distancias absolutas entre el pronóstico de mediana y el salto real. Los aciertos corresponden al salto estimado más probable.

| Destino y método | Error medio | Aciertos exactos | Brier |
|---|---:|---:|---:|
| Cualquier columna, repetir el salto anterior | 20,909 unidades | 2,31 % | 0,45396 |
| Cualquier columna, criba hasta 97 | 12,398 unidades | 36,15 % | 0,19436 |
| Cualquier columna, criba y desplazamiento | 12,398 unidades | 36,15 % | 0,19436 |
| Cualquier columna, criba y par dirigido | 12,398 unidades | 36,15 % | 0,19449 |
| Misma columna, repetir el salto anterior | 8,346 pisos | 3,34 % | 0,44928 |
| Misma columna, criba hasta 97 | 4,961 pisos | 36,26 % | 0,19039 |
| Misma columna, criba e historial propio | 4,961 pisos | 36,26 % | 0,19040 |
| Misma columna, agregando dos vecinas | 4,961 pisos | 36,26 % | 0,19042 |
| Misma columna, agregando dos distantes | 4,961 pisos | 36,26 % | 0,19040 |

La distancia observada promedió 23,01 unidades hasta el siguiente primo ordinario y 9,20 pisos hasta el siguiente de la misma columna. Los pisos en esta prueba son incrementos de 400. La tasa del 36,15 % depende del tamaño de los números y del filtro. No corresponde a números de cientos de cifras.

### Qué parte de la señal ya capta la criba

En una prueba adicional posterior repetimos los pronósticos en la unión de las columnas, con iguales bloques y cambiando únicamente los divisores usados para filtrar y volver a ajustar cada modelo.

| Divisores del filtro | Aciertos del control | Aciertos con pares de columnas | Error del control | Error con pares |
|---|---:|---:|---:|---:|
| Solo 2 y 5 | 7,58 % | 13,28 % | 14,283 | 14,284 |
| 2, 3, 5 y 7 | 18,38 % | 18,27 % | 14,068 | 14,068 |
| Todos los primos hasta 97 | 36,15 % | 36,15 % | 12,398 | 12,398 |

El aumento de 7,58 % a 13,28 % es real en esta muestra, pero aparece también al usar solo el desplazamiento, sin distinguir la identidad de las dos columnas. Con los cuatro divisores chicos, el control ya supera esos dos porcentajes. Con la criba hasta 97, el modelo de pares cambió las probabilidades sin cambiar ninguna de las 173.870 elecciones de mediana o moda. Para comprobar si esto dependía del peso del ajuste, lo bajamos de 256 a 8. Entonces cambiaron 1.040 elecciones de moda y los aciertos bajaron de 62.853 a 62.683. Las pruebas adicionales son descriptivas y no intervinieron en el orden de búsqueda de primos grandes.

## Qué información da una columna

Para $p>5$ primo, escribimos $p=400q+r$. El resto $r$ es coprimo con 400 y tiene 160 valores posibles. Si el siguiente primo es $p'=400q'+s$, entonces

$$p'-p=400(q'-q)+s-r.$$

Conocer la columna **de llegada** determina el salto módulo 400. Si además sabemos que el salto es menor que 400, basta tomar el representante positivo de $s-r$ módulo 400. Sin embargo, cuando queremos predecir solo conocemos $r$ y el pasado. Usar $s$ en ese momento revelaría parte de la respuesta.

Hay relaciones reales entre las columnas. Por ejemplo, un salto de 2 desde una columna con unidad 3 da un múltiplo de 5. La criba convencional ya elimina ese destino. [Lemke Oliver y Soundararajan](https://arxiv.org/abs/1603.03720) estudiaron sesgos en los pares de residuos de primos consecutivos. La cuestión experimental es cuánto queda por aprovechar después de descartar los múltiplos pequeños.

## Cómo se hizo el pronóstico

El [plan de evaluación](PLAN.md) se registró en el commit `bc2ecad` antes de correr estas pruebas. Se separaron los números usados para aprender las frecuencias de aquellos en que se midieron los errores.

En el recorrido ordinario se tomaron 20 bloques de 200.000 enteros a partir de $10^{10}$ para ajustar el modelo y otros 20 a partir de $10^{10}+10^7$ para evaluarlo. Los comienzos están separados por 300.000. Cada bloque tiene 40.000 enteros previos para reconstruir el historial y otros 40.000 para cerrar los saltos. Los pronósticos solo se emiten en el núcleo central. Las dos preguntas se hacen inmediatamente después de cada primo.

- **Todas las columnas en orden.** Se mide la diferencia numérica con el siguiente primo ordinario. Para cada posible candidato se usa primero el desplazamiento módulo 400 y después el par formado por la columna del primo anterior y la del candidato.
- **La misma columna.** Se mide la cantidad de pasos de 400 hasta el próximo primo de ese resto. Se usa el salto anterior de la propia columna. Luego se agregan los tiempos transcurridos desde el último primo en cada una de las dos columnas contiguas en el orden circular de restos. Como contraste se usan las columnas a 53 lugares de distancia en ambas direcciones. Se agrupan los saltos en 1, 2–3, 4–7, 8–15 y 16 o más pasos. Para cada vecina se toma uno más la distancia entera en pisos de 400.

La criba de pronóstico solo usa primos hasta 97. La verdad se obtiene por separado, con una criba completa. El control asigna una tasa común de éxito a cada candidato que pasa el filtro. Para aprender una tasa específica se cuentan todos los candidatos examinados en orden hasta el primer éxito, incluido este. Si hay $v$ éxitos en $n$ oportunidades y la tasa del nivel anterior es $h_0$, se usa

$$h=\frac{v+256h_0}{n+256}.$$

La probabilidad estimada de que el candidato $i$ sea el primero es $h_i\prod_{j<i}(1-h_j)$. Es un modelo estadístico. El pronóstico de distancia toma la primera posición que acumula al menos el 50 % de probabilidad. Para el acierto exacto se usa la posición de mayor probabilidad. Por eso cada medida puede corresponder a un candidato distinto. También se registra el error cuadrático de la probabilidad de llegada en 24 unidades o 10 pisos, según la pregunta, en la columna Brier. Un valor menor indica menor error.

## De la distancia a la velocidad de búsqueda

Para probar primos grandes se trabajó en la familia

$$N_j=2jF+1,\qquad F=3^{600}\ \text{para 299 cifras},\quad F=3^{2040}\ \text{para 1.000 cifras}.$$

Como $F\equiv1\pmod{400}$, las posiciones recorren los 200 restos impares en cada vuelta. Al excluir los 40 múltiplos de 5 quedan las 160 columnas. Aquí un paso de $j$ representa $2F$ unidades. **El siguiente primo de esta sucesión puede saltar muchos primos ordinarios.**

Se ajustaron 4.096 transiciones consecutivas de 299 cifras antes del menor inicio de prueba. Los puntos de partida fueron los 256 y 48 primos ya demostrados del [control libre en base 3](../combinaciones-tiempo/INFORME.md). La búsqueda arranca estrictamente después de cada uno. Las ventanas se comprobaron separadas incluso al límite de 65.536 candidatos por recorrido. Las tasas de 299 cifras se trasladaron a 1.000 multiplicándolas por la razón inversa de los logaritmos aproximados de ambos tamaños y por la razón de fracciones que pasan ambas cribas. Es una extrapolación. Esa escala común no cambia el orden de prioridad.

Se probaron cuatro recorridos desde la misma cota numérica. Tres usan los mismos candidatos de base 3 con [Pocklington](https://t5k.org/prove/prove3_1.html). El primero va en orden creciente. El segundo da prioridad a los pares de columnas con mayor tasa estimada. El tercero permuta los candidatos de forma reproducible. Los dos últimos reordenan dentro de cada bloque de 4.096 posiciones después de cribar. El cuarto recorre en orden creciente los números de [Proth](https://t5k.org/prove/prove3_1.html), con su propia potencia de 2 y coeficiente impar.

**Obtener cualquier primo y garantizar el siguiente son tareas distintas.** Si se encuentra un primo fuera de orden, para garantizar que es el siguiente todavía hay que descartar todos los candidatos anteriores. Bajo el mismo filtro y pruebas individuales, cualquier orden que demuestre cuál es el primero debe resolver cada caso hasta esa posición. El orden creciente ya lo hace sin explorar candidatos posteriores. Esta observación no descarta otros algoritmos que demuestren muchos descartes a la vez.

### Distancia en las familias grandes

| Cifras | Tramos | Salto medio en $j$ | Error con criba | Error con pares | Diferencia de error e intervalo del 95 % | Aciertos de criba y pares |
|---|---:|---:|---:|---:|---:|---:|
| 299 | 256 | 223,14 | 148,36 | 148,13 | −0,23 [−1,16 a 0,72] | 3 y 6 |
| 1.000 | 48 | 868,77 | 576,48 | 578,73 | +2,25 [−0,94 a 5,60] | 0 y 1 |

En el tramo 8 de 1.000 cifras, el modelo de pares acertó el salto de 41 pasos desde el resto 17 hasta el 99. Ese fue su único acierto exacto en esos 48 tramos. A esa escala, 41 pasos son $82\cdot3^{2040}$ unidades. Los dos intervalos de diferencia incluyen cero.

### Tiempo hasta cualquier primo demostrado

| Cifras | Orden o método | Evaluados, media | Búsqueda, ms | Prueba final, ms | Total medio, ms | Mediana total, ms |
|---|---|---:|---:|---:|---:|---:|
| 299 | Creciente | 41,38 | 8,756 | 0,315 | 9,071 | 7,137 |
| 299 | Pares | 42,67 | 9,540 | 0,360 | 9,900 | 7,646 |
| 299 | Azar | 42,19 | 8,954 | 0,326 | 9,280 | 6,416 |
| 299 | Proth | 42,90 | 9,005 | 0,200 | 9,205 | 6,377 |
| 1.000 | Creciente | 131,71 | 927,14 | 14,51 | 941,64 | 782,92 |
| 1.000 | Pares | 126,75 | 928,20 | 10,41 | 938,60 | 623,59 |
| 1.000 | Azar | 148,19 | 1.055,82 | 12,24 | 1.068,06 | 727,05 |
| 1.000 | Proth | 119,42 | 840,29 | 7,07 | 847,37 | 774,76 |

La búsqueda incluye preparar la progresión, cribar, ordenar cuando corresponde y descartar los compuestos. Cronometramos la prueba del candidato que tuvo éxito por separado y la contamos una sola vez. Al priorizar pares se llegó al mismo primo que en orden creciente en 19 de 256 y 11 de 48 tramos. El resto de las veces se encontró uno posterior.

| Control | Veces que ganaron los pares en 299 cifras | Razón e intervalo del 95 % | Veces que ganaron en 1.000 cifras | Razón e intervalo del 95 % |
|---|---:|---:|---:|---:|
| Creciente | 124/256 | 0,92 [0,79 a 1,06] | 26/48 | 1,00 [0,77 a 1,32] |
| Proth | 118/256 | 0,93 [0,80 a 1,08] | 22/48 | 0,90 [0,64 a 1,29] |
| Azar | 117/256 | 0,94 [0,81 a 1,08] | 29/48 | 1,14 [0,84 a 1,56] |

La razón divide el tiempo acumulado del control por el de los pares. Una razón superior a 1 favorece a los pares. Los intervalos percentiles usan 10.000 remuestreos emparejados por tramo, o por bloque en los enteros ordinarios. La mediana de los pares fue favorable a 1.000 cifras, pero en el tiempo total unas pocas búsquedas largas pueden pesar mucho. No se superó el criterio que habíamos fijado para ambos tamaños.

La tabla supone que ya se dispone del historial y del primo de partida. Aprender las frecuencias costó 33,00 s. Si una sola tanda de 256 consultas de 299 cifras paga todo el ajuste, el costo medio de los pares sube a 138,82 ms. Si se carga en cambio todo el ajuste a las 48 de 1.000, sube a 1.626,15 ms. Son escenarios alternativos. Para repetir búsquedas con esas frecuencias se paga la preparación una sola vez.

## Reproducción

Se verificaron por separado los 304 puntos de partida, los 4.097 primos usados en el ajuste y los 1.216 certificados de las búsquedas. Las 304 ventanas en orden creciente contenían en total 98.522 posiciones anteriores al primer primo. Una segunda criba descartó 81.912 y una prueba necesaria de Fermat descartó las otras 16.610. De esta manera se comprobó la distancia en la progresión, además de la primalidad del resultado. En los enteros ordinarios, un segundo recorrido descendente con FLINT confirmó los conteos de transición y los totales de los saltos.

El entorno de medición fue macOS arm64, Python 3.12.16, python-flint 0.9.0 y FLINT 3.6.0. Se usó un proceso de búsqueda con orden de métodos mezclado en cada tramo. La criba grande usó los primos hasta 10.000 o 65.536, según el tamaño. La tabla común de primos, los pronósticos de distancia que no intervienen en el orden, la escritura y las verificaciones posteriores se excluyeron del reloj. La variación entre tramos no contempla el efecto de cambiar de máquina o implementación.

- [Matriz de 160 por 160](transiciones.csv), [errores por bloque](ordinarios.csv) y [prueba adicional con tres filtros](sensibilidad.csv).
- [Primos de entrenamiento](entrenamiento.csv), [costo del ajuste](ajuste.csv), [distancias y pronósticos grandes](saltos-grandes.csv) y [búsquedas con testigos](busquedas.csv).
- [Pronósticos resumidos](pronosticos.csv) y [comparaciones de tiempo](rendimiento.csv).

Desde esta carpeta, con Python 3.12, `python3 -B verificar.py` verifica los certificados con enteros de Python. Con la [dependencia de FLINT](../ensayo-01/requirements.txt), `python3 -B verificar.py --descartes` reconstruye además las posiciones anteriores al primer éxito. La verificación por Fermat solo se usa para descartar compuestos. `python3 -B control_ordinarios.py` recalcula la matriz de transiciones y los totales de distancia usando FLINT en sentido descendente.

Para repetir la medición se necesita una carpeta nueva junto a `combinaciones-tiempo`. Copiar allí los siete programas Python de este directorio. Los datos primarios se crean sin sobrescribir archivos. El último comando regenera las dos tablas de resumen.

~~~sh
python3 -B ordinarios.py
python3 -B grandes.py
python3 -B sensibilidad.py
python3 -B resumen.py
~~~
