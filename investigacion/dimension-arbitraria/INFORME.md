# Hipercubos de primos de dimensión arbitraria con las mismas letras

El [hipercubo de 16 primos que comienza en 823.251.199](../hipercubos/INFORME.md) suscita una pregunta natural. ¿Existe algún límite para la cantidad de dimensiones de un hipercubo de primos cuyos vértices conservan exactamente las mismas letras hebreas?

La respuesta es negativa. Para cualquier número de dimensiones existen infinitos hipercubos de estas características. Más aún, puede exigirse que cada eje permute siempre los mismos bloques de tres cifras y que los distintos ejes operen sobre regiones disjuntas del número.

Este resultado se deduce del teorema de los números primos y de un teorema de combinatoria que Paul Erdős publicó en 1964.

---

## 1. Enunciado del teorema

Para todo entero positivo $d$, existen infinitos hipercubos aditivos de Hilbert de la forma

$$
H = \left\{ P + \sum_{i=1}^{d} \varepsilon_i h_i \;:\; \varepsilon_i \in \{0,1\} \right\}
$$

donde $P$ y los incrementos $h_1, \ldots, h_d$ son enteros positivos y se cumplen simultáneamente las siguientes condiciones:

1. Los $2^d$ vértices son números primos distintos.
2. Todos tienen la misma cantidad de cifras decimales.
3. Todos contienen los mismos bloques de tres cifras, con idénticas multiplicidades.
4. Todos conservan las mismas letras hebreas, con idénticas multiplicidades.
5. Todos conservan el mismo valor gemátrico sin ponderación posicional.
6. Cada eje corresponde a una permutación fija de bloques.
7. Las permutaciones de los distintos ejes afectan regiones disjuntas del número.

El inventario de letras permanece constante dentro de cada hipercubo y puede variar entre distintos hipercubos.

---

## 2. Un resultado de Paul Erdős

En 1964, Paul Erdős demostró un teorema sobre hipergrafos multipartitos completos \[1\]. Su corolario admite la siguiente formulación en términos de productos cartesianos.

Sea $d \geq 2$ un entero fijo y sean $X_1, \ldots, X_d$ conjuntos de $N$ elementos cada uno. Existe una constante positiva $C_d$, independiente de $N$, tal que, para todo $N$ suficientemente grande, cualquier subconjunto

$$
S \subseteq X_1 \times \cdots \times X_d
$$

que satisfaga

$$
|S| > C_d N^{d - \frac{1}{2^{d-1}}}
$$

contiene un producto cartesiano completo de la forma

$$
\{a_1, b_1\} \times \{a_2, b_2\} \times \cdots \times \{a_d, b_d\}
$$

donde $a_i \neq b_i$ para todo $i$.

En otras palabras, si un conjunto contiene suficientes puntos de una cuadrícula de dimensión $d$, necesariamente contiene las $2^d$ combinaciones que resultan de elegir entre dos valores distintos en cada coordenada. *(Al considerar $X_1, \ldots, X_d$ como $d$ clases disjuntas de vértices de un hipergrafo $d$-uniforme $d$-partito con $dN$ vértices, todo subhipergrafo completo $K^{(d)}(2, \ldots, 2)$ garantizado por el Teorema 1 de Erdős toma necesariamente dos elementos de cada coordenada $X_i$, pues ninguna hiperarista de $S$ contiene dos vértices de una misma parte).*

---

## 3. La representación de los números

Fíjese una dimensión arbitraria $d \geq 2$. Sea $m$ un entero positivo y defínase

$$
N = 1000^m.
$$

Considérense los números de exactamente $3md$ cifras decimales. Cada número se divide en $d$ regiones consecutivas de igual longitud. Cada región contiene $m$ bloques de tres cifras.

La representación de cada entero resulta entonces única:

$$
n = R_1 N^{d-1} + R_2 N^{d-2} + \cdots + R_{d-1} N + R_d
$$

donde

$$
0 \leq R_i < N
$$

y la primera región satisface

$$
R_1 \geq \frac{N}{10}.
$$

Los ceros iniciales de las regiones interiores conservan sus posiciones. El bloque `000` también conserva su posición, aunque carece de representación alfabética. Cada número queda así identificado con un punto de una cuadrícula de dimensión $d$:

$$
n \longleftrightarrow (R_1, R_2, \ldots, R_d) \in X_1 \times \cdots \times X_d, \qquad X_i = \{0, 1, \ldots, N - 1\}.
$$

---

## 4. La cantidad de inventarios posibles

Cada región contiene $m$ bloques cuyos valores pertenecen al conjunto

$$
\{000, 001, 002, \ldots, 999\}.
$$

El inventario de una región se define mediante las cantidades de apariciones de cada uno de esos $1.000$ bloques, independientemente de su orden. Cada cantidad puede variar entre cero y $m$. Por consiguiente, el número de inventarios posibles de una región es exactamente $\binom{m + 999}{999}$, y queda acotado superiormente por

$$
(m + 1)^{1000}.
$$

Para las $d$ regiones, la cantidad de combinaciones de inventarios regionales queda acotada por

$$
(m + 1)^{1000d}.
$$

Esta cota deliberadamente amplia resulta suficiente para la demostración. Para cualquier dimensión fija, la cantidad de inventarios posibles crece polinómicamente con $m$. Entretanto, la cantidad de números disponibles crece exponencialmente. De esta diferencia entre ambos crecimientos depende la demostración.

---

## 5. La cantidad de números primos

Sea $\pi(x)$ la cantidad de números primos menores o iguales que $x$. El teorema de los números primos establece que \[2\]

$$
\pi(x) \sim \frac{x}{\log x}
$$

cuando $x$ tiende a infinito (donde $\log$ denota el logaritmo natural). La cantidad de primos de exactamente $3md$ cifras es

$$
\pi(N^d) - \pi\!\left(\frac{N^d}{10}\right).
$$

Por el teorema de los números primos,

$$
\pi(N^d) - \pi\!\left(\frac{N^d}{10}\right) \sim \frac{9 N^d}{10 d \log N}.
$$

Puesto que $\log N = m \log 1000$, existe una constante positiva $c_d$ tal que, para todo $m$ suficientemente grande, la cantidad de estos primos es superior a

$$
c_d \frac{N^d}{m}.
$$

---

## 6. El principio del palomar

Clasifíquense todos esos primos según los inventarios de sus respectivas regiones. Existen, como máximo, $(m + 1)^{1000d}$ clases diferentes.

Por el principio del palomar, al menos una de ellas contiene una cantidad de primos superior o igual al promedio. Sea $S$ el conjunto de primos pertenecientes a esa clase. Entonces

$$
|S| \geq \frac{c_d N^d}{m (m + 1)^{1000d}}.
$$

Todos los integrantes de $S$ contienen los mismos bloques de tres cifras, con las mismas multiplicidades, dentro de cada región por separado (y satisfacen $R_1 \geq N / 10$). En consecuencia, también contienen exactamente las mismas letras hebreas.

---

## 7. La existencia del hipercubo

Para aplicar el resultado de Erdős basta demostrar que

$$
\frac{c_d N^d}{m (m + 1)^{1000d}} > C_d N^{d - \frac{1}{2^{d-1}}}.
$$

La desigualdad anterior equivale a

$$
\frac{N^{1 / 2^{d-1}}}{m (m + 1)^{1000d}} > \frac{C_d}{c_d}.
$$

Al sustituir $N = 1000^m$, resulta

$$
\frac{1000^{m / 2^{d-1}}}{m (m + 1)^{1000d}} > \frac{C_d}{c_d}.
$$

Para cualquier dimensión fija $d$, el numerador crece exponencialmente y el denominador crece polinómicamente. Por lo tanto,

$$
\lim_{m \to \infty} \frac{1000^{m / 2^{d-1}}}{m (m + 1)^{1000d}} = \infty.
$$

La desigualdad necesariamente se cumple para todo $m$ suficientemente grande. El teorema de Erdős garantiza entonces la existencia de dos valores distintos para cada región, que pueden ordenarse de modo que $a_i < b_i$, y tales que

$$
\{a_1, b_1\} \times \cdots \times \{a_d, b_d\} \subseteq S.
$$

Las $2^d$ combinaciones posibles son números primos pertenecientes a una misma clase de inventarios regionales (y como $a_1, b_1$ proceden de coordenadas iniciales de elementos de $S$, ambos cumplen $N/10 \leq a_1 < b_1 < N$, garantizando longitud decimal exacta $3md$ en los $2^d$ vértices).

---

## 8. La construcción de los ejes

Defínase el menor vértice del hipercubo mediante

$$
P = \sum_{i=1}^{d} a_i N^{d-i}.
$$

Para cada dimensión, defínase el incremento positivo

$$
h_i = (b_i - a_i) N^{d-i}.
$$

Los vértices del hipercubo son exactamente los números

$$
P + \sum_{i=1}^{d} \varepsilon_i h_i, \qquad \varepsilon_i \in \{0,1\}.
$$

La activación del eje $i$ sustituye el valor $a_i$ por el valor $b_i$ en la región correspondiente. Ambos valores contienen los mismos bloques con idénticas multiplicidades. Existe, por consiguiente, una permutación de posiciones que transforma el primero en el segundo, y puede elegirse una misma permutación para todas las aristas paralelas a ese eje.

Cada transformación afecta exclusivamente su propia región. Ninguna produce acarreo hacia otra región y todas pueden ejecutarse en cualquier orden. La unicidad de la representación en base $N$ garantiza que las $2^d$ combinaciones producen enteros distintos.

Para la dimensión $d = 1$ basta aplicar el principio del palomar del apartado sexto, pues la cantidad de primos de una misma clase termina superando la unidad.

Finalmente, como la construcción resulta válida para todo $m$ suficientemente grande, cada dimensión admite infinitos hipercubos de diferentes longitudes decimales. Queda demostrado el teorema:

$$
\forall d \geq 1, \quad \exists \text{ infinitos hipercubos de } 2^d \text{ primos con idéntico inventario de letras.}
$$

---

## 9. Consecuencias

La conservación de los bloques completos impone una condición más restrictiva que la conservación de sus letras. En particular, todos los vértices de los hipercubos cuya existencia se demuestra conservan simultáneamente las siguientes propiedades:

- El inventario de bloques de tres cifras (`000`–`999`).
- El inventario de cifras decimales (`0`–`9`).
- La suma de las cifras decimales.
- El inventario de letras hebreas clásicas.
- El inventario de letras hebreas en notación *sofit*.
- La suma de los valores de los bloques sin ponderación posicional.

La demostración admite también bloques de cualquier longitud fija y cualquier alfabeto finito que asigne a cada bloque una representación determinada.

| Dimensión | Vértices primos | Cantidad de hipercubos |
|---:|---:|---|
| 4 | 16 | Infinita |
| 5 | 32 | Infinita |
| 6 | 64 | Infinita |
| 8 | 256 | Infinita |
| 10 | 1.024 | Infinita |
| 20 | 1.048.576 | Infinita |
| 30 | 1.073.741.824 | Infinita |
| 100 | $2^{100}$ | Infinita |
| $d$ | $2^d$ | Infinita |

---

## 10. Alcance del resultado

La demostración establece la existencia de estas estructuras sin recurrir a ninguna conjetura pendiente sobre la distribución de los números primos. Tampoco requiere suponer que las primalidades de los distintos vértices sean estadísticamente independientes.

Sin embargo, el argumento admite números de una extensión considerable y deja abierta la determinación del menor ejemplo para cada dimensión. El hipercubo que comienza en `823.251.199` conserva las mismas diez letras mediante movimientos individuales entre bloques (rompiéndose en cuatro inventarios distintos de cifras decimales). La demostración general emplea permutaciones de bloques completos y permite que la cantidad de letras aumente con la dimensión.

La existencia de hipercubos arbitrariamente grandes y la búsqueda de los hipercubos más pequeños constituyen dos problemas matemáticos diferentes. El programa [verificar_teorema.py](verificar_teorema.py) comprueba con aritmética racional exacta la constante explícita $C_d = 2$ de la iteración de Cauchy–Schwarz para el lema $d$-partito de Erdős, las cotas de inventarios y ejemplos explícitos de permutación de bloques en regiones disjuntas para dimensiones pequeñas.

---

## Referencias bibliográficas

1. Erdős, Paul. «On Extremal Problems of Graphs and Generalized Graphs». *Israel Journal of Mathematics*, volumen 2, número 3, 1964, páginas 183–190. Teorema 1 y su corolario sobre hipergrafos multipartitos completos. [Artículo original](https://renyi.hu/~p_erdos/1964-13.pdf).
2. National Institute of Standards and Technology. *Digital Library of Mathematical Functions*. Capítulo 27, sección 27.12, «Asymptotic Formulas: Primes». [Referencia matemática](https://dlmf.nist.gov/27.12).
3. Elsholtz, Christian. «Hilbert Cubes in the Set of Primes». *Elementare und Analytische Zahlentheorie*, Mathematisches Forschungsinstitut Oberwolfach, informe 12/2003, marzo de 2003, página 9. [Informe original](https://publications.mfo.de/bitstream/handle/mfo/2759/Report_03_12.pdf).
