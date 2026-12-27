# Geometría de las 22 ocurrencias y sus límites predictivos

Sea $x$ un vector de 22 enteros no negativos, uno por letra. La suma de sus coordenadas es la longitud y el producto escalar con los valores de las letras es el entero n. Dos órdenes de las mismas letras dan el mismo vector. Los puntos de suma ponderada n pertenecen a una sección de un hiperplano de dimensión 21 en el espacio ambiente de 22 coordenadas.

Escribimos $n=400q+r$ y $r=100h+10t+u$ con $0\le r<400$. Definimos $w=[h>0]+[t>0]+[u>0]$. La [normalización por pares](../espacio-vertical-22/INFORME.md) prueba $L_{\min}=q+w$. En la forma canónica, $x=q e_{22}+v(r)$, donde $e_{22}$ cuenta una tav y $v(r)$ guarda hasta tres letras menores que 400.

## 1. Las capas de longitud acotada se trasladan

Fijemos un exceso entero $e\ge0$. Consideremos todas las escrituras de n con $q+w+j$ letras, donde $0\le j\le e$. Si una escritura contiene $q-d$ tav, entonces $d\ge0$ y las demás letras suman $400d+r$.

Sea m la cantidad de esas letras de valor menor que 100. Suman $100a+10t+u$ para cierto entero $a\ge0$. Al reunir unidades y decenas, conservando las centenas como fichas separadas de 100, se obtiene $m\ge a+[t>0]+[u>0]$. Quedan a lo sumo $d+[h>0]+j-a$ letras de 100, 200 y 300. Deben sumar $100(4d+h-a)$. Por tanto

$$4d+h-a\le 3(d+[h>0]+j-a),\qquad d+2a\le 3[h>0]-h+3j\le 2+3e.$$

Cuando $q\ge2+3e$, toda escritura de $n+400$ de esas capas tiene al menos una tav, pues su cociente es $q+1$. Quitársela devuelve una escritura de n con el mismo exceso. Añadir una tav es la inversa. Así, **toda la configuración se traslada exactamente una unidad**, conservando las distancias entre puntos.

El umbral uniforme es óptimo. Para $q=2+3e$ y $r=111$ hay una escritura con $3+4e$ shin de valor 300, una yod y una álef. Suma $911+1200e$ y tiene $5+4e$ letras. Está en la capa e sin contener ninguna tav, de modo que no proviene del cociente anterior. Para e = 0, el número de formas mínimas sin orden pasa de 9 en 111 a 14 en 511 y 19 en 911.

### Consecuencia para la predicción

Sea p un primo suficientemente grande. Para cualquier período fijo positivo M, el compuesto $p(1+400M)$ tiene el mismo resto r y el cociente cambia en $pM$. Conserva la forma relativa de todas las capas de exceso acotado y el cociente módulo M. En una vecindad de radio numérico fijo ocurre lo mismo si p es lo bastante grande para que todos los vecinos superen el umbral. Esto descarta una caracterización exacta basada solo en esos datos. No descarta señales estadísticas ni incluye la primalidad de los vecinos como información de entrada.

## 2. Caminos ordenados y aritmética ordinaria

Contamos como camino una secuencia de adiciones desde cero. En un camino mínimo, la cantidad de letras distintas de tav, contadas con repetición, es $m=w+d\le5$. Al quitar las tav queda una secuencia de m letras cuya suma es $r+400(m-w)$. Sea $c_m(r)$ la cantidad de estas secuencias. Para cada una, las m ubicaciones en la palabra completa se eligen libremente. El número total de caminos mínimos es

$$P_r(q)=\sum_{m=0}^{5}c_m(r)\binom{q+w}{m}.$$

El grado es a lo sumo cinco y la tabla solo necesita 400 filas. Para calcularla, reemplazamos cada letra no tav de valor v por su déficit $400-v$. Las colas de longitud mínima tienen déficit total $400w-r$. Para el exceso j, el déficit aumenta en $400j$. [geometria.py](geometria.py) compara la cuenta por déficit con sumas directas, y [comprobar.py](comprobar.py) enumera las colas mínimas independientemente.

En el ejemplo r = 111, los coeficientes para m = 3, 4 y 5 son 54, 120 y 100. Las 19 escrituras sin orden se estabilizan desde 911, pero la cantidad de caminos con orden sigue creciendo con q.

La longitud satisface $400L_{\min}-n=400w-r$. Puesto que n es coprimo con 400 después de la criba, $\gcd(n,L_{\min})=\gcd(n,400w-r)$. Para los caminos, definamos una constante por resto

$$C_r=\left|120\cdot400^5 P_r(-r/400)\right|.$$

Esta expresión es entera porque $m!$ divide a 120. Al multiplicar el polinomio por $120\cdot400^5$, se puede evaluar en $400q$ con coeficientes enteros. Sustituir $400q$ por $-r$ conserva el resto módulo n. El signo no afecta al MCD. Si n ha sobrevivido a 2, 3 y 5, el factor de escala es coprimo con n. Se obtiene exactamente

$$\gcd(n,P_r(q))=\gcd(n,C_r).$$

El filtro rechaza únicamente si el MCD es mayor que 1 y menor que n. El número de caminos no tiene que calcularse en cada consulta. Está disponible su [tabla equivalente](datos/geometria.csv). En las pruebas se calcularon ambos lados para comprobar la igualdad antes de decidir.

### Qué conserva el control del modelo aprendido

La forma y las multiplicidades de las tres capas usadas se leen de r. Las letras presentes en las primeras 21 posiciones equivalen a las cifras no nulas del resto con su escala. La distancia Manhattan entre dos vectores canónicos se obtiene sumando la diferencia absoluta entre los cocientes y los costes de los tres pares de cifras. El coste es 0 para cifras iguales, 1 si solo una es cero y 2 para dos cifras no nulas distintas. La diferencia de longitudes es la diferencia de los cocientes más la de los pesos. Dos vecinos del bloque califican cuando tienen el mismo peso y el coste es 2.

El programa contrasta estas variables y los controles de divisibilidad por candidato. El puntaje se calcula una vez con entradas comprobadas como idénticas. No se presenta esta igualdad como un segundo entrenamiento. Para comparar rendimiento se entrenaron los puntajes especificados en el [protocolo](PLAN.md), uno con dos frecuencias y el ampliado con diez. Estos controles no excluyen otros algoritmos ni resuelven la cuestión de cuánto cuesta cada representación.

## 3. Construcción de pisos sin primos o con un único primo elegido

En un piso $L\ge3$, para cada resto r se tiene exactamente un número $n_r=400L-D_r$, donde $D_r=400w(r)-r$. Hay 160 restos coprimos con 400 y para ellos $391\le D_r\le1089$. Las otras 240 posiciones son divisibles por 2 o por 5. Las construcciones siguientes usan pisos suficientemente grandes para que todos los divisores indicados sean propios.

**Pisos vacíos.** Tomemos L múltiplo de todos los déficits de los 160 restos candidatos. Cada $n_r$ candidato es múltiplo de su propio déficit. Para forzar T pisos vacíos consecutivos, elegimos L múltiplo de todos los $D_r+400i$ para $0\le i<T$. En el piso $L-i$ el valor es $400L-(D_r+400i)$. Así se fuerzan rachas arbitrariamente largas sin primos.

**Aislamiento por un solo mínimo común múltiplo.** Si se reserva el resto s y M es el mínimo común múltiplo de los demás déficits candidatos, todo piso $hM$ deja como única posibilidad $400hM-D_s$. Cuando $\gcd(400M,D_s)=1$, el [teorema de Dirichlet](https://mathworld.wolfram.com/DirichletsTheorem.html) asegura que la progresión contiene infinitos primos. La condición se cumple para 59 de los 160 restos. En particular, para guímel el déficit 397 es primo y no divide ninguno de los otros déficits. El primer éxito de esa progresión aparece en h = 6. [Verificación con FLINT y divisores](aislar.py).

**Elección de cualquiera de las 160 posiciones.** Para cada candidato r distinto del objetivo s, elegimos un primo distinto $p_r>1200$. Por el [teorema chino del resto](https://mathworld.wolfram.com/ChineseRemainderTheorem.html) hay una clase $L=L_0+tP$ simultáneamente válida para $400L\equiv D_r\pmod{p_r}$, donde P es el producto de esos 159 primos. El candidato s vale

$$400L_0-D_s+400Pt.$$

Su término inicial es coprimo con 400. También es coprimo con cada $p_r$, porque vale $D_r-D_s$ módulo $p_r$ y los déficits son distintos y difieren en menos de 1200. Dirichlet garantiza infinitos valores primos en la progresión del objetivo. En esos pisos suficientemente altos todas las demás posiciones son compuestas.

**Alcance.** Se puede fijar el único lugar donde un primo podría aparecer y demostrar la existencia de infinitos éxitos. No se sabe por este argumento qué multiplicador será el próximo éxito. La construcción aplica resultados clásicos de congruencias y progresiones aritméticas.
