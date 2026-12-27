# El primer primo que impide seguir con 3, 6, 9

La secuencia inicial propone llegar a $T(L)=3(L-1)$ cuartetos con $L$ letras finales. **Desde siete letras en adelante el 13 es siempre el primer filtro que vuelve imposible ese objetivo.** Es una afirmación para todo $L\ge7$, incluso fuera del intervalo del censo.

| Letras finales | Objetivo de la recta | Primer primo que deja menos cuartetos que el objetivo |
|---|---:|---:|
| 2, 3 y 4 | 3, 6 y 9 | Ninguno. Hay familias admisibles de esos tamaños. |
| 5 | 12 | 19 |
| 6 | 15 | 17 |
| 7 o más | $3(L-1)$ | 13 |

Los filtros se aplican en orden creciente. **Romper la recta y fijar el techo final son preguntas distintas.** Con siete letras buscamos 18 cuartetos. Hasta el 11 caben 21, al incluir el 13 quedan 17, al incluir el 17 quedan 15 y al incluir el 19 quedan 14. El 13 rompe la recta y el 19 fija el techo modular de 14.

[Censo completo hasta 15 letras](INFORME.md) · [Comportamiento para muchas letras](ASINTOTICA.md) · [Verificación de este argumento](verificar_patron.py)

## 1. Qué bases están disponibles para cada longitud

Fijamos $k\ge1$ copias de ת y sumamos exactamente $L$ letras, con repeticiones y con la posibilidad de usar más ת. Los valores son 1 a 9, 10 a 90 por decenas, 100, 200, 300 y 400. Un cuarteto de base $b=10j\ge0$ tiene las cuatro posiciones

$$400k+b+r,\qquad r\in\{1,3,7,9\}.$$

Cada final $r$ cuenta como una de las $L$ letras. Llamamos $B_L$ al conjunto de bases tales que los cuatro sufijos $b+r$ pueden escribirse con exactamente $L$ letras.

Para $L=1$ solo sirve $b=0$. Para $L\ge2$ definimos

$$h=\left\lceil\frac{L-1}{10}\right\rceil,\qquad A=40(L-2).$$

**Ley de las bases.** Los índices $j=b/10$ forman un intervalo de enteros y tres puntos aislados.

$$\{j:10j\in B_L\}=\{h,h+1,\ldots,A+10\}\ \cup\ \{A+20,A+30,A+40\}.$$

En particular,

$$|B_L|=40L-66-\left\lceil\frac{L-1}{10}\right\rceil\qquad(L\ge2).$$

Por ejemplo, con tres letras hay 50 decenas consecutivas de 10 a 500 y tres bases más, 600, 700 y 800. Al pasar de $L$ a $L+1$ con $L\ge2$, la cantidad crece en 40, salvo al llegar a 12, 22, 32, … letras, cuando crece en 39. El conteo precisa la descripción de la sección 2.2 del [estudio de cuatro letras](../cuatro-letras/INFORME.md).

### Prueba

Escribimos $n=400q+100c+10u+v$ con $0\le c\le3$ y $0\le u,v\le9$. Si $[P]$ vale uno cuando $P$ se cumple y cero en otro caso, el mínimo de letras para sumar $n$ es

$$\ell(n)=q+[c>0]+[u>0]+[v>0].$$

Esa escritura existe. Para ver que es mínima, en cualquier representación reunimos dos unidades en una sola si su suma es menor que 10. Si llegan a 10 o más, las sustituimos por una decena y el resto de unidades, omitiendo el resto si es cero. Repetimos primero con las unidades, luego con decenas en grupos de 100 y por último con centenas en grupos de 400. En cada etapa disminuye la cantidad de letras del orden tratado y nunca aumenta la longitud total. El resultado es la escritura indicada.

Todos los largos enteros entre $\ell(n)$ y $n$ se alcanzan. Cada letra de valor mayor que uno admite una división en dos letras. Para una unidad se separa un 1, para 10 se usa $1+9$, para las otras decenas se separa un 10, para 100 se usa $10+90$ y para las demás centenas se separa un 100. Repetir esta operación agrega una letra por vez hasta llegar a puras álef.

Como $b$ es múltiplo de 10, se tiene $\ell(b+r)=\ell(b)+1$ para los cuatro finales. El sufijo más pequeño es $b+1$. Por tanto, basta que $b+1$ se escriba con $L$ letras, lo que equivale a

$$\ell(b)\le L-1\le b.$$

Esto también demuestra que **siempre se pueden usar las mismas $L-1$ letras base** y cambiar solo la del final.

En $j=40q+10c+u$ la desigualdad de la derecha exige $j\ge h$. Para la de la izquierda, si $q\le L-3$ caben cualquier centena y decena. Si $q=L-2$ queda espacio para una sola letra más, de modo que $10c+u$ puede ser 0 a 10, 20 o 30. Si $q=L-1$ debe ser cero. Estos son exactamente el intervalo y los tres puntos de la fórmula.

## 2. De las bases al máximo modular

Sea $H_p(L)$ el máximo sobre los prefijos $k$ de la cantidad de bases que evitan múltiplos de todos los primos hasta $p$ en sus cuatro posiciones. El 2 y el 5 quedan excluidos por los finales. Para los otros primos, el teorema chino del resto permite combinar cualquier elección de clases de $k$. Como los filtros se acumulan, $H_p(L)$ solo puede mantenerse o bajar al aumentar $p$.

Para ensayar un objetivo de $t$ cuartetos basta aplicar los primos hasta $4t$. Una familia de $t$ bases tiene $4t$ posiciones y para cualquier primo mayor, distinto de 2 y 5, siempre queda alguna clase de $k$ que evita múltiplos de ese primo. Así el techo modular se puede calcular para cualquier $L$ mediante el criterio

$$H(L)=\max\{t\in\{1,\ldots,|B_L|\}:H_{4t}(L)\ge t\},$$

donde un subíndice compuesto significa cribar hasta ese número inclusive. El [verificador del censo](verificar_ley.py) usa esta caracterización. Tener una familia admisible deja abierta la existencia de un prefijo que produzca todos sus primos. Para los filtros hasta 19 usados en la prueba siguiente, un múltiplo descartado siempre es compuesto, pues las posiciones valen al menos 401.

El techo modular nunca baja al añadir una letra. Agregar una yod de valor 10 a cada base traslada todas las posiciones por igual y preserva la admisibilidad. El traslado puede cambiar la primalidad de los valores concretos.

## 3. Por qué el 11 aún permite la recta

Una base fija evita los múltiplos de 3 en una de las tres clases de $k$. Módulo 7 hay tres clases favorables y módulo 11 hay siete, pues los cuatro finales tienen restos distintos en cada uno de esos dos módulos. De las $3\cdot7\cdot11=231$ clases de $k$ quedan $1\cdot3\cdot7=21$.

Así, el promedio de bases que sobreviven hasta el 11 es $|B_L|/11$, sumando la contribución de cada base. El máximo es al menos ese promedio. Para $L\ge7$,

$$|B_L|-11\bigl(T(L)-1\bigr)=7L-22-h>0,$$

porque $h\le L$. Al ser entero, $H_{11}(L)$ es al menos $T(L)$. Ningún filtro anterior puede haber descartado el objetivo.

## 4. Por qué el 13 impide la recta desde siete letras

Al incluir 13 el período es $M=3\cdot7\cdot11\cdot13=3003$. Pintemos una marca en un índice entero $j$ si los cuatro valores $10j+1,10j+3,10j+7,10j+9$ son coprimos con $M$. Hay 189 marcas por vuelta. Cada prefijo desplaza los índices en $40k$, que recorre todos los restos porque 40 y 3003 son coprimos.

Sea $W(t)$ la mayor cantidad de marcas en $t$ índices consecutivos de la secuencia periódica. Se permite cruzar el final de una vuelta y recorrer varias. Dos propiedades serán suficientes.

1. $W$ es no decreciente porque se cuentan marcas sin pesos negativos.
2. $W(s+t)\le W(s)+W(t)$ porque cada tramo de longitud $s+t$ se puede partir en esos dos largos.

El intervalo principal tiene $A+11-h\le40(L-2)+10$ índices. Los tres puntos aislados aportan a lo sumo uno, pues tienen restos distintos módulo 3 y solo un resto de $j$ está permitido para cada $k$. Se sigue que

$$H_{13}(L)\le U(L)=W\bigl(40(L-2)+10\bigr)+1.$$

Para obtener $W(t)$ se examinan las 3.003 posiciones iniciales, numeradas desde cero. El [cálculo reproducible](verificar_patron.py) da $W(240)=18$, con un máximo que empieza en 548, y los seis casos siguientes.

| $L$ | Largo $t$ | Primer inicio que alcanza $W(t)$ | $W(t)$ | Cota $U(L)$ | Objetivo $3(L-1)$ |
|---:|---:|---:|---:|---:|---:|
| 7 | 210 | 545 | 16 | 17 | 18 |
| 8 | 250 | 538 | 18 | 19 | 21 |
| 9 | 290 | 549 | 21 | 22 | 24 |
| 10 | 330 | 80 | 23 | 24 | 27 |
| 11 | 370 | 73 | 26 | 27 | 30 |
| 12 | 410 | 9 | 28 | 29 | 33 |

Al agregar seis letras, el largo usado en la cota aumenta en 240. Por la segunda propiedad de $W$,

$$U(L+6)\le U(L)+18,\qquad T(L+6)=T(L)+18.$$

La desigualdad estricta $U(L)<T(L)$ se conserva cada seis letras. Las seis filas cubren todos los restos de $L$ módulo 6. Por inducción **$H_{13}(L)<T(L)$ para todo $L\ge7$**. Junto con el promedio hasta 11, esto identifica el primer filtro para cada una de esas longitudes.

## 5. Contraste con las longitudes pequeñas y el censo

Para cinco y seis letras se puede recorrer el período completo hasta 19, con $3\cdot7\cdot11\cdot13\cdot17\cdot19=969.969$ traslaciones. Esta vez se cuenta el intervalo y cada punto aislado en su posición exacta. Los resultados coinciden con el [recorrido del censo](recorrido.csv).

| $L$ | Objetivo | Hasta 11 | Hasta 13 | Hasta 17 | Hasta 19 | Techo modular final |
|---:|---:|---:|---:|---:|---:|---:|
| 5 | 12 | 15 | 12 | 12 | 11 | 11 |
| 6 | 15 | 18 | 15 | 14 | 13 | 13 |
| 7 | 18 | 21 | 17 | 15 | 14 | 14 |
| 11 | 30 | 37 | 27 | 24 | 23 | 22 |
| 15 | 42 | 52 | 37 | 32 | 29 | 27 |

Para dos, tres y cuatro letras, las [familias verificadas](familias.csv) alcanzan exactamente 3, 6 y 9 a nivel modular. Con una letra solo hay una base y el objetivo de la recta sería cero, así que se empieza la comparación en dos.

### Reproducción

Desde la raíz del proyecto, con Python 3.9 o posterior, sin dependencias externas.

```sh
python3 -B investigacion/ley-cuartetos/verificar_patron.py
```

El programa comprueba las bases mediante sumas de letras hasta $L=500$. Calcula las ventanas de la inducción y contrasta todas las etapas del censo disponibles hasta el 13 para $L=1,\ldots,15$, además de los filtros hasta el 19 para cinco y seis letras. Para dos a cuatro letras valida familias testigo contra todos los primos pertinentes. La afirmación para longitudes arbitrarias se deduce de la prueba, independientemente del límite de estos controles.
