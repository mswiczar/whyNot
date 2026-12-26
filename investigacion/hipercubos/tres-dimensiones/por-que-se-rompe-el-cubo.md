# Por qué se rompe el cubo de seis cifras

**Resultado.** Cuando se intercambian las centenas, las decenas y las unidades de dos bloques de tres cifras, el máximo es siete vértices primos. Hay once cubos que lo alcanzan. En el puente de 347.969 se puede construir un cubo con ocho primos si se permiten intercambios de grupos de letras de la guematría clásica. Las dos afirmaciones usan reglas distintas.

## 1. El alcance de la prueba

Escribimos un número de seis cifras como ABC | DEF. Cada eje permite intercambiar una vez un par de posiciones, independientemente de los otros dos ejes. Los pares son A con D, B con E y C con F. Pedimos ocho números distintos y todos de seis cifras.

Hay que elegir dos cifras distintas por columna. El orden dentro de cada par es irrelevante porque recorremos las dos orientaciones.

| Columna | Cifras posibles | Pares | Razón |
|---|---|---:|---|
| A, D | 1 a 9 | 36 | Ambas pueden ser la cifra inicial. |
| B, E | 0 a 9 | 45 | Ambas quedan en posiciones interiores. |
| C, F | 1, 3, 7, 9 | 6 | Ambas pueden cerrar el número. Otra terminación da al menos cuatro múltiplos de 2 o 5. |

Así quedan 36 × 45 × 6 = **9.720 candidatos**. Un cubo con siete primos también tiene que estar entre ellos. La única restricción adicional para alcanzar ocho es que los ocho números sean primos.

## 2. Dos simetrías de la divisibilidad

Llamemos X e Y a los bloques de tres cifras. Cada cifra aporta el mismo valor a la suma S = X + Y, sin importar en cuál de los dos bloques esté. Por eso S es constante en todo el cubo.

**Primera simetría.** Un vértice vale N = 1.000X + Y = 999X + S. Como 999 = 27 × 37, los ocho vértices tienen el mismo resto al dividir por 3 y también al dividir por 37. Si uno es múltiplo de cualquiera de esos primos, los ocho lo son.

El 3 solo descarta exactamente 3.240 cubos. Fijemos las decenas y las unidades. De los nueve dígitos posibles de la primera columna, tres dan cada uno de los restos 0, 1 y 2 módulo 3. Para obtener una suma dada módulo 3 hay nueve pares entre dos clases distintas y tres pares dentro de una clase. Se descartan, entonces, 12 × 45 × 6 cubos.

**Segunda simetría.** El vértice opuesto a N se obtiene al hacer los tres intercambios. Es N′ = 1.000Y + X. La suma N + N′ = 1.001S es múltiplo de 7, 11 y 13, porque 1.001 = 7 × 11 × 13. Si uno de esos primos divide a N, también divide a N′. Por ejemplo, 143.297 y 297.143 son opuestos y ambos son divisibles por 7.

Esto también explica una propiedad de los once cubos con siete primos. El único vértice compuesto jamás puede tener entre sus factores a 2, 3, 5, 7, 11, 13 o 37. Cada uno obligaría a que hubiera más vértices compuestos. En el cubo de la guía, 713.131 = 47 × 15.173.

El fundamento de esta segunda simetría es la [regla de divisibilidad por bloques de tres cifras](https://mathresearch.utsa.edu/wiki/index.php?title=Divisibility). La aplicación a los cubos y los recuentos son cálculos de esta investigación.

## 3. Cómo se completa la demostración

Para cada candidato, buscamos un vértice que sea múltiplo de un entero entre 3 y 727. Todos los vértices superan 100.000, así que cualquier divisor de ese tamaño demuestra que el vértice es compuesto. Podemos probar todos los impares, sin depender de una tabla de primos.

| Divisores probados hasta | Cubos que siguen en pie |
|---:|---:|
| Ninguno | 9.720 |
| 3 | 6.480 |
| 7 | 3.051 |
| 11 | 2.131 |
| 13 | 1.330 |
| 31 | 177 |
| 97 | 35 |
| 199 | 8 |
| 467 | 1 |
| 727 | 0 |

Estos son los últimos ocho. La primera columna identifica cada cubo por su menor vértice.

| Cubo | Vértice compuesto | Una factorización |
|---:|---:|---:|
| 307.639 | 339.607 | 229 × 1.483 |
| 423.649 | 623.449 | 283 × 2.203 |
| 161.387 | 181.367 | 293 × 619 |
| 233.687 | 287.633 | 383 × 751 |
| 137.399 | 397.139 | 409 × 971 |
| 427.799 | 427.799 | 419 × 1.021 |
| 407.599 | 509.497 | 467 × 1.091 |
| 537.679 | 637.579 | 727 × 877 |

**727 es el menor límite suficiente para esta criba.** En el último caso son primos 537.679, 539.677, 577.639, 579.637, 639.577, 677.539 y 679.537. En el único compuesto el menor factor primo es 727. Por eso una lista que use exclusivamente divisores menores que 727 nunca cubriría todos los cubos.

El cálculo independiente de primalidad prueba divisores hasta la raíz cuadrada de cada número. Todo compuesto tiene un factor en ese rango, como explica el [criterio elemental de divisibilidad](https://www.math.gordon.edu/ntic/ntic2020/section-inf-primes.html). El recuento de cubos con cero a ocho vértices primos, en ese orden, es 3.805, 1.283, 1.911, 1.519, 837, 276, 78, 11 y 0.

## 4. Un cubo de ocho primos en el puente de 347.969

En guematría clásica, el mismo conjunto de ocho letras, contando dos veces la tav, admite las siguientes **cuatro** decisiones independientes. En cada fila, un valor va al bloque izquierdo y el otro al derecho. Una tav sin pareja puede pasar entera al otro lado. El cero expresa su ausencia.

| Decisión | Opción inicial izquierda | Opción inicial derecha | Aumento posible de X |
|---|---|---|---:|
| a | ש = 300 | תק = 500 | 200 |
| b | 0 | ת = 400 | 400 |
| c | מ = 40 | ס = 60 | 20 |
| d | ז = 7 | ט = 9 | 2 |

Para a, b, c y d en {0, 1}, el primer bloque es X = 347 + 200a + 400b + 20c + 2d. El segundo es Y = 1.316 − X. Cada cambio conserva las letras entre los dos bloques. Los 16 números forman un hipercubo combinatorio de cuatro dimensiones. Doce son primos y coinciden con los doce del puente documentado en whyNot. Los cuatro compuestos aparecen en negrita.

| Centenas de X y de Y | X termina en 47 | X termina en 49 | X termina en 67 | X termina en 69 |
|---|---:|---:|---:|---:|
| 3 y 9 | 347.969 | 349.967 | 367.949 | 369.947 |
| 5 y 7 | 547.769 | 549.767 | **567.749** | 569.747 |
| 7 y 5 | **747.569** | **749.567** | 767.549 | 769.547 |
| 9 y 3 | 947.369 | **949.367** | 967.349 | 969.347 |

**Cubo decimal, a = b.** Los cambios de 200 y 400 se hacen juntos. Se intercambian 300 con 900, 40 con 60 y 7 con 9. Se toman la primera y la última fila. Queda un compuesto, 949.367 = 193 × 4.919.

**Cubo de bloques hebreos, b = c.** La tav viaja junto con el cambio de decenas. Se intercambian 300 con 500, 40 con 460 y 7 con 9. Se toman las dos primeras columnas de las dos primeras filas y las dos últimas columnas de las dos últimas filas. Los ocho son primos.

El segundo cubo tiene tres operaciones independientes. Cada una es reversible y se puede hacer en cualquier orden. Es una sección diagonal del hipercubo. Un paso que sincroniza dos decisiones recorre una diagonal de una cara del hipercubo original. De ahí que el cubo tenga una regla nueva de adyacencia. La conservación de letras se refiere a la notación clásica de whyNot y no exige que las cifras decimales originales se conserven.

## 5. Qué se puede concluir

La prueba es exhaustiva para las tres columnas homólogas y los números de seis cifras. Las simetrías por sí solas dejan 1.298 candidatos tras probar 3, 7, 11, 13 y 37. La criba finita resuelve el resto.

Otros dos controles acotan el resultado. Si se cambian las parejas de posiciones a 1↔3, 2↔4 y 5↔6, partiendo de 239.597 se generan ocho primos de seis cifras. Si se conservan las parejas originales en los seis últimos lugares y se fija un 4 delante de 683.997, los ocho resultados de siete cifras son primos.

## Reproducción

El archivo [verificar_cubos.py](verificar_cubos.py) se ejecuta con Python 3.9 o posterior, sin dependencias. Genera los candidatos sin leer la base de whyNot. Comprueba el máximo, el puente de 347.969 y los dos controles.

El [certificado de los 9.720 casos](testigos-cubos.csv) contiene una fila por cubo. Para revisar una fila basta verificar que el vértice contiene las mismas parejas de cifras en las posiciones indicadas y que el divisor multiplicado por el cociente da exactamente ese vértice. El certificado cubre una sola vez cada una de las 9.720 ternas de parejas.
