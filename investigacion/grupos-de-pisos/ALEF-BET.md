# ¿Acelera el cálculo intercambiar álef y bet?

**El intercambio da una segunda expresión exacta, con tiempos parecidos.** La aceleración importante aparece cuando solo necesitamos saber si el resto es cero. En 999.999.937, responder esa pregunta para las 14 franjas llevó 207 microsegundos sin tabla y 9,47 con la tabla preparada. La división anterior en Python tardó 2.339 microsegundos. Con una lista de primos y división en C bastaron 6,83.

El método de ceros es una prueba aritmética de coprimalidad. Se obtiene a partir de las rotaciones de las letras y también se puede aplicar directamente, sin recurrir a la guematría.

[Implementación](alef_bet.py) · [Controles](control_alef_bet.txt) · [Medianas y cuartiles](tiempos_alef_bet.csv) · [Lote de 1.000 entradas](tiempos_lote.csv)

## 1. El alcance de la simetría

En el [ensayo anterior](SIMETRIA.md), cada franja reunía distancias $a\le d\le b$ desde el piso de puras álef, con $a=2,4,8,\ldots$ y $b=\min(2a-1,\lfloor\sqrt n\rfloor)$. Ahora también nos detenemos en la primera franja cuyo resto es distinto de cero. Para lo que sigue suponemos que todas las anteriores dieron cero.

En una palabra del proyecto, cambiar todas las álef por bet y viceversa suele alterar la suma. Por eso usamos un círculo auxiliar de $n$ posiciones que admite dos símbolos. Las configuraciones con $d$ bet y $n-d$ álef son $\binom nd$. Intercambiar los símbolos preserva las rotaciones y lleva $d$ a $n-d$. Esta simetría por sí sola deja prácticamente intacta la cantidad de operaciones. Para $n\ge5$ y $d\le\sqrt n$ ya estamos en el lado corto de la fila de Pascal.

La parte útil para la nueva expresión es el tamaño de las órbitas. Toda órbita completa aporta $n$. Una órbita corta exige $e>1$ copias de un bloque, con $e$ divisor de $n$ y de $d$. La [prueba de las franjas](INFORME.md#3-demostración-de-la-equivalencia) descarta cualquier $e<a$. Como $d<2a$, necesariamente $e=d$. En el círculo hay una única bet por bloque y una sola órbita de tamaño $n/d$. Coincide con el peso de la órbita corta del piso original. Solo ocurre si $d$ divide a $n$.

Cada distancia con aporte no nulo es prima. Si fuera compuesta, tendría un divisor mayor que uno de tamaño a lo sumo $d/2<a$, ya descartado. Por tanto se pueden alternar los signos de la fila binomial sin cambiar el resto. Las distancias impares conservan signo positivo. Para $d=2$ se cumple $-n/2\equiv n/2\pmod n$ cuando $n$ es par. Las distancias positivas menores que $a$ tienen aporte nulo.

Por la [identidad de sumas alternadas de Pascal, lema 2.2.2](https://www.ma.rhul.ac.uk/~uvah099/Maths/CombinatoricsWeb.pdf#page=30), obtenemos dos fórmulas para el mismo resto.

$$R_a(n)\equiv\binom{n+b}{b}-1\equiv\sum_{d=1}^b(-1)^{d+1}\binom nd=1-(-1)^b\binom{n-1}b\pmod n.$$

La segunda fórmula se implementó con la misma biblioteca y la misma reutilización del binomial anterior que la primera. En el último corte de 999.999.937 los dos enteros ocupan **518.321 y 518.320 bits**. El ahorro es de un solo bit. En 45, después de que la primera franja dio 15, aplicar la última fórmula al corte 6 daría 9 aunque la segunda franja real da 24. La hipótesis de las franjas previas es esencial.

## 2. Cuando alcanza con saber si el resto es cero

En la primera franja que detecta composición, los aportes de las órbitas cortas suman una cantidad estrictamente entre 0 y $n$. La pregunta se reduce a saber si alguno de los primos del intervalo divide a $n$. Si $Q$ es el producto de esos primos, la franja da cero exactamente cuando el máximo común divisor de $n$ y $Q$ es 1.

- **Sin preparación**, en cada corte se calcula el [primorial](https://mathworld.wolfram.com/Primorial.html) de $b$, producto de todos los primos hasta $b$. Las franjas anteriores ya descartaron los primos menores que $a$.
- **Con preparación**, se guardan los 14 productos de las franjas para todo el rango de hasta nueve cifras. La tabla no contiene respuestas por número.
- **Control aritmético directo.** Si solo importa la decisión final, se puede comprobar la coprimalidad con un único producto que cubra hasta la raíz. Esto combina las condiciones de cero de las franjas. Sumar los restos podría ocultar señales por cancelación.

**Última franja recortada.** La tabla puede llegar más allá de $\lfloor\sqrt n\rfloor$ en la última franja. Su extremo máximo $2a-1$ es menor que $n$ porque $n\ge a^2$ y $a\ge2$. Un primo no se descarta por eso. Si un compuesto llega a esta franja, su menor divisor primo está dentro de la parte válida. El resultado de cero o no cero se conserva.

**Valor exacto del resto.** Los productos por sí solos responden la pregunta de cero o no cero. Si se solicita el valor de la primera señal, el programa recorre solo esa franja y suma $n/d$ para las distancias que dividen a $n$, con el extremo exacto. Por ejemplo, para 35 la franja final es de 4 a 5. El 7 queda fuera de ese intervalo y el resto correcto es 7. El cálculo de los grupos posteriores sigue disponible en el [programa de las 22 letras](simetria.py).

## 3. Comparación de tiempos

### Una decisión por número

Medianas de nueve rondas en **microsegundos**. Las columnas miden la misma respuesta de primalidad. En 999.002.449 la señal llega en la franja 14. En 999.999.939 aparece en la primera.

| Método | 999.999.937 | 999.002.449 | 999.999.939 |
|---|---:|---:|---:|
| Binomial anterior | 15.073,04 | 15.092,21 | 2,79 |
| Binomial alternado | 14.427,58 | 16.921,17 | 2,75 |
| Ceros por franja, sin tabla | 206,69 | 218,36 | 2,48 |
| Ceros por franja, con tabla | 9,47 | 10,77 | 2,11 |
| División por todos los enteros en Python | 2.338,70 | 2.562,28 | 0,93 |
| División por primos en Python, con lista | 144,93 | 166,89 | 0,29 |
| División en C por 2, 3 y candidatos $6k\pm1$ | 18,58 | 30,69 | 0,39 |
| División en C por primos, con lista | 6,83 | 8,70 | 0,81 |
| Un solo primorial, sin tabla | 115,42 | 125,20 | 141,80 |
| Un solo primorial, con tabla | 1,10 | 1,12 | 1,39 |
| Función de primalidad de FLINT | 0,37 | 0,36 | 0,24 |

Los cuartiles de los dos binomiales se solapan en el primo de nueve cifras. El orden se invierte en el compuesto de detección tardía. No hay evidencia de una mejora sostenida por cambiar de fórmula. Los tiempos varían entre sesiones. Todas las comparaciones de esta tabla proceden de la misma serie.

**Preparación medida por separado.** Crear la tabla de productos llevó 301 µs. Generar la lista de 3.401 primos llevó 1.268 µs. Copiarla al arreglo de C llevó otros 337 µs. Los valores con tabla presuponen que esos datos ya están preparados. El modo sin tabla genera sus productos durante cada consulta.

**Si se quieren los restos**, las 14 franjas de 999.999.937 dieron cero y tomaron 10,44 µs con la tabla. En 999.002.449, además de detectar composición, recuperar el último resto de 31.607 llevó el total a 866,39 µs. La diferencia corresponde al recorrido de la franja positiva. Los tiempos de división solo miden la decisión.

### Mil entradas consecutivas

Se usaron todos los enteros de 999.999.000 a 999.999.999 inclusive. Hubo 45 primos y 955 compuestos. Se comparó la secuencia completa de decisiones de cada método. El tiempo aquí es el del **lote entero, en milisegundos**.

| Método | Mediana |
|---|---:|
| Binomial anterior | 559,95 |
| Binomial alternado | 535,36 |
| División anterior en Python | 87,45 |
| Ceros por franja, sin tabla | 8,52 |
| División por primos en Python, con lista | 5,86 |
| Ceros por franja, con tabla | 2,09 |
| División en C sin lista | 0,86 |
| Un solo primorial, con tabla | 0,82 |
| División en C por primos, con lista | 0,62 |
| Primalidad de FLINT | 0,16 |

La prueba de ceros con tabla superó la división anterior en Python unas 42 veces en este lote. La división por primos en C fue 3,4 veces más rápida que la prueba de ceros. El producto único con tabla superó la división en C por primos en el caso individual de 999.999.937 y quedó por detrás en el lote. El resultado depende del tipo de entrada y del método de referencia.

## 4. Verificaciones y reproducción

Se contrastaron 19.553 restos hasta la primera señal con el conteo directo de 651.750 pisos para los enteros de 2 a 10.000. También se compararon las decisiones con tabla frente a una criba independiente del 2 al millón y se comprobaron 47 casos adicionales de borde o de nueve cifras. Los [controles](control_alef_bet.txt) no encontraron diferencias.

El [medidor](medir_alef_bet.py) usa CPython 3.12.16, python-flint 0.9.0 y macOS arm64. Los [controles de división en C](division_referencia.c) se compilaron con Apple Clang 21.0.0 y optimización `-O3`. El tiempo incluye la llamada desde Python. Se excluyeron compilación, importaciones, verificaciones y escritura de datos. Cada método se calentó y calibró por separado para apuntar a unos 12 ms o más por ronda. El orden de ejecución se mezcló con semilla fija. Los tiempos son medianas de nueve promedios por ronda. Las tablas con resultados incluyen los cuartiles primero y tercero.

Los registros crudos de [casos individuales](rondas_alef_bet.csv) y [lote](rondas_lote.csv) contienen nanosegundos totales y número de repeticiones. Cada repetición del lote recorre los mil enteros. El [verificador](verificar_alef_bet.py) recalcula los cuartiles y las medianas a partir de estos registros. El estudio cubre hasta nueve cifras.

Para repetir desde esta carpeta en un entorno de Python 3.12 con compilador C, ejecutar lo siguiente. Las dos órdenes de medición reemplazan sus respectivos CSV.

```sh
python3 -m pip install -r requirements-simetria.txt
python3 -B alef_bet.py --tabla 12 35 121 999999937 999002449 999999939
python3 -B medir_alef_bet.py
python3 -B medir_alef_bet.py --lote
python3 -B verificar_alef_bet.py
```
