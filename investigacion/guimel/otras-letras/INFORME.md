# Álef, mem y tav en la búsqueda de primos grandes

**La base 41 ganó 12 veces y perdió 12 frente a guímel en 1.000 cifras.** El promedio fue favorable a 41, pero tres búsquedas explican toda esa diferencia. Todavía no hay evidencia de una ventaja estable en el tiempo para encontrar y demostrar un primo. En la parte final del trabajo sí se puede ahorrar tiempo.

## Qué implica sumar las tres letras

Álef vale 1, mem vale 40 y tav vale 400. Una de cada una da $441=21^2$. Repetir la palabra אמת completa da múltiplos de 441. Otra forma de hacerlas crecer también produce cuadrados. Con una álef, $t$ mem y $t^2$ tav se obtiene

$$1+40t+400t^2=(20t+1)^2.$$

Para $t$ entero positivo, esa regla siempre produce compuestos. Dejando fijas una álef y una mem y variando solo las tav, la columna es $N=400q+41$. Con al menos una tav, los primeros valores son $441,841,1241,1641,2041,2441$. Los primeros cinco se dividen respectivamente por $3,29,17,3,13$. **Seis tav, una mem y una álef dan 2441, primo** por división hasta 49.

Para buscar números grandes seleccionamos una parte de esa columna. Probamos $b=41$ (álef más mem) y $b=441$ (las tres letras), con $e$ positivo y $u$ entero no negativo.

$$F=b^e,\qquad N=(400u+40)F+1=400\left(uF+\frac{F-1}{10}\right)+41.$$

Como ambas bases dan resto 1 al dividir por 10, el paréntesis es un entero. Es la cantidad de tav. Esta regla salta muchos valores de $q$ y permite buscar **algún primo** de un tamaño dado. No determina el siguiente primo de la columna.

## Medición con las tres letras

Cada fila usa los mismos inicios decimales que las otras filas de igual tamaño. Las columnas de tiempo están en milisegundos. La búsqueda llega hasta el candidato probable. La prueba produce el certificado. La última columna cuenta en cuántos inicios la suma de los dos tiempos fue menor que la de guímel.

| Cifras | Base y resto al dividir por 400 | Búsqueda media | Prueba media | Total medio | Total mediano | Ganó |
|---:|---|---:|---:|---:|---:|---:|
| 299 | 3, guímel (3) | 18,016 | 0,525 | 18,541 | 13,184 | — |
| 299 | 41, álef y mem (41) | 17,722 | 0,381 | 18,104 | 12,686 | 101/192 |
| 299 | 441, álef y mem (41) | 15,656 | 0,870 | 16,526 | 12,595 | 104/192 |
| 299 | 3, álef y mem (41) | 16,724 | 0,612 | 17,336 | 12,782 | 94/192 |
| 299 | 41, libre | 16,309 | 0,404 | 16,713 | 12,188 | 101/192 |
| 1.000 | 3, guímel (3) | 1.205,581 | 15,537 | 1.221,119 | 729,604 | — |
| 1.000 | 41, álef y mem (41) | 915,790 | 10,677 | 926,466 | 696,109 | 12/24 |
| 1.000 | 441, álef y mem (41) | 1.231,358 | 30,286 | 1.261,645 | 676,766 | 12/24 |
| 1.000 | 3, álef y mem (41) | 757,766 | 15,258 | 773,025 | 506,013 | 12/24 |
| 1.000 | 41, libre | 1.322,831 | 9,319 | 1.332,150 | 759,753 | 10/24 |

Los 24 tramos de 1.000 cifras sumaron 29,31 segundos con guímel y 22,24 con la base 41 y resto 41. Los tramos 4, 9 y 11 aportaron por sí solos 7,84 segundos de ahorro, más que los 7,07 de diferencia total. En el tramo 4, por ejemplo, pasaron por el filtro de probable primo 410 candidatos con guímel y 14 con base 41. Conservamos todos los tramos en el resultado.

### ¿Se sostiene la mejora al cambiar el inicio?

Dividimos el tiempo acumulado de guímel por el de cada alternativa. Una razón superior a 1 favorece a la alternativa. Los intervalos del 95 % se obtienen al volver a elegir tramos con reemplazo 10.000 veces, manteniendo juntas las mediciones de cada inicio. El valor 1 está dentro de todos los intervalos de esta tabla.

| Base, resto | 299 cifras, razón e intervalo | 1.000 cifras, razón e intervalo |
|---|---:|---:|
| 41, 41 | 1,02 [0,86 a 1,22] | 1,32 [0,81 a 2,19] |
| 441, 41 | 1,12 [0,94 a 1,33] | 0,97 [0,55 a 1,78] |
| 3, 41 | 1,07 [0,90 a 1,27] | 1,58 [0,87 a 2,96] |
| 41, libre | 1,11 [0,93 a 1,32] | 0,92 [0,52 a 1,64] |

Con la misma base 41 también comparamos directamente el control convencional libre con la variante que exige resto 41. Sus razones fueron 0,92 [0,79 a 1,08] y 1,44 [0,87 a 2,44]. Los datos tampoco muestran una ventaja repetible de imponer la escritura en las tres letras. Los intervalos describen la variación entre estos inicios deterministas. No miden el rendimiento de todas las máquinas ni de todas las implementaciones.

## Dos primos de 1.000 cifras y sus pruebas

Estos son los resultados del primer inicio de 1.000 cifras de cada familia. No se investigó si alguien ya había registrado esos enteros.

| Número en forma compacta | Parte conocida $G$ de $N-1$ | Primo $p$ | Testigo $a$ |
|---|---:|---:|---:|
| [$71\,375\,526\,316\,553\,240\cdot41^{609}+1$](emet-41-1000.txt) | $41^{609}$ | 41 | 3 |
| [$895\,780\,024\,131\,787\,240\cdot441^{371}+1$](emet-441-1000.txt) | $7^{742}$ | 7 | 2 |

**Criterio de prueba.** Usamos el [teorema de Pocklington](https://t5k.org/prove/prove3_1.html). Sea $G$ un divisor conocido de $N-1$ con $G^2>N$. Para cada primo $p$ de $G$ se obtiene un testigo $a$ que cumple

$$z=a^{(N-1)/p}\bmod N,\qquad z^p\equiv1\pmod N,\qquad \gcd(z-1,N)=1.$$

Si un primo $\ell$ divide a $N$, el orden de $a$ módulo $\ell$ divide a $N-1$ y no divide a $(N-1)/p$. Por lo tanto, contiene toda la potencia de $p$ que aparece en $N-1$. Como el orden divide a $\ell-1$, al considerar todos esos $p$ se obtiene $G\mid\ell-1$. De ahí $\ell>G>\sqrt N$, lo que impide que $N$ sea compuesto. El argumento sigue valiendo si $N-1$ contiene más factores $p$ de los incluidos en $G$.

**Por qué alcanza con 7.** Para la base 441, $N-1=(400u+40)3^{2e}7^{2e}$. Se puede elegir $G=7^{2e}$ siempre que $7^{4e}>N$. En 299 cifras usamos $e=108$ y $7^{432}>10^{299}$. En 1.000 cifras usamos $e=371$ y $7^{1484}>10^{1000}$. En ambos ensayos se puede omitir la comprobación para 3. Es una aplicación del criterio clásico y depende del tamaño y del exponente.

## Medir la prueba sobre los mismos enteros

Tras la primera medición repetimos seis veces la certificación de cada número de las series indicadas. Alternamos el orden y tomamos la mediana por entero. En esta repetición incluimos la construcción de la potencia en todas las pruebas. La tabla presenta la media de esas medianas en milisegundos.

| Prueba | 299 cifras | 1.000 cifras |
|---|---:|---:|
| Guímel | 0,346 | 8,837 |
| Base 41, resto 41 | 0,237 | 6,724 |
| Base 41, libre | 0,247 | 5,659 |
| Base 441, comprobaciones para 3 y 7 | 0,569 | 19,386 |
| Mismos números de base 441, solo 7 | 0,240 | 8,694 |

El cambio de dos comprobaciones a una ganó en los 192 y los 24 casos. La razón fue 2,37 [2,21 a 2,56] y 2,23 [1,74 a 2,95], respectivamente. A 1.000 cifras, ahorrar 10,69 ms sobre una búsqueda media de 1.231,36 ms representa menos del 1 % del trabajo completo. La comparación directa con guímel a ese tamaño da una razón de 1,02 [0,73 a 1,44] para la prueba abreviada. Solo las dos filas de base 441 usan exactamente los mismos enteros entre sí.

Con la base 41 y resto 41, el primer testigo ensayado, 2, alcanzó para 190 de 192 y 20 de 24 certificados. Con guímel alcanzó para 133 y 15. Hubo menos reintentos con 41. Su tiempo medio de prueba fue menor, aunque la mediana por número con 1.000 cifras fue de 6,03 ms frente a 5,94 ms con guímel. La razón entre las medias de prueba de guímel y base 41 fue 1,46 [1,27 a 1,69] y 1,31 [0,995 a 1,71]. Conviene distinguir el costo de los reintentos del tiempo de la búsqueda, que domina el resultado.

## Cómo se probaron las 22 letras

En la primera serie examinamos los valores 1 a 9, las decenas de 10 a 90 y las centenas de 100 a 400. El ensayo queda acotado a las familias $N=(400u+r-1)b^e+1$ con resto $r$ al dividir por 400.

- Para que $400q+r$ sea un primo grande, $r$ debe ser coprimo con 400. Entre las letras individuales quedan 1, 3, 7 y 9. El resto 41, formado por dos letras, se estudió por separado.
- Como bases de potencias se excluyó el 1 y se alinearon potencias iguales. Por ejemplo, $2^{948}=4^{474}=8^{316}$ y $3^{600}=9^{300}$. También se agruparon 100 con 10 y 400 con 20. Quedaron 16 bases distintas en esta selección de exponentes.
- Si $b$ es múltiplo de 2 o de 5, las potencias usadas son múltiplos de 16 o de 25, respectivamente. Por eso $r-1$ tiene que ser múltiplo de 16 o de 25, según corresponda. Solo sirve $r=1$ entre las cuatro letras. Las bases 3 y 7 admiten los cuatro restos para los exponentes elegidos. Así se obtienen 22 combinaciones, además de los dos controles convencionales. La coincidencia con el tamaño del alfabeto surge de estas restricciones.

En 40 inicios exploratorios de 299 cifras ganó la base 3 con resto 7 (záyin), con 12,38 ms frente a 17,21 ms de guímel. En la validación se usaron inicios nuevos. Los tiempos de esta tabla son medias de búsqueda y prueba juntas en milisegundos.

| Cifras | Guímel | Záyin con base 3 | Control libre en base 2 | Control libre en base 3 | Victorias de záyin | Razón guímel / záyin |
|---:|---:|---:|---:|---:|---:|---:|
| 299 | 13,73 | 13,90 | 25,24 | 13,27 | 98/200 | 0,99 [0,85 a 1,16] |
| 1.000 | 1.701,73 | 788,08 | 1.362,44 | 1.010,84 | 16/24 | 2,16 [1,26 a 3,52] |

El resultado de záyin a 1.000 cifras merece otra muestra independiente de ese tamaño. A 299 cifras no repitió la mejora y no cumplió el criterio de los dos tamaños del [plan](PLAN.md). La serie de las tres letras usó otros inicios y otra corrida de guímel. Las comparaciones válidas se hacen dentro de cada tabla.

## Datos y reproducción

En macOS 26.6.2 arm64 se usaron Python 3.12.16, python-flint 0.9.0 y FLINT 3.6.0. Cada búsqueda usó un proceso, una criba con primos hasta 10.000, bloques de 4.096 posiciones y el [filtro de primo probable de FLINT](https://flintlib.org/doc/fmpz.html). Se incluyó la preparación de cada progresión, se excluyeron la tabla común de primos, las importaciones, la escritura y la auditoría. Para los controles libres se tomaron coeficientes impares en base 2 y pares en las bases 3 y 41. Ninguna ventana agotó el límite de 65.536 posiciones.

El verificador independiente reconstruyó y comprobó los 2.936 certificados con enteros de Python sin FLINT. Controló las longitudes, los restos y la separación de los tramos de cada serie. No repitió cada descarte anterior al primo hallado. En los archivos, un resto 0 identifica al control libre. Los testigos aparecen en orden creciente de los primos de la base. La columna de candidatos evaluados cuenta las llamadas al filtro de probable primo.

- [Datos de las 22 letras](resultados.csv) y [datos de álef, mem y tav](emet.csv).
- [Estadísticas de cada serie](resumen.csv) y [repeticiones sobre los mismos enteros](pruebas.csv).
- [Programa de búsqueda](comparar.py), [verificador independiente](analizar.py) y [medición de las pruebas](pruebas.py).

Para verificar los CSV guardados, ejecutar en una copia de esta carpeta con Python 3.12. El programa regenera el resumen y los dos ejemplos de 1.000 cifras.

~~~sh
python3 analizar.py
~~~

Para leer el resumen de las repeticiones con python-flint instalado, ejecutar `python3 pruebas.py --leer`. Para volver a medir, copiar los tres programas a una carpeta vacía y ejecutar allí las siguientes órdenes. Los programas de medición protegen los datos de corridas anteriores. Los tiempos dependen de la máquina y puede cambiar la finalista.

~~~sh
python3 comparar.py resultados.csv
python3 comparar.py emet.csv --emet
python3 analizar.py
python3 pruebas.py
~~~
