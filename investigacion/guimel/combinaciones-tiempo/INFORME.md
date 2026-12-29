# ¿Qué combinación de letras permite encontrar y certificar un primo más rápido?

**Ninguna de las familias ensayadas demostró una ventaja estable frente a los métodos clásicos.** La finalista fue tav + shin + záyin, $400+300+7=707$. En la prueba de 1.000 cifras promedió 515 ms por primo y Proth 520 ms. Ganó 23 de los 48 tramos. Con la misma potencia de 707 y sin fijar la terminación se obtuvieron 409 ms de media. La variación entre puntos de partida fue grande.

El experimento busca **algún primo certificado** de una cantidad dada de cifras. Los recorridos pueden saltar primos y no se miden por la distancia al primo siguiente. El costo por intento incluye preparar la progresión, cribar, descartar los compuestos y demostrar la primalidad del último candidato. El costo de explorar y elegir la familia queda fuera del tiempo por intento.

## Qué cambia cuando elegimos las letras

Tomamos las 22 letras con sus valores habituales en [whyNot](../../../gematria.js). Si se agregan tav, dos sumas que difieran en un múltiplo de 400 representan la misma columna para números suficientemente grandes. Por ejemplo, la suma 707 vuelve a dar el resto 307, shin y záyin. «Terminación» aquí significa el resto al dividir por 400.

Al permitir de una a tres letras con repeticiones y sin distinguir el orden obtuvimos 2.299 combinaciones y 579 valores distintos. Entre las 712 combinaciones que pueden producir primos grandes al sumar tav, hay 160 restos. Se cubren todos los posibles porque la unidad de un resto coprimo con 400 debe ser 1, 3, 7 o 9, la decena va de 0 a 9 y la centena de 0 a 3. Cualquier suma más larga recae en una de estas columnas o solo produce múltiplos de 2 o de 5.

Probamos dos reglas para formar $N=KF+1$.

1. Fijar $F$ como potencia de 3 y recorrer cada una de las 160 columnas. Esta parte aísla el efecto de elegir las letras de la terminación.
2. Usar también cada una de las 578 sumas $b>1$ como base de $F=b^e$. Si $b$ es coprima con 400 se conserva su resto. Para las otras bases se eligió el resto 1, correspondiente a álef. En esta regla no se probaron todas las potencias, todas las palabras largas como base ni el producto de todas las bases por todas las columnas.

Quedaron 731 reglas distintas al agrupar expresiones que dan la misma potencia y progresión del coeficiente en los dos tamaños. A 299 cifras, algunas reglas que difieren a 1.000 coinciden entre sí y representan 724 progresiones distintas. Esas repeticiones no son muestras independientes. Las 160 columnas de la primera regla sí son distintas a cada tamaño.

Por el [plan previo](PLAN.md), primero se midieron 16 inicios de 299 cifras por regla. Las ocho mejores de cada grupo pasaron a 64 inicios nuevos. Solo una llegó a la reserva. En el primer barrido ganó la base 311 con 2,90 ms, pero al volver a medir tardó 6,10 ms y ganó la base 707 con 4,90 ms. Las bases 441 y 41 con el resto de álef y mem registraron 4,65 y 6,05 ms en el barrido y no llegaron a la reserva.

## Prueba en tramos reservados

Se usaron 256 inicios de 299 cifras y 48 de 1.000. En cada tramo todas las familias arrancan desde el mismo umbral decimal y se alterna el orden de ejecución. La base 707 libre usa el mismo certificador que la finalista. Proth y la base 3 libre son alternativas convencionales para hallar primos de forma especial. Las filas de guímel y záyin vuelven a probar la señal del [ensayo anterior](../otras-letras/INFORME.md) en condiciones nuevas.

| Cifras | Familia | Candidatos evaluados, media | Búsqueda media, ms | Prueba media, ms | Total medio, ms | Mediana total, ms |
|---:|---|---:|---:|---:|---:|---:|
| 299 | 707, resto 307 | 41,42 | 6,286 | 0,143 | 6,429 | 4,680 |
| 299 | Proth, base 2 | 43,87 | 6,686 | 0,138 | 6,824 | 4,500 |
| 299 | Base 3 libre | 46,57 | 6,978 | 0,273 | 7,251 | 5,135 |
| 299 | Base 707 libre | 46,36 | 6,931 | 0,144 | 7,075 | 5,108 |
| 299 | Base 3, guímel | 41,67 | 6,364 | 0,237 | 6,601 | 4,758 |
| 299 | Base 3, záyin | 44,26 | 6,637 | 0,254 | 6,891 | 4,561 |
| 1.000 | 707, resto 307 | 117,44 | 510,52 | 4,48 | 515,00 | 271,55 |
| 1.000 | Proth, base 2 | 122,85 | 516,01 | 4,14 | 520,15 | 416,13 |
| 1.000 | Base 3 libre | 132,23 | 568,63 | 8,02 | 576,65 | 431,65 |
| 1.000 | Base 707 libre | 93,96 | 404,52 | 4,69 | 409,21 | 261,88 |
| 1.000 | Base 3, guímel | 112,92 | 484,27 | 7,03 | 491,30 | 366,48 |
| 1.000 | Base 3, záyin | 100,27 | 436,57 | 6,47 | 443,04 | 325,83 |

La prueba del último candidato está incluida una sola vez. Todos los descartes anteriores, incluidas sus pruebas modulares, cuentan como búsqueda. Las cifras de cada columna se redondean por separado.

| Control | Victorias de 707 en 299 cifras | Razón e intervalo del 95 % | Victorias en 1.000 cifras | Razón e intervalo del 95 % |
|---|---:|---:|---:|---:|
| Proth | 119/256 | 1,06 [0,89 a 1,26] | 23/48 | 1,01 [0,68 a 1,54] |
| Base 3 libre | 130/256 | 1,13 [0,96 a 1,32] | 27/48 | 1,12 [0,72 a 1,76] |
| Base 707 libre | 126/256 | 1,10 [0,94 a 1,29] | 20/48 | 0,79 [0,52 a 1,22] |

La razón es el tiempo acumulado del control dividido por el de la finalista. Por encima de 1 favorece a la finalista. Los intervalos percentiles se calcularon con 10.000 remuestreos de tramos, manteniendo emparejadas las observaciones. Todos incluyen 1. Son estimaciones de la variación entre estos inicios, no límites universales. Al quitar los tres tramos que más favorecen a la finalista en 1.000 cifras, la razón frente a Proth pasa de 1,01 a 0,85. La tabla principal conserva todas las observaciones.

La razón guímel/záyin fue 0,96 [0,81 a 1,14] en 299 cifras y 1,11 [0,76 a 1,62] en 1.000. Tampoco se reprodujo de manera concluyente el resultado favorable a záyin a 1.000 cifras. Se cambiaron el exponente, el filtro y los inicios, de modo que se está midiendo si el patrón se traslada a otra configuración.

## El tiempo como función de las letras

En las 160 columnas de base 3 comparamos la clasificación por tiempo medio de los primeros ocho tramos con la de los ocho siguientes. La correlación de rangos fue $-0,079$. Ninguna de las diez terminaciones más rápidas de la primera mitad quedó entre las diez primeras en la segunda. El resto 229 pasó del puesto 1 al 148, mientras que 219 pasó del 132 al 1.

| Letras adicionales a las tav, forma canónica | Columnas | Tiempo medio, ms | Candidatos evaluados, media |
|---|---:|---:|---:|
| Unidad | 4 | 7,121 | 44,66 |
| Decena y unidad | 36 | 6,657 | 40,82 |
| Centena y unidad | 12 | 6,725 | 41,42 |
| Centena, decena y unidad | 108 | 6,621 | 40,68 |

En un análisis descriptivo posterior, usar para cada terminación su promedio de la primera mitad dio un error absoluto medio de 4,58 ms al estimar los tiempos de la segunda. Usar un único promedio para todas dio un error menor, 4,25 ms.

La relación más clara apareció al contar los candidatos que sobrevivieron a la criba hasta llegar al primo, incluido este. En las 2.560 búsquedas de base 3 y resto fijo, la correlación entre esa cantidad $C$ y el tiempo fue 0,978. Al ajustar sobre la primera mitad, para esta máquina y a 299 cifras se obtiene

$$T_{\rm ms}\approx 0,699+0,148\,C.$$

En la segunda mitad, una vez conocido $C$, el error absoluto medio fue 0,55 ms. **Esto describe el costo del trabajo ya realizado.** Para predecir el tiempo antes de buscar haría falta anticipar cuántos candidatos se probarán. La terminación no lo consiguió en este ensayo.

## Una simetría exacta del filtro

Fijemos $F=3^{600}$ o $3^{2040}$. Ambas potencias dan resto 1 al dividir por 400. Para cada resto admisible $r$ la sucesión es

$$N_r(j)=400Fj+(r-1)F+1.$$

Para cualquier primo $p$ del filtro que divida a $400F$, ningún término es divisible por $p$. Para los demás, exactamente un valor de $j$ módulo $p$ da un múltiplo de $p$, pues $400F$ es invertible módulo $p$.

Más aún, sea $P$ el producto de todos esos otros primos del filtro. Dadas dos terminaciones $r$ y $s$, elegimos un desplazamiento $h$ con $400h\equiv r-s\pmod P$. Existe porque $\gcd(400,P)=1$. Entonces

$$N_s(j+h)-N_r(j)=F(400h+s-r)\equiv0\pmod P.$$

Así, **las dos cribas descartan exactamente las mismas posiciones después de un desplazamiento cíclico**. En un período completo ambas conservan la misma fracción $\prod_{p\mid P}(1-1/p)$. Un tramo corto puede ser muy distinto. La igualdad se refiere a la criba finita y no demuestra que el primer primo llegue en el mismo instante.

También hay una equivalencia con el control convencional. En cada bloque de 400 valores consecutivos de $K$, la aplicación $K\mapsto KF+1\bmod400$ recorre todos los restos una vez. Reunir las 160 columnas y ordenarlas coincide con recorrer los $K$ pares de base 3 y quitar los múltiplos de 5 de $N$. Esa selección ya se hace en la criba común. La [distribución asintótica de primos en progresiones de módulo fijo](https://kskedlaya.org/ant/chap-primes-in-ap.html) da contexto para las columnas ordinarias. No se usó para predecir ventanas cortas ni para comparar módulos que cambian con el tamaño.

## Por qué la base 707 se certifica con una sola comprobación

Se cumple $707=7\cdot101$. A 299 cifras tomamos $F=707^{100}$ y $K\equiv306\pmod{400}$. A 1.000 cifras tomamos $F=707^{341}$ y $K\equiv358\pmod{400}$. Ambas elecciones dan $N=KF+1\equiv307\pmod{400}$. Son las mismas progresiones si se omite toda referencia a las letras.

En ambos tamaños $G=101^e$ divide a $N-1$ y $G^2>N$. Para aplicar el [criterio de Pocklington](https://t5k.org/prove/prove3_1.html) alcanza con un testigo $a$ para el que

$$z=a^{(N-1)/101}\bmod N,\qquad z^{101}\equiv1\pmod N,\qquad\gcd(z-1,N)=1.$$

En efecto, para todo primo $\ell$ que divida a $N$, el orden de $a$ módulo $\ell$ divide a $N-1$ pero no a $(N-1)/101$. Por lo tanto contiene toda la potencia de 101 presente en $N-1$ y divide a $\ell-1$. Así $\ell>G>\sqrt{N}$, lo que impide que $N$ sea compuesto. La misma prueba se aplica con varios primos y un testigo por cada uno cuando hace falta combinar sus potencias.

En el primer tramo de la reserva de 1.000 cifras se obtuvo el siguiente primo, con testigo 2.

$$N=19\,298\,949\,364\,240\,868\,670\,860\,388\,758\cdot707^{341}+1.$$

El [archivo de ejemplos](ejemplos-1000.csv) incluye los enteros completos del primer tramo de cada recorrido. No se investigó la prioridad histórica de esos primos.

## Datos y reproducción

Las 14.704 búsquedas llegaron a un primo dentro del límite. Una segunda implementación, con enteros de Python y sin FLINT, verificó los 14.704 certificados, incluidos los de las 288 búsquedas de 1.000 cifras. Se cuentan búsquedas y certificados, no necesariamente primos distintos.

El entorno fue macOS 26.6.2 arm64 con Python 3.12.16, python-flint 0.9.0 y FLINT 3.6.0. Cada serie se ejecutó en un proceso único con criba hasta 10.000 o 65.536, según el tamaño, en bloques de 4.096 posiciones. El límite fue de 65.536 posiciones por intento. La carga de bibliotecas, la tabla común de primos, el armado del experimento, la escritura y la verificación independiente quedan fuera del reloj. Se guardan también los tiempos de CPU.

El [programa de medición](medir.py) usa directamente [Proth y Pocklington](https://t5k.org/prove/prove3_1.html) en cada candidato que pasa la criba. A diferencia de la [medición previa](../otras-letras/INFORME.md), prescinde de una prueba de primo probable separada. Las comparaciones de tiempo son internas a esta corrida. Una familia marcada con resto 0 es libre y la marca −1 identifica el control de Proth. En 1.000 cifras solo se ejecutaron la finalista, sus controles y las dos referencias de base 3.

- [2.299 combinaciones](combinaciones.csv) y [160 columnas con sus dos clasificaciones](columnas.csv).
- [Tiempos, coeficientes y testigos](tiempos.csv), [resumen por familia](resumen.csv) y [contrastes emparejados](contrastes.csv).
- [Verificador independiente](auditar.py) y [cálculo de las estadísticas](resumir.py).

Para verificar con Python 3.12 sin instalar FLINT, ejecutar en una copia de esta carpeta. El primer programa regenera los ejemplos y el segundo regenera las tablas derivadas. Ambos leen los tiempos originales sin modificarlos.

~~~sh
python3 auditar.py
python3 resumir.py
~~~

Para medir de nuevo se copian los tres programas a una carpeta vacía con python-flint 0.9.0 instalado y se ejecuta primero `python3 medir.py tiempos.csv`. La medición requiere un archivo nuevo para no alterar los tiempos originales. Puede cambiar la finalista. El verificador reconstruye los inicios, revisa la selección, las progresiones y los testigos. No repite cada descarte previo a los primos obtenidos.
