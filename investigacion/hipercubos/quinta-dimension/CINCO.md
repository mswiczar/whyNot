# Cinco decisiones y 32 primos

## La idea en lenguaje cotidiano

La [tabla clásica de 22 letras](https://www.chabad.org/library/article_cdo/aid/5541252/jewish/Everything-You-Need-to-Know-About-Gematria.htm) usa las unidades de 1 a 9, las decenas de 10 a 90 y las centenas de 100 a 400. Hay dos reglas distintas que se pueden estudiar con esa misma tabla.

- **Suma de letras.** Una álef y una tet suman 1 + 9 = 10 en cualquier orden. Conservar exactamente las mismas letras, contando repeticiones, obliga a conservar la suma. Para obtener diferentes sumas hay que cambiar las letras elegidas.
- **Bloques de whyNot.** Las letras se suman dentro de cada bloque. Los bloques tienen pesos 1, 1.000, 1.000.000, etc., de derecha a izquierda. Por eso 1 | 009 y 9 | 001 son dos números distintos, 1.009 y 9.001, ambos primos. Usan las mismas dos letras.

En cada caso, cinco elecciones con dos opciones dan 32 configuraciones. Pedimos además que los 32 números sean distintos. La dimensión cuenta decisiones independientes.

## Un ejemplo explícito por suma

Elegí una opción de cada fila y sumá las cinco. Cada letra tiene el valor de la tabla clásica. Las agrupaciones son sumas de letras y no requieren la escritura canónica del total.

| Eje | Primera opción | Segunda opción | Diferencia |
|---|---|---|---:|
| A | ד = 4 | ע = 70 | 66 |
| B | י = 10 | צ מ = 90 + 40 = 130 | 120 |
| C | ו = 6 | ר ס ט ז = 200 + 60 + 9 + 7 = 276 | 270 |
| D | א = 1 | ש ל ח ג = 300 + 30 + 8 + 3 = 341 | 340 |
| E | כ ב = 20 + 2 = 22 | ת = 400 | 378 |

La base 43 y los cinco incrementos se tomaron del ejemplo de dimensión cinco de [OEIS A402406](https://oeis.org/A402406). La asignación de los grupos de letras se obtuvo buscando opciones disjuntas en la tabla. Se utilizan 18 letras distintas entre todas las opciones. Ninguna se repite en una selección. Las 32 sumas son primas, verificadas por división entera hasta la raíz cuadrada. Acá sí cambia el inventario de letras de una selección a otra.

## Resultado con las mismas letras en todos los vértices

**Proposición.** Al extender la escritura clásica de whyNot a tantos bloques de tres cifras como sean necesarios, existe un hipercubo de cinco dimensiones formado por 32 primos distintos de exactamente 135 cifras. Todos tienen el mismo multiconjunto de letras. Cada uno de los cinco ejes modifica un segmento propio y siempre realiza una misma redistribución de letras por bloque en sus 16 aristas. Además, existe un ejemplo de 300 cifras en el que aparecen las 22 letras clásicas y cada eje solo reordena bloques enteros de tres cifras.

La demostración es de existencia. Las cifras 135 y 300 son longitudes suficientes, sin pretensión de minimalidad. No se han localizado los vértices concretos de esas dos construcciones. La aplicación revisada llega a nueve cifras. Para la extensión se conserva la conversión de cada bloque 000–999 y se trabaja con enteros exactos.

### 1. Cómo obtener un par de opciones sin perder las otras decisiones

Escribimos un entero como cinco segmentos consecutivos. Cada segmento agrupa varios bloques de tres cifras. Pensemos en una tabla donde las filas son las B posibles palabras de un segmento y las columnas son las combinaciones de todos los otros segmentos. Se marca cada celda que da un primo. Tras una o más elecciones se marca una celda solo cuando todas las combinaciones ya elegidas dan primos.

La densidad δ es la fracción de celdas marcadas. Clasificamos las B palabras del segmento en un máximo de K clases. Dos palabras de la misma clase deben usar exactamente las mismas letras, con sus multiplicidades.

**Lema.** Si δ > K/B, hay dos palabras distintas de la misma clase que tienen marcadas en común al menos una fracción (δ − K/B)² de las columnas.

**Prueba.** Elegimos una primera palabra uniformemente entre las B y una segunda uniformemente en la clase de la primera, permitiendo que coincidan. Para una columna fija, sean nᵢ los tamaños de las clases y aᵢ las cantidades de filas marcadas en esa columna dentro de cada clase. La probabilidad de que ambas palabras estén marcadas y sean distintas es

$$
\frac1B\sum_i \frac{a_i(a_i-1)}{n_i}
\;\ge\;\frac1B\sum_i\frac{(a_i-1)_+^2}{n_i}
\;\ge\;\left(\frac{\sum_i(a_i-1)_+}{B}\right)^2
\;\ge\;\left(\frac{\sum_i a_i}{B}-\frac KB\right)_+^2.
$$

Aquí el subíndice + significa tomar el máximo con cero. La desigualdad central es Cauchy–Schwarz y usa que la suma de los nᵢ es B. Promediamos sobre las columnas. Por convexidad del cuadrado de la parte positiva, la probabilidad media es al menos (δ − K/B)². Una pareja fija tiene que alcanzar por lo menos ese promedio. Las parejas idénticas contribuyeron cero, por lo que la elegida tiene dos palabras distintas.

Aplicamos el lema cuatro veces. En cada paso marcamos únicamente las columnas que funcionan para ambas opciones. El denominador de la nueva densidad es el tamaño del producto completo de los segmentos restantes, incluidas las columnas sin marcar. Al llegar al quinto segmento basta que la densidad restante sea mayor que K/B. Habrá más palabras válidas que clases y dos de ellas estarán en la misma clase. Las cinco parejas garantizan los 32 primos simultáneamente.

### 2. De dónde sale la densidad de partida

Sea L la longitud decimal y X = 10^L. Permitimos todos los enteros de esa longitud con primera cifra no nula y última cifra en 1, 3, 7 o 9. Hay 0,36 X posibilidades y todos los primos de esa longitud están entre ellas. La primera y la última restricción están en segmentos distintos.

Usamos las desigualdades (3.5) y (3.6), corolario 1, página 69 de [Rosser y Schoenfeld, 1962](https://doi.org/10.1215/ijm/1255631807) ([texto de la página](https://denisevellachemla.eu/Rosser-Schoenfeld-1962.pdf#page=6)). Para los dos extremos del intervalo basta la cota inferior x/log(x) y la superior 1,25506 x/log(x) para la cantidad de primos hasta x. Con logaritmo natural, log(10) < 7/3 y 1,25506 < 1,26, obtenemos

$$
\frac{\pi(X)-\pi(X/10)}{X}>
\frac{3}{7L}\left(1-\frac{1{,}26 L}{10(L-1)}\right).
$$

Para 135 cifras descartamos incluso los enteros con once bloques no nulos o menos. Son a lo sumo la suma de C(45,j) × 999^j para j de 0 a 11. Cada bloque no nulo aporta al menos una letra. Esta exclusión obliga a usar una colección diferente de la del ejemplo anterior, que tenía diez letras. Tras la resta, al dividir por 0,36 X la densidad de partida supera 1/135.

### 3. Cómo contar las clases de un segmento

Sea m el número de bloques del segmento. En la escritura clásica, cada centena usa de cero a dos tav y, a lo sumo, otra letra entre ק, ר y ש. Las cantidades de estas tres últimas suman como máximo m. Esto da a lo sumo (2m + 1) × C(m + 3, 3) inventarios de centenas. Aquí C(n,r) es el coeficiente binomial.

Entre los m bloques, si k terminan en 15 o 16, hay k + 1 formas de repartir esas dos excepciones, escritas טו y טז. En los otros m − k bloques se cuentan las decenas y las unidades por separado, incluyendo los ceros. Cada columna da a lo sumo C(m − k + 9, 9) colecciones de dígitos. Por lo tanto alcanza usar

$$
K(m)=(2m+1)\binom{m+3}{3}
\sum_{k=0}^m(k+1)\binom{m-k+9}{9}^{2}.
$$

El tamaño B del segmento es 1.000^m, multiplicado por 0,9 para el primero y por 0,4 para el último. En la tabla se muestran redondeos. El cálculo de las desigualdades se hace con fracciones exactas.

| Segmento desde la izquierda | Bloques m | Cota inferior de densidad al entrar | Cota superior K/B |
|---|---:|---:|---:|
| 1 | 4 | 7,4074 × 10⁻³ | 2,1613 × 10⁻⁴ |
| 2 | 5 | 5,1715 × 10⁻⁵ | 3,1960 × 10⁻⁶ |
| 3 | 7 | 2,3540 × 10⁻⁹ | 3,5155 × 10⁻¹⁰ |
| 4 | 11 | 4,0100 × 10⁻¹⁸ | 4,6524 × 10⁻¹⁹ |
| 5 | 18 | 1,2565 × 10⁻³⁵ | 8,1952 × 10⁻³⁶ |

En cada fila la tercera columna supera a la cuarta. Los segmentos suman 45 bloques, es decir 135 cifras. Al elegir la palabra numéricamente menor de cada pareja se obtiene el origen. La diferencia entre las dos palabras de cada segmento, multiplicada por su peso posicional, es el paso fijo de ese eje. Cada combinación escribe un número diferente, porque los segmentos son disjuntos y de largo fijo. Tampoco hay acarreo entre segmentos. El cambio en las cantidades de cada letra por bloque de ese eje es idéntico en sus 16 aristas y no afecta a los otros cuatro ejes.

### 4. Una versión con todas las letras y los mismos bloques

Tomamos 300 cifras, es decir 100 bloques. Quitamos todos los enteros a los que les falte alguna de las 22 letras. Si una letra aparece en f de las 1.000 escrituras de bloques, a lo sumo (1.000 − f)^100 cadenas la omiten. Sumamos esas 22 cotas, aunque un mismo entero pueda descontarse varias veces. El verificador calcula cada f directamente sobre 000–999. La densidad restante supera 1/700.

Ahora la clase de un segmento es el multiconjunto de sus bloques enteros. El número de clases es a lo sumo C(999 + m, m). Con segmentos de 7, 11, 16, 25 y 41 bloques, el mismo lema da los cinco pares. Esta vez basta reordenar bloques completos. Ese reordenamiento conserva los dígitos decimales y las multiplicidades de los símbolos de cualquier codificación determinista de cada bloque. La comprobación de que aparecen todos los símbolos del alfabeto corresponde específicamente a las 22 letras clásicas.

## Dos álef móviles

Si mantenemos los cuatro movimientos del [ejemplo de 823.251.199](../INFORME.md) y movemos una segunda álef entre los bloques de peso 10¹² y 10¹⁵, obtenemos [32 valores distintos](vertices-5d.csv). Hay cuatro primos en la primera mitad y tres en la segunda. El [verificador de los dos bloques](comprobar_5d.py) comprueba la primalidad y las 80 aristas. Para reproducir la tabla desde esta carpeta, ejecutá `python3 comprobar_5d.py`.

Con esos cuatro movimientos originales, cualquier bloque libre de peso 1.000^k para la segunda álef deja al menos ocho compuestos entre los 16 valores de esa mitad. En efecto, 1.000 equivale a −1 tanto módulo 7 como módulo 13. Si k es par, los estados (B,C) = (1,1) y (1,0) dan múltiplos de 7 y 13 respectivamente. Si es impar, los estados son (0,0) y (0,1). En cada caso A y D son libres. Esta obstrucción se limita a la familia indicada.

## Qué puede verificarse directamente hoy

El censo anterior de whyNot registró seis cubos aditivos de 16 primos con las mismas letras clásicas hasta diez cifras. Un hipercubo de 32 primos necesitaría diez caras de 16 distintas, una por cada eje y estado. Si ese censo es completo, no puede haber un ejemplo de 32/32 dentro de ese límite.

En números concretos encontré dos ejemplos de cinco movimientos fijos. No afirmo que sean óptimos.

- Con otras letras, desde 40.549.963 y pasos 399.600, 2.991.006, 19.999.980, 99.999.900 y 399.999.600, salen 22 primos de 32.
- Con las letras del cubo anterior y moviendo una tav adicional entre bloques, desde 423.251.599 y pasos 5.999.994, 69.969.960, 99.800.100, 399.999.600 y 999.999.000, salen 24 de 32.

El archivo [verificar_existencia.py](verificar_existencia.py) comprueba las cotas con fracciones exactas, las 80 aristas de cada ejemplo posicional y la primalidad de los números explícitos por división entera. Ejecutar con Python 3.9 o posterior. La opción `--csv` reproduce [ejemplos.csv](ejemplos.csv). La prueba de conteo se inspira en el problema de encontrar productos completos dentro de conjuntos densos, estudiado por [Erdős en 1964](https://www.renyi.hu/~p_erdos/1964-13.pdf). Las longitudes concretas de esta nota se deducen de las cuentas anteriores y quedan abiertas a revisión independiente.
