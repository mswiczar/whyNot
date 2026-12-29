# Perpendicularidades y simetrías de los primos en todas las capas

**Para un primo, todo triángulo formado por el origen y dos escrituras perpendiculares de igual longitud tiene exactamente tres puntos enteros, incluidos los bordes. Para cada compuesto hay al menos uno con puntos adicionales.** El ángulo y las distancias por sí solos pueden coincidir.

[Censo de 2 a 47.999](todas-las-capas.csv) · [Programa de verificación](todas_las_capas.py) · [Estudio de las escrituras mínimas](ANGULOS.md)

La [continuación sobre los puntos interiores](INTERIORES.md) estudia qué cambia al excluir los bordes.

## Dos triángulos idénticos a la vista

Una coordenada cuenta cuántas veces usamos una letra. Los valores disponibles son 1 a 9, de 10 en 10 hasta 90, y 100, 200, 300 y 400. Cada eje tiene la misma escala. Dos escrituras del mismo valor y con la misma cantidad de letras forman 90° desde el origen si no comparten ninguna letra. Esto se deduce del [producto interno](https://interactivetextbooks.tudelft.nl/linear-algebra/Chapter1/Inner_Product.html), ya que todas las coordenadas son no negativas.

El 4.003 y el 4.002 tienen un mínimo de 11 letras. Ambos admiten ángulos rectos exactamente desde 15 hasta 2.001 letras. Tomemos 21 letras, capa +10, y llamemos $X$ e $Y$ a estas dos escrituras de cada número.

| Número | Escritura X | Escritura Y |
|---|---|---|
| **4.003**, primo | 9×400 + 6×60 + 4×8 + 7 + 4 | 9×300 + 6×200 + 4×1 + 90 + 9 |
| **4.002**, compuesto | 9×400 + 6×60 + 3×8 + 3×6 | 9×300 + 6×200 + 3×30 + 3×4 |

En el primo, cada cateto tiene longitud al cuadrado $9^2+6^2+4^2+1^2+1^2=135$. En el compuesto da $9^2+6^2+3^2+3^2=135$. Las dos hipotenusas miden $\sqrt{270}$. En cada caso los catetos pueden intercambiarse permutando coordenadas.

En el triángulo de 4.002, cada escritura consta de tres copias de un bloque de 1.334. Además de los tres vértices hay seis puntos en los lados y uno estrictamente interior, $(X+Y)/3$. El de 4.003 solo contiene los vértices. Un punto entero significa que las 22 cantidades son enteras. Los puntos adicionales pueden tener otra suma o longitud. Por ejemplo, el del interior vale 2.668 y usa 14 letras.

## Demostración para cualquier entero mayor que uno

Sea $g$ el máximo común divisor de las cantidades de $X$ y $h$ el de $Y$. El primer punto entero del rayo de $X$ es $X/g$, según la [visibilidad desde el origen](https://arxiv.org/abs/1608.02703). En el triángulo de vértices $0,X,Y$ los puntos son $aX+bY$, con $a,b\ge0$ y $a+b\le1$.

Como los soportes de $X$ e $Y$ son disjuntos, la condición de ser entero se verifica por separado en cada lado. Equivale a que $ag$ y $bh$ sean enteros. En particular, el triángulo solo tiene los tres vértices enteros si y solo si $g=h=1$.

**Primos.** Si la suma es un primo $p$, cualquier divisor común de las cantidades divide a $p$. Para que sea mayor que uno, tendría que haber $p$ copias de una escritura de valor 1, es decir, puras álef. A esa longitud no hay una segunda escritura. Por eso ambos lados de todo par perpendicular son primitivos. Los primos 2 y 3 no admiten ningún par.

**Compuestos.** Cada entero $m\ge4$ admite un par perpendicular en $L=\lfloor m/2\rfloor$. Si $n=k\,m$ con $k\ge2$, repetir $k$ veces cada lado de ese par conserva los 90° y deja puntos enteros intermedios. Las únicas excepciones a esta construcción de dos lados repetidos son 4, 6 y 9. En ellas alcanza con un lado repetido.

| Valor | Un lado | El otro |
|---:|---|---|
| 4 | 2 + 2 | 1 + 3 |
| 6 | 2 + 2 + 2 | 1 + 1 + 4 |
| 9 | 3 + 3 + 3 | 1 + 2 + 6 |

Para justificar la construcción en la última longitud, si $m=2t$ usá $t$ copias de 2 de un lado. En el otro lado, cada pareja de doses se cambia por 1 y 3. Si $t$ es impar empezá sustituyendo tres doses por 1, 1 y 4. Si $m=2t+1$ con $t\ge2$, usá $t-1$ doses y un 3. En el otro lado empezá con $t$ unos y agregá $t+1$ repartido en incrementos 3, 4 o 5 sobre fichas distintas. Todo entero desde 3 se escribe con esos incrementos. Para sumar $t+1$ se usan a lo sumo $\lfloor(t+1)/3\rfloor\le t$ de ellos. Quedan solo letras de valores 1, 4, 5 o 6.

La distinción es global. **Un solo triángulo sin puntos adicionales no certifica que el número sea primo.** El 4.002 también puede tener triángulos sin puntos adicionales. La prueba expresa geométricamente la divisibilidad. No demuestra una ventaja para reconocer primos y ya funciona con las seis primeras letras.

## Todas las longitudes del censo

Se consideraron las longitudes desde el mínimo hasta $n$ letras inclusive. Todas existen, ya que en este alfabeto se puede desdoblar cualquier ficha mayor que 1 en dos que sumen lo mismo. Para cada longitud se determinó la **existencia** de al menos un par perpendicular y, por separado, de al menos un par que sea una copia entera ampliada de otro par perpendicular. No se enumeraron todos los triángulos ni todas las simetrías posibles.

| Conjunto | Números | Capas examinadas | Capas con 90° | Capas con un par ampliado |
|---|---:|---:|---:|---:|
| Primos | 4.946 | 111.560.331 | 55.542.005 | 0 |
| Compuestos | 43.052 | 1.037.485.267 | 516.546.457 | 224.176.108 |

En **3.698 de los 4.944 primos desde 5** la lista completa de longitudes con 90° coincide con la del número anterior, que es compuesto. Aquí se comparan cantidades de letras, sin restar el mínimo de cada número. La coincidencia se refiere a la presencia del ángulo y no exige igual cantidad de pares.

| Número | Longitudes con 90° | Cantidad | Longitudes con una copia ampliada |
|---:|---|---:|---:|
| 97 | 3 a 48 | 46 | 0 |
| 403 | 3 a 201 | 199 | 17 |
| 607 | 4 a 303 | 300 | 0 |
| 803 | 4 a 401 | 398 | 38 |
| 911 | 5 a 455 | 451 | 0 |
| 1.200 | 4 y luego 6 a 600 | 596 | 437 |
| 4.002 | 15 a 2.001 | 1.987 | 1.371 |
| 4.003 | 15 a 2.001 | 1.987 | 0 |
| 4.803 | 17 a 2.401 | 2.385 | 793 |

El mismo dibujo también puede reflejarse intercambiando letras. Para todo $n\ge5$ existe un par perpendicular cuyas dos escrituras tienen las mismas multiplicidades. Para $n=5s+7t$ usamos $s$ copias de $1+4$ y $t$ de $1+6$ de un lado, con $s$ de $2+3$ y $t$ de $2+5$ del otro. Ambos lados tienen cantidades $s+t,s,t$, omitiendo ceros. Los valores de 24 a 28 tienen esta forma, y sumar 5 cubre todos los siguientes. Los casos de 5 a 23 se verifican por enumeración. La reflexión intercambia el par, sin exigir que preserve el resto de la capa.

## La interrupción de 1.200

Antes de la primera perpendicularidad puede haber varias capas sin ella. Una vez que aparece, **se mantiene hasta la mitad entera del número, salvo en 1.200**. En 1.200 se cuentan 1, 0 y 41 pares perpendiculares en longitudes 4, 5 y 6. Con 4 letras se enfrentan cuatro veces 300 y dos veces 400 más dos veces 200. Con 5 letras, las únicas dos escrituras sin tav son $3×300+200+100$ y $2×300+3×200$. Ninguna tiene una compañera disjunta entre las once escrituras. Con 6 vuelve a aparecer, por ejemplo $6×200$ frente a $2×400+300+90+9+1$.

### Certificado finito para longitudes de 1 a 200

Al menos un lado evita el 1 y al menos uno evita el 400. Por lo tanto $2L\le n\le300L$. Para cada longitud se calculan todas las sumas de $L$ fichas que evitan 400. Para certificar pares se divide el alfabeto en dos conjuntos disjuntos y se intersectan sus sumas alcanzables. Cada corte solo prueba casos positivos. **En cada caso no resuelto** se enumeran todas las escrituras sin tav y se verifica si su complemento de letras permite la misma suma con el mismo largo. Esta última comprobación es exhaustiva. La recurrencia de sumas comienza en 0 y agrega cada letra permitida en cada paso.

Entre las filas $L$ y $L+1$, para $1\le L<200$, se buscaron sumas que dejaran de tener un par aun cumpliendo $n\ge2(L+1)$. Se incluye todo el rango posible, también por encima de 47.999. El único salto de esa clase es de 4 a 5 para 1.200.

### Por qué no aparecen nuevas interrupciones después de 200

**Zona baja.** Con $A=\{2,3,7,10,20,40,80,200,300\}$ y su complemento $B$, a longitud 200 se verifican todas las sumas de $2L$ a $240L$ en $A$ y de $L+6$ a $240L$ en $B$. Esos intervalos se prolongan por inducción. En $A$ se agrega 2 o 300 y en $B$ se agrega 1 o 400. Los intervalos trasladados se solapan y cubren los exigidos en la longitud siguiente. Esto basta para todas las capas de longitud alta del censo, pues $240×200=48.000$.

**Zona alta, fuera del censo.** Para $L\ge200$ y $240L<n\le300L$, sea $D=300L-n$, con resto $r$ al dividir por 100. El lado sin tav debe formar $D$ con déficits $300-v$ de letras $v\le300$. Los mínimos por resto son

- 0 para $r=0$.
- $200+r$ si $r$ es múltiplo positivo de 10 o está entre 91 y 99.
- $500+r$ en los demás casos.

En el último caso hace falta un déficit de 291 a 299 y otro de por lo menos 210 para cambiar el resto. Si $r=10t+u$ se alcanza la cota con $210+10t$ y $290+u$. Los otros dos casos se leen directamente de las letras permitidas. Se completa sumando déficits de 100 y rellenando con ceros. Como $D<60L$, hay espacio. Este lado usa 300, 200, a lo sumo una decena y a lo sumo una unidad, y evita 100 y 400.

Para construir el otro lado elegí $S=100+(n\bmod100)$. Aun evitando la unidad ocupada, cada suma de 4 a 16 se consigue con dos unidades, pues hay dos parejas disjuntas para cada una. Por eso $S$ se consigue con cualquiera de 26, 28 o 30 unidades. Elegí la cantidad $k$ que cumple $(n-S)/100\equiv L-k\pmod3$. Completá con $L-k$ letras de 100 o 400. Se cumple $100(L-k)\le n-S\le400(L-k)$ por las cotas de esta zona. Los dos lados son disjuntos.

Así, el criterio de los déficits es suficiente además de necesario. Si la fila siguiente sigue en la zona alta, el déficit aumenta 300 y mantiene su resto. Si pasa a la zona baja, rige la primera construcción mientras $2(L+1)\le n$. Queda justificada la continuidad en ambas zonas.

## Cómo reproducirlo

Desde esta carpeta ejecutá `python3 -B todas_las_capas.py` con Python 3.9 o posterior. El programa compara el resultado con el CSV. Con `--generar` regenera solo ese archivo. Para cada número se guardan el mínimo, la primera longitud perpendicular y su exceso respecto del mínimo, la última longitud, los intervalos inclusivos y los recuentos. Se deja vacío un extremo inexistente.

Las longitudes con ampliaciones se cuentan por unión. Si una figura de valor $m$ y longitud $L$ se repite $k$ veces, queda en valor $km$ y longitud $kL$. Se consideran las copias enteras con $k\ge2$ y se cuenta cada longitud una sola vez. Las escrituras con un solo lado repetido quedan fuera de esa columna. El verificador también compara la existencia de pares contra la enumeración directa de todas las escrituras de 2 a 35, revisa la excepción de 1.200, las longitudes 14 y 15 de 4.003 y los dos triángulos de 21 letras.
