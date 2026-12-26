# Tres letras, simetrías y primalidad

**La terminación sola no decide si un entero es primo. Con el número completo sí se puede decidir sin recorrer divisores uno por uno.** Hay una simetría de las potencias que puede revelar que un número es compuesto. Las letras sirven como puntos de partida para esa prueba, pero por sí solas pueden dejar pasar compuestos.

## El ejemplo de 929 y 1.729

Con k copias de ת, seguidas de tres letras de valores a, b y c, se estudia n = 400k + a + b + c, con k ≥ 1. Se admiten repeticiones, incluida otra ת. Para ט, כ y ק, los valores son 9, 20 y 100. Su suma es 129. Con dos tav resulta 929, primo. Con cuatro resulta 1.729 = 7 × 13 × 19, compuesto.

Incluso el [conjunto de ternas posibles](formas.csv) es idéntico en los dos casos. Sin contar el orden, son (9,20,100), (9,30,90), (9,40,80), (9,50,70) y (9,60,60). No hay otra suma alcanzable con el mismo resto módulo 400. Al permutar las letras tampoco cambia el total.

Con k fijo, una reflexión puede intercambiar un primo y un compuesto. Para k = 1, י y כ suman 30. Si la última letra es ג se obtiene 433, primo. Si es ז se obtiene 437 = 19 × 23. Son reflejos respecto de 435 y ambos superan los filtros por primos hasta 17.

### Prueba que cubre todas las terminaciones

Las 22 letras permiten 2.024 ternas sin orden. De ellas, 640 producen las 215 sumas que no son pares ni múltiplos de 5. Todas las demás siempre dan compuestos para k positivo. Cada una de las 215 sumas candidatas produce al menos un primo y un compuesto ya entre k = 1 y k = 8. La última en mostrar ambos estados fue 71, con 471 compuesto y 3.271 primo. [Un ejemplo de cada estado por suma](sufijos.csv).

Hay también una obstrucción general para cualquier patrón que repita sus decisiones con un período fijo M en la cantidad de tav. Si p = 400k + s es primo, reemplazar k por k + Mp conserva la terminación y el resto módulo M. Sin embargo, el nuevo valor es p(1 + 400M), compuesto. Esto cubre cualquier lista fija de restos tomando M como un múltiplo común. Para p = 929 se conservan incluso las cinco ternas posibles y los restos de todos sus prefijos. El argumento no descarta reglas que utilicen información del número completo sin un período fijo.

## Primera simetría, recorrer un círculo

Se disponen n posiciones en un círculo y se avanza siempre una distancia d. Se visitan todas exactamente cuando el máximo común divisor de n y d es 1. Con tres letras hay siete saltos naturales contando los repetidos, a, b, c, a+b, a+c, b+c y a+b+c. Todos están entre 1 y n−1. Si un salto separa el círculo en varios ciclos, n es compuesto. Se pueden comprobar juntos calculando el máximo común divisor de n y el producto de los saltos.

Para la terna (9,20,100), los siete saltos recorren todo el círculo tanto en 929 como en 1.729. La prueba elimina algunos compuestos pero no alcanza para afirmar que n es primo.

## Segunda simetría, elevar al cuadrado

Si p es primo y x² deja resto 1 al dividir por p, entonces x tiene que dejar resto 1 o p−1. La razón es que p divide (x−1)(x+1), así que divide alguno de los dos factores.

Probemos con la letra כ de valor 20 en n = 1.729. Se escribe n−1 = 27 × 2⁶. Se empieza por el resto de 20²⁷ al dividir por 1.729 y se va elevando al cuadrado, guardando solo el resto.

| Operación | Resto |
|---|---:|
| 20 elevado a 27 | 1.084 |
| 1.084 al cuadrado | 1.065 |
| 1.065 al cuadrado | 1 |

Se puede comprobar a mano que **1.065² = 656 × 1.729 + 1**. El resto previo, 1.065, es distinto tanto de 1 como de 1.728. Eso certifica que 1.729 es compuesto sin averiguar sus divisores. Para 929 el primer resto con la misma letra es 1, de modo que esa prueba deja abierta su primalidad.

La prueba fuerte de Miller–Rabin para un n impar escribe n−1 = d × 2ˢ con d impar. Acepta una base a si a elevado a d da resto 1, o si aparece el resto n−1 en la sucesión de exponentes d, 2d, …, 2ˢ⁻¹d. Cualquier base que falle certifica composición. Que pasen las tres letras puede ser insuficiente. Por ejemplo 11.041 = 61 × 181 tiene una única terna posible (1,40,200) con 27 tav y las tres bases pasan.

**Decisión exacta en el rango del proyecto.** El [programa](primalidad.py) acepta enteros menores que 2⁶⁴, trata los valores pequeños y los pares por separado y usa como máximo las bases 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31 y 37. Son bases de potencias, no divisores que se prueban por turno. La garantía procede del [teorema 1.1 de Sorenson y Webster](https://arxiv.org/pdf/1509.00864), que sitúa el primer compuesto impar que supera las doce bases por encima de ese rango. La cota del programa es conservadora y no se extrapola a números arbitrariamente grandes.

## Una identidad exacta para tres letras y enteros de cualquier tamaño

Si el máximo común divisor de n y abc supera 1, n es compuesto porque las letras son positivas y menores que n. De lo contrario, la siguiente igualdad de polinomios caracteriza la primalidad, exigiendo igualdad de **cada coeficiente** módulo n.

> (aX + bY + cZ)ⁿ ≡ aXⁿ + bYⁿ + cZⁿ (mod n).

Si n es primo, todos los coeficientes mixtos se anulan y las potencias de a, b y c conservan sus restos. Si n es compuesto, sea p un primo que lo divide y pᵉ la mayor potencia de p que lo divide. El coeficiente de X elevado a n−p multiplicado por Y elevado a p es C(n,p)·aⁿ⁻ᵖ·bᵖ. La potencia de p que divide C(n,p) es exactamente p elevado a e−1, pues C(n,p) = (n/p)·C(n−1,p−1) y C(n−1,p−1) no es divisible por p. Como a y b son coprimos con n, ese coeficiente no se anula módulo n.

Es la extensión a tres variables del principio binomial del [lema 2.1 de Agrawal, Kayal y Saxena](https://www.cse.iitk.ac.in/users/manindra/algebra/primality_v6.pdf). Evaluar la identidad en un solo punto pierde la garantía. En 1.729 las potencias a la 1.729 de los siete saltos devuelven sus propios restos y, aun así, C(1.729,7) deja resto 247. Expandir el polinomio completo sería muy costoso. Para la prueba práctica se usó Miller–Rabin en el rango indicado.

## Qué pasó en la muestra

Se contrastaron los 399.839 enteros distintos entre 403 y 1.000.000 inclusive coprimos con 400. Se usó una criba de Eratóstenes independiente para clasificarlos. Había 78.419 primos y 321.420 compuestos. Cada número se contó una vez aunque admitiera varios acarreos. Para una sola escritura se eligió la suma final más chica, después la mayor cantidad de letras distintas de valor mayor que 1 y por último el orden numérico de la terna. Es una convención experimental.

| Filtro | Compuestos descartados | Compuestos que pasaron |
|---|---:|---:|
| Siete saltos, una terna | 186.753 | 134.667 |
| Saltos de todas las ternas | 214.650 | 106.770 |
| Potencia de la suma final, prueba simple de Fermat | 321.016 | 404 |
| Prueba fuerte con las letras de una terna | 319.405 | 2.015 |
| Prueba fuerte con las letras de todas las ternas | 321.415 | 5 |
| Doce bases fijas, con parada al primer fallo | 321.420 | 0 |

Ninguna prueba rechazó un primo. [Resultados](resultados.csv) · [Cinco compuestos que superaron todas sus letras](fallos_todas.csv). En 2.005 de los 2.015 casos que pasaron con una terna, la elegida era (1,1,1), que no informa nada. Usar la misma cantidad de bases fijas informativas dejó pasar 2.010 compuestos. Para el intervalo pequeño, la prueba con las bases fijas 2, 3 y 5 ya clasificó todo correctamente. No hay evidencia aquí de una ventaja predictiva propia de las letras.

## Medición sobre la fila de los dieciséis primos agrupados

Se clasificaron las 215 opciones del prefijo k = 3.215.009.637.779. Los 30 primos y los 185 compuestos coincidieron con el resultado previo. La [primera medición](tiempos.csv) dio 2.162,25 ms por división individual con tabla ya preparada y 1,85 ms con Miller–Rabin directo. Preparar la tabla para división tomó otros 367,66 ms. Se hicieron tres repeticiones tras una de calentamiento para división y 102 tras seis para los métodos de potencias.

Se repitió la comparación de métodos rápidos en [120 rondas medidas](control_mediciones.csv) después de 24 de calentamiento, rotando las 24 permutaciones del orden.

| Método exacto | Mediana para toda la fila |
|---|---:|
| Miller–Rabin directo | 1,841 ms |
| Siete saltos y luego Miller–Rabin | 1,578 ms |
| MCD con 3.003 y luego Miller–Rabin | 1,468 ms |
| Potencias de las letras y luego Miller–Rabin | 2,169 ms |

La geometría ahorró trabajo frente a la prueba directa en esta fila. El control aritmético con 3.003 = 3 × 7 × 11 × 13 descartó 110 compuestos y los saltos de las letras descartaron 100. Las mediciones son locales en Python 3.9.6 sobre Darwin arm64 y excluyen lectura de archivos e impresión. Se usó la misma lista de 215 candidatos ordenados, con una escritura por candidato tomada de la [fila previa](fila_grande.csv).

También se revisaron todas las escrituras de los [84 primos de las siete ternas de cuartetos](siete_grupos.csv), y la implementación directa se contrastó con una criba para cada entero de 0 a 1.000.000. [Pruebas](pruebas.txt).

## Cómo repetirlo

Con Python 3.9 o posterior, sin paquetes externos. El primer comando ejecuta la comparación de 929 y 1.729. El segundo recibe k y tres letras o sus valores. El tercero admite el entero directo. Los restantes regeneran los ensayos en una copia de la carpeta.

```sh
python3 -B primalidad.py
python3 -B primalidad.py 4 9 20 100
python3 -B primalidad.py 1286003855111621
python3 -B estudio.py
python3 -B medir.py
python3 -B control.py
python3 -B pruebas.py
```
