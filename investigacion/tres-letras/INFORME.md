# Tres letras después de las tav

**Se encontraron cuatro cuartetos simultáneos, 16 primos, con 3.215.009.637.779 tav iniciales.** Es el primer caso desde k = 1 y el único hasta k = 20.000.000.000.000 inclusive. La misma fila contiene 30 primos distintos si se incluyen los que quedan fuera de esos grupos.

Hay tres maneras de contar. Mantenerlas separadas evita confundir cuartetos, pares y valores individuales.

| Qué se exige al mismo prefijo | Mejor resultado encontrado | Cantidad k de tav iniciales |
|---|---:|---:|
| Cuartetos completos de la forma estudiada | 4 grupos, 16 primos | 3.215.009.637.779 |
| Parejas distintas a igual distancia de un mismo centro | 23 pares, 46 primos | 2 |
| Primos distintos sin exigir agrupación | 80 primos | 1 |

Los récords de parejas y valores individuales se midieron en el primer millón de prefijos. No se afirma que sean máximos absolutos. [Ejemplos con números y letras](EJEMPLOS.md) · [Controles completados](revision.txt)

## De dos a tres letras

Se toman k ≥ 1 copias iniciales de ת y tres letras adicionales elegidas entre los 22 valores tradicionales de 1 a 9, de 10 a 90 por decenas y de 100 a 400 por centenas. Se permite repetir letras e incluir otra ת en el final. Intercambiar el orden de las letras no cambia la suma.

Se obtienen 2.024 combinaciones sin ordenar con repetición, 577 sumas distintas y [215 sumas](sufijos.csv) que evitan 2 y 5. Son 3, 7, 9 y **53 bloques completos** de la forma b + {1, 3, 7, 9}. Las [bases](bases.csv) son todas las decenas desde 10 hasta 500, más 600, 700 y 800. En cada bloque, b es la suma de dos letras y la tercera toma los valores de א, ג, ז o ט. El final 3, 7, 9 queda incompleto porque tres letras positivas no suman 1.

La forma elegida cuenta tav del prefijo. Por ejemplo 470 = 70 + 400 agrega otra tav entre las tres letras finales. Si se prohíbe esa letra adicional, el ejemplo de los 16 queda fuera. La búsqueda abarcó también todas las subfamilias sin esa letra. En los primeros 20 billones de prefijos ninguna de ellas alcanzó cuatro cuartetos.

### Una consecuencia para la representación

**Se puede representar todo primo mayor que 401** bajo esta regla. Escribimos el primo como 400q + r con 0 ≤ r < 400. Como es mayor que 5, su resto es coprimo con 400. De los 160 restos posibles, 159 figuran directamente entre las sumas menores que 400. Para el resto 1 se usa 401 = 200 + 200 + 1 y se resta una tav del prefijo, de modo que 400q + 1 = 400(q − 1) + 401. Cuando el primo es mayor que 401 y r = 1, q − 1 sigue siendo positivo. El mismo argumento sirve para los compuestos coprimos con 400 mayores que 401. La representación por sí sola no distingue primalidad.

## Los 16 primos

El prefijo vale 1.286.003.855.111.600. En cada fila se agregan las dos letras indicadas y después uno de los cuatro finales.

| Letras | Suma | Primer primo | Último primo |
|---|---:|---:|---:|
| י + י | 20 | 1.286.003.855.111.621 | 1.286.003.855.111.629 |
| מ + ק | 140 | 1.286.003.855.111.741 | 1.286.003.855.111.749 |
| ס + ר | 260 | 1.286.003.855.111.861 | 1.286.003.855.111.869 |
| ע + ת | 470 | 1.286.003.855.112.071 | 1.286.003.855.112.079 |

Los dos primos interiores de cada fila están a 2 y 6 del primero. [Los dieciséis enteros verificados](dieciseis.csv) y [la fila completa con los divisores de los compuestos](fila_3215009637779.csv).

### Las simetrías que sirvieron

- Cada cuarteto se organiza alrededor de 400k + b + 5, con desplazamientos ±2 y ±4. Un resto del centro por divisor permite descartar el grupo si coincide con uno de esos desplazamientos módulo ese divisor.
- Las tres primeras bases son 20, 140, 260. Sumar 120 traslada el primer cuarteto al segundo y el segundo al tercero. Esos 12 números se reflejan alrededor de 1.286.003.855.111.745.
- Las dos últimas bases se llevan 210. Para una misma letra final, sus números tienen el mismo resto por 2, 3, 5 y 7.
- El conjunto de 16 carece de centro común. Para que las cuatro bases a < b < c < d den un hipercubo aditivo de dimensión 4 se necesita a + d = b + c. Esta igualdad también basta, pues los cuatro pasos serían 2, 6, b − a y c − a a partir del primer número. En el ejemplo, 20 + 470 = 490 y 140 + 260 = 400.

Se ve la diferencia al probar la base 350 en vez de 260. Con 20, 140, 350 y 470 sí habría simetría global. Pero 1.286.003.855.111.957 = 17 × 75.647.285.594.821. Para este k, al filtrar hasta 13 quedan las cinco bases 20, 140, 260, 350, 470. La prueba por 17 descarta 350 y deja exactamente las cuatro que finalmente funcionan.

## Hasta dónde llega el límite

Para cada divisor primo p y cada base b se descarta todo k para el que alguno de los cuatro números sea múltiplo de p. En el rango considerado todos los números son mayores que los divisores de los filtros iniciales. Al filtrar con 3 y 7 quedan como máximo nueve cuartetos. Con 11 quedan siete. Al agregar 13 quedan como máximo **seis**. Esto se prueba recorriendo las [3.003 clases](filtro3003.csv) de k módulo 3 × 7 × 11 × 13. Solo 36 clases dejan seis bases.

Quedan 28 conjuntos distintos de seis bases que evitan una obstrucción local para todo primo. Se comprobó hasta 23 y todo primo mayor que 24 tiene más residuos que los 24 valores del conjunto. Esto permite sobrevivir a cada control local, pero no demuestra la existencia de una fila con los 24 primos. El techo de 24 es exclusivo de los cuartetos completos.

| Búsqueda | Familias admisibles | Intervalo continuo de k explorado | Resultado |
|---|---:|---:|---|
| Cuatro cuartetos | 738 | 1 a 20.000.000.000.000 | Un caso |
| Cuatro cuartetos con un centro común | 56 | 1 a 1.000.000.000.000.000 | Ninguno |
| Cinco cuartetos | 267 | 1 a 1.000.000.000.000.000 | Ninguno |
| Seis cuartetos | 28 | 1 a 1.000.000.000.000.000 | Ninguno |

Las búsquedas son inclusivas. Se pudo extender más la de los grupos mayores porque los filtros eliminan más posibilidades. La segunda fila es una subfamilia de la primera con una ampliación de rango. [Cuatro](cuatro_01.csv) · [Ampliación de cuatro con simetría](espejo/simetricas.csv) · [Cinco, primera parte](cinco.csv) · [Cinco, segunda parte](cinco_extra.csv) · [Seis](seis.csv).

## Primos sueltos y parejas

Con una sola tav inicial, 80 de las 215 sumas admisibles dan primos. Dos ejemplos son 409 = 400 + 1 + 1 + 7 y 419 = 400 + 1 + 8 + 10. Se comprobaron las [frecuencias del primer millón de prefijos](frecuencias.csv) mediante dos cribas. El primer prefijo fue el único que alcanzó 80 en ese intervalo.

Para una cota superior general se parte de los 215 sufijos y se elimina para cada primo p de 3 a 37, excluido 5, una posible clase de restos de sufijos. La clase que hay que quitar es −400k módulo p. Se conservan todas las posibilidades, deduplicando y podando los conjuntos de menos de 98 porque no pueden volver a crecer. El máximo que queda es 98. Esto prueba una cota universal de **98 primos individuales**. Hay [98 sufijos](admisibles98.csv) sin obstrucción modular fija, pero desconocemos si alguna fila alcanza esa cota.

Con dos tav iniciales hay 79 primos. De ellos, [46 se emparejan alrededor de 1.050](espejo1050.csv), por ejemplo 809 y 1.291, 821 y 1.279, 1.049 y 1.051. Todos esos pares suman 2.100, múltiplo de 2, 3, 5 y 7. Para cada divisor de esa lista, si un miembro es múltiplo, el otro también. Por eso se pueden descartar juntos al probar esos divisores. Para verificar el récord de pares se contaron los puntos medios de todos los pares de primos de cada fila que aún podía igualar o mejorar el récord.

Entre las primeras 1.000.000 de filas, 17.834 tienen exactamente un cuarteto, 125 tienen dos y dos tienen tres. El primer doble aparece en k = 4 y el primer triple en k = 39. [Filas con más de un cuarteto](varios.csv).

## Verificación y reproducción

El [buscador principal](buscar.cpp) recorre las clases permitidas módulo 646.969.323, criba en bloques de 64 posiciones y filtra por divisores hasta 997. En k = 1, 2 usa división directa. Usa el pequeño teorema de Fermat en base 2 para rechazar compuestos y comprueba por división entera los grupos que sobreviven. La criba usa aritmética entera, con productos de 128 bits cuando hace falta.

El [segundo programa](cruzar.cpp) genera las 738 cuaternas independientemente. Usa período 22.309.287, criba por columnas y división por primos hasta la raíz, sin el filtro de potencias. En los primeros 20 billones de k ambos coincidieron para cada combinación en el número de candidatos que pasó los controles hasta 397 (65.095.260 en total) y en la única solución. Cada uno de los 16 números se [comprobó por separado](comprobar.cpp) probando 2 e impares hasta su raíz cuadrada entera. La ampliación de las familias de cuatro simétricas y las búsquedas de cinco y seis se realizaron con el programa principal.

Para revisar los archivos existentes basta ejecutar `python3 -B revisar.py`. Para repetir todos los cálculos, usar una copia descomprimida con Python 3.9 o posterior, compilador C++17 compatible con enteros de 128 bits y sistema de 64 bits. El proceso puede tardar varios minutos y regenera los datos.

```sh
sh reproducir.sh
```

La variable HILOS permite usar entre 1 y 10 hilos. El estudio se realizó en arm64 con Apple Clang 21. Los tiempos dependen del equipo y la carga. No se infiere un máximo global observado más allá de los límites del barrido ni una ventaja predictiva de las letras por sí mismas.
