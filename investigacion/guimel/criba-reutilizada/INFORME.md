# ¿Cuánto ahorra reutilizar una criba?

El [estudio de la diagonal 20.806](../diagonales-cribadas/INFORME.md) mostró que el efecto de 101 y 103 se absorbe al agregarlos a la criba. Esta prueba cambia la pregunta. Mide cuánto cuesta hacer ese filtro cuando buscamos varios primos en la misma progresión. La variable principal es el tiempo hasta el certificado del siguiente primo de la familia.

## La cuenta

Buscamos enteros de la forma $N=2jF+1$, con $F=3^{600}$ para 299 cifras y $F=3^{2040}$ para 1.000. Como $F\equiv1\pmod{400}$, cada vuelta de 200 posiciones de $j$ recorre una vez los restos impares módulo 400. Las posiciones que además evitan los múltiplos de 5 corresponden a las 160 columnas posibles.

Para un primo pequeño $p$ que no divide a $2F$, el único resto de $j$ que produce un múltiplo de $p$ es

$$\rho_p\equiv-(2F)^{-1}\pmod p.$$

Si una consulta empieza en $j_0$, descartamos las posiciones de desplazamiento $\rho_p-j_0$ módulo $p$. En la siguiente consulta, basta volver a restar el nuevo $j_0$. Cuando $p$ divide a $2F$ no hay posiciones que descartar porque $N\equiv1\pmod p$. Reutilizamos los restos de la criba al cambiar de consulta. Los resultados de pruebas de primalidad se volvieron a calcular en cada variante.

## Comparación

Se compararon seis variantes. Cada una de las cribas hasta 997, 10.000 y 65.536 se ejecutó con la fase calculada de nuevo y con las fases precalculadas. Todas usaron orden creciente, lotes de 800 índices y la misma certificación de Pocklington. Se reservó un área máxima de 65.600 posiciones para cada consulta. Los cortes ya medidos en los estudios previos quedaron fuera de la muestra.

Tres zonas previas sirven para elegir el umbral con fases reutilizadas. Otras ocho zonas por tamaño sirven para evaluar. Las variantes de cada consulta se intercalaron en orden reproducible. El tiempo hasta el certificado incluye adaptar las reglas al corte, cribar, descartar supervivientes y demostrar la primalidad del primero. Se midió por separado la primera preparación. El costo en frío estima una sola consulta pagando toda la preparación, y el costo amortizado la reparte entre las consultas de reserva.

## A 299 cifras

En las 96 consultas de reserva, reutilizar las fases con el mismo límite de 65.536 redujo el tiempo medio de 15,34 a 10,24 ms. Ambas variantes de ese límite evaluaron 37,40 supervivientes por consulta en promedio. Frente a la configuración anterior de whyNot, que recalculaba las fases con límite de 10.000, el cambio completo redujo el promedio de 12,43 a 10,24 ms. Ampliar el tamiz redujo las evaluaciones de 45,13 a 37,40. Reutilizar los restos evitó volver a calcular los inversos en cada consulta.

El cambio completo ahorró 17,6 % del tiempo medio y ganó en 83 de 96 consultas. La razón de tiempos anterior/nuevo fue 1,214 con intervalo del 95 % de 1,130 a 1,289. Incluida la preparación, el tiempo medio estimado para una consulta en frío fue 12,73 ms con el método anterior y 15,67 ms con el nuevo. En promedio y dentro de esta muestra, el ahorro recupera el costo adicional a partir de la tercera consulta para la misma progresión. Repartir la preparación entre las 96 consultas deja el tiempo medio en 10,30 ms.

## A 1.000 cifras

La exploración volvió a elegir 65.536. En la reserva, ambos métodos evaluaron 93,22 candidatos por consulta y la preparación de las reglas por corte pasó de 12,97 a 0,99 ms.

| Cifras | Consultas de reserva | Método anterior | Fases guardadas y límite elegido | Razón anterior/nuevo, IC del 95 % |
|---:|---:|---:|---:|---:|
| 299 | 96 | 12,43 ms con límite 10.000 | 10,24 ms con límite 65.536 | 1,214 [1,130 a 1,289] |
| 1.000 | 32 | 810,55 ms con límite 65.536 | 778,04 ms con límite 65.536 | 1,042 [0,997 a 1,104] |

El tiempo medio bajó 4,0 % a 1.000 cifras. El intervalo de velocidad incluye la igualdad. El nuevo método ganó 18 de 32 consultas y la mediana pasó de 509,68 a 528,92 ms. La mayor parte del costo siguió en las pruebas de primalidad. El ahorro en la preparación de reglas fue mucho más claro que el ahorro total a este tamaño.

Las seis variantes llegaron al mismo siguiente primo en todas las consultas. El ahorro a 299 cifras corresponde a una implementación de la criba de whyNot sobre una progresión de exponente fijo. El experimento no compara con otros programas especializados ni con el siguiente primo entre todos los enteros.

Un programa independiente comprobó los 176 certificados y los prefijos de las ventanas. Verificó 60.847 descartes, incluidos 9.991 compuestos que sobrevivieron al filtro y fallaron una condición necesaria de Fermat. Los resultados fueron los mismos para los dos tamices con cada límite.

## Reproducción

El [plan](PLAN.md) se fijó antes de medir. Los [tiempos individuales](banco.csv) incluyen las 1.056 búsquedas de exploración y reserva. El [resumen](resumen.csv) compara con la configuración anterior de cada tamaño. Los [costos iniciales](preparacion.csv) se miden para cada límite. El remuestreo usa los ocho tramos completos de reserva de forma emparejada para conservar la variación de los tiempos dentro de cada tramo.

Entorno macOS arm64 con Python 3.12, NumPy 2.3.5 y python-flint 0.9.0. Para repetir el banco, copiá los programas a una carpeta nueva al mismo nivel y conservá las carpetas previas de Guímel. El banco abre archivos de salida nuevos. El resumen regenera su tabla y audita los primeros certificados y sus prefijos.

~~~sh
python3 -B banco.py
python3 -B resumen.py
~~~
