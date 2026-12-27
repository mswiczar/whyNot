# Infinitos compuestos pasan la prueba de los tres grupos de pisos

**Resultado para las 22 letras de whyNot.** Hay infinitos enteros compuestos n con los tres restos exactamente iguales a **(0, 1, 0)** y con $n\equiv1\pmod{1200}$. Es la configuración exigida para un primo de resto 1 módulo 3, por ejemplo el 1.201. Por lo tanto, el filtro de tres grupos no puede demostrar primalidad en general.

Esta es una demostración de existencia. No se ha identificado el menor contraejemplo de la construcción de 22 letras ni se afirma que las otras dos configuraciones aparezcan en compuestos. La prueba utiliza un teorema publicado de Banks, Güloğlu y Yeager. La aplicación al alfabeto de whyNot se desarrolla aquí, sin reivindicar prioridad bibliográfica.

## 1. Qué prueba se está examinando

Sea $A=\{1,2,\ldots,9,10,20,\ldots,90,100,200,300,400\}$, con los 22 valores usuales y sin pesos de posición. Sea $W(n,L)$ la cantidad de palabras ordenadas de longitud L con suma n. Si se parte de vectores de ocurrencias, cada vector aporta todas sus ordenaciones distintas. Se admite repetición.

Para $j=0,1,2$, definimos los enteros

$$R_j(n)=\sum_{\substack{1\le L\le n\\L\equiv j\pmod3}}\frac{n}{L}W(n,L).$$

El test acepta cuando, **módulo n**, el grupo al que pertenece n da 1 y los otros dos dan 0. La comparación es de los residuos y no de los tres totales sin reducir.

Si n es primo y L es menor que n, cada órbita de giros de una palabra tiene tamaño L. Un período más corto implicaría una cantidad de copias mayor que uno que divide a n y a L. Por eso cada piso anterior al último aporta un múltiplo de n. El piso de puras álef aporta 1.

En el caso de 7 los totales son (42, 43, 42) y quedan (0, 1, 0). Para 45, los restos son (19, 36, 36). Este compuesto sí queda descartado al conservar los grupos separados, aunque al juntarlos quedaba 1. El problema es si todos los compuestos se descartan.

## 2. Una identidad para recuperar las tres coordenadas

Definimos

$$F(z)=\sum_{a\in A}z^a,\quad B(X)=X^{400}F(1/X)=\sum_{a\in A}X^{400-a}.$$

La marca Y distingue las longitudes. Sea

$$S_n(Y)=\sum_{L=1}^n\frac{n}{L}W(n,L)Y^L
=[z^n]\frac{YzF'(z)}{1-YF(z)}.$$

La identidad se obtiene de $W(n,L)=[z^n]F(z)^L$ y de derivar formalmente $F(z)^L$ antes de reducir módulo ningún primo. En particular $(n/L)W(n,L)=[z^n]zF'(z)F(z)^{L-1}$ es entero. Nunca hay que dividir módulo p por un L que pueda ser múltiplo de p.

Si $u^3=1$, las potencias de u se repiten cada tres pasos. Entonces

$$S_n(u)=R_0(n)+R_1(n)u+R_2(n)u^2.$$

Esta es la evaluación de un polinomio de grado a lo sumo dos. Conocerla en tres puntos distintos de un cuerpo determina los tres coeficientes.

## 3. El resultado externo utilizado

El [corolario 1.2 de Banks, Güloğlu y Yeager, *Carmichael Meets Chebotarev* (2013), p. 695](https://doi.org/10.4153/CMB-2012-034-x) garantiza que para cualquier cuerpo de números fijo K existen infinitos números de Carmichael cuyos factores primos se descomponen completamente en K.

La consecuencia que usaremos es la siguiente. Para cualquier polinomio mónico fijo H de coeficientes enteros existen infinitos compuestos n tales que, para todo primo p que divide a n, se cumplen las dos condiciones siguientes.

1. Todo elemento x del cuerpo de restos $\mathbb F_p$ satisface $x^n=x$.
2. H se descompone en factores lineales sobre $\mathbb F_p$, contando multiplicidades.

En efecto, tomamos K como el cuerpo de descomposición de H sobre los racionales. Es una extensión finita fija. Las raíces de H son enteros algebraicos por ser H mónico. Al reducir la factorización por un ideal primo sobre p, la descomposición completa garantiza que el cuerpo residual es el propio $\mathbb F_p$. La primera condición se obtiene reduciendo $a^n\equiv a\pmod n$ para todo entero a, la propiedad de Carmichael.

Estos n no tienen factores primos repetidos. Si $p^2$ dividiera a n, tomar $a=p$ exigiría $p^n\equiv p\pmod{p^2}$, imposible para $n\ge2$.

## 4. Aplicación exacta al filtro de whyNot

Fijamos, independientemente de n, el polinomio mónico entero

$$H(X)=(X^{1200}-1)(X^{1200}-B(X)^3).$$

Tanto el alfabeto como H quedan fijados antes de aplicar el corolario. Es importante que B tenga grado 399, pues la letra mínima es 1. Sea n uno de los infinitos compuestos proporcionados por el corolario y sea p cualquier primo divisor suyo.

**Paso A. La reducción conserva tres raíces cúbicas distintas.** Los primos 2 y 5 no sirven porque $X^3-1$ divide a $X^{1200}-1$ y no se descompone completamente en esos dos cuerpos. El primo 3 tampoco sirve, pues $X^2+1$ divide a $X^{1200}-1$ y no tiene raíz módulo 3. Por consiguiente p no divide a 1.200. El polinomio $X^{1200}-1$ tiene 1.200 raíces distintas módulo p. Forman un subgrupo del grupo multiplicativo de orden p−1, por lo que $1200\mid p-1$. Como esto vale para cada primo divisor de n, se tiene $n\equiv1\pmod{1200}$. En particular, hay tres valores distintos de u en $\mathbb F_p$ con $u^3=1$.

**Paso B. Las potencias se comportan como en un primo.** Para cada uno de esos tres u, el polinomio $P_u(X)=X^{400}-uB(X)$ divide a $X^{1200}-B(X)^3$. Por tanto tiene 400 raíces $\alpha_i$ en $\mathbb F_p$ contando multiplicidades. No se necesita que sean distintas. Al invertir la variable,

$$Q_u(z)=1-uF(z)=\prod_{i=1}^{400}(1-\alpha_i z).$$

La derivada del producto, con término constante 1 en el denominador, da la identidad de series formales

$$\frac{uzF'(z)}{1-uF(z)}=-\frac{zQ'_u(z)}{Q_u(z)}
=\sum_{i=1}^{400}\frac{\alpha_i z}{1-\alpha_i z}.$$

Extraemos el coeficiente de grado n y usamos la primera condición del paso 3. Puesto que los $\alpha_i$ pertenecen al cuerpo de restos,

$$S_n(u)=\sum_i\alpha_i^n=\sum_i\alpha_i=u\quad\text{en }\mathbb F_p.$$

La última igualdad se obtiene del coeficiente de grado 399 de $P_u$, que es $-u$ porque hay exactamente una letra de valor 1.

**Paso C. Las tres sumas pasan a la vez.** El polinomio

$$R_0(n)+(R_1(n)-1)Y+R_2(n)Y^2$$

tiene grado a lo sumo dos y se anula en los tres valores distintos de u. Es el polinomio cero módulo p. Luego los tres restos son (0, 1, 0) módulo p. Esto vale para cada primo divisor de n. Como n es producto de primos distintos, vale también módulo n. El propio n deja resto 1 módulo 3. Así el resultado es exactamente el esperado para un primo de su clase. Queda demostrada la existencia de infinitos contraejemplos.

## 5. Alcance y límites

- **El criterio completo sigue siendo exacto.** Para cualquier compuesto n, si p es un primo divisor y L = n−p, la única repetición no trivial posible tiene p copias. El bloque repetido contiene una bet y el resto álef porque su suma supera su longitud en uno. Sus L/p posiciones posibles para la bet generan una única órbita corta. Las demás órbitas son completas. En ese piso queda resto L/p al dividir W por L. Al juntar pisos se pueden cancelar esas señales.
- **El filtro por última cifra no resuelve el problema.** Los compuestos de la demostración terminan en 1 y son coprimos con 400. Cumplen incluso $n\equiv1\pmod{400}$. Son válidos dentro de la representación aditiva del proyecto.
- **Tampoco basta elegir otra cantidad fija de grupos.** Para agrupar por longitud módulo m, se usa el factor $X^{400m}-B(X)^m$ junto con $X^m-1$. Para excluir características que dividen a m, se agregan al producto los factores $X^{\ell}-X+1$ para cada primo $\ell$ que divide a m. No tienen raíz módulo ese primo. Quedan m raíces distintas y se interpola en grado menor que m. Para varias agrupaciones fijas se toma el producto finito de sus polinomios. El argumento no cubre un número de clases que crezca con n.
- **Tamaño desconocido.** La prueba de existencia no identifica un entero concreto para estas 22 letras. No determina cuán frecuentes son las excepciones.

## 6. Control de la implementación

[comprobar.py](comprobar.py) reproduce los recuentos por piso y la función generadora para todos los enteros de 2 a 2.500. Verifica sus identidades de evaluación en cinco cuerpos pequeños, sin presuponer allí la descomposición de H. [Resultados](control.txt) y [ejemplos](ejemplos.csv). Para reproducirlo se usa `python3 -B comprobar.py` desde una copia descomprimida con Python 3.9 o posterior.

El [censo anterior](censo_anterior.csv) hasta 1.500.000 no encontró falsos positivos de las tres clases. Sus [diez excepciones](excepciones_anteriores.csv) son fallos de la suma única que se descartaron al dividir en tres grupos. Las comprobaciones finitas respaldan las identidades usadas. La demostración de infinitud proviene de los pasos 2 a 4.

### Bibliografía

- W. D. Banks, A. M. Güloğlu y A. M. Yeager, [*Carmichael Meets Chebotarev*](https://doi.org/10.4153/CMB-2012-034-x), Canadian Mathematical Bulletin 56 (4), 2013, pp. 695-708, corolario 1.2.
- J. Grantham, [*There are infinitely many Perrin pseudoprimes*](https://arxiv.org/abs/1903.06825). Antecedente del uso de cuerpos de descomposición y sumas de potencias.
- D. V. Kruchinin y Y. V. Shablya, [*New properties for a composition of some generating functions for primes*](https://arxiv.org/abs/1109.1683). Contexto de las sumas ponderadas por longitud.
