# Cuántos cuartetos admite el patrón cuando crece la longitud

Llamamos $A(L)$ al máximo número de bases de una familia **admisible** según la [definición del censo](INFORME.md). Sea $P(L)$ el máximo número de cuartetos que son efectivamente primos para algún mismo prefijo de $k\ge1$ tav. La [ley de las bases](LEY.md) permite dar un orden de crecimiento al primero.

$$A(L)=\Theta\!\left(\frac{L}{(\log L)^4}\right), \qquad
P(L)=O\!\left(\frac{L}{(\log L)^4}\right).$$

La primera afirmación da una cota superior y otra inferior salvo factores constantes para $L$ suficientemente grande. La segunda solo da una cota superior. No son fórmulas para redondear y obtener la tabla de valores pequeños. La potencia cuatro proviene de los **cuatro restos distintos que se pierden por primo**, no de la cantidad de letras hebreas.

## Cota superior modular

Sea $F\subseteq B_L$ una familia admisible. Para cada primo $p\ge 7$ existe algún resto $c_p$ que no aparece entre los $b+r$ con $b\in F$, $r\in\{1,3,7,9\}$. Si faltara ese hueco, cualquier desplazamiento $400k$ dejaría algún cero. Por tanto $j=b/10$ evita las clases

$$j\equiv 10^{-1}(c_p-r)\pmod p,\qquad r\in\{1,3,7,9\}.$$

Son cuatro distintas, ya que 10 es invertible y ninguna diferencia entre finales es múltiplo de un primo mayor o igual que 7. Los índices $j+1$ están entre 1 y $x=40L+1$. Para ellos las clases se trasladan en una unidad y siguen siendo cuatro.

Aplicamos la [cota de criba de Tao y Teräväinen, lema 3.2, p. 12](https://arxiv.org/pdf/2109.06291#page=12) con cuatro clases evitadas para cada primo desde 7 y cero para los menores. Este lema es incondicional y permite elegir distintas clases para cada primo. Se obtiene

$$|F|\ll x\prod_{7\le p\le x}\left(1-\frac4p\right)\ll \frac{x}{(\log x)^4}.$$

El producto es sobre primos. Para la última comparación usamos el [tercer teorema de Mertens](https://terrytao.wordpress.com/2013/12/11/mertens-theorems/). El cociente entre $1-4/p$ y $(1-1/p)^4$ vale $1+O(1/p^2)$ y su producto desde 7 converge a una constante positiva.

## Cota inferior modular

Pongamos $N=|B_L|$. Para cada primo $p\le4N$ elegimos, independientemente y de manera uniforme, un resto de $k$ módulo $p$. Conservamos las bases que evitan todos los ceros en sus cuatro posiciones. Los primos 2 y 5 no descartan nada. El 3 conserva una de tres clases. Desde el 7 se pierden cuatro clases para cada primo. Por linealidad del promedio, el tamaño medio para $L\ge2$ es

$$\frac{N}{3}\prod_{7\le p\le4N}\left(1-\frac4p\right)
\asymp\frac{L}{(\log L)^4}.$$

Aquí usamos $N=40L-66-\lceil(L-1)/10\rceil$. Alguna elección conserva al menos el promedio. La familia obtenida es admisible porque los primos mayores que $4N$ tienen más restos que posiciones. Esto prueba la cota inferior sin suponer que todos esos números lleguen a ser primos a la vez.

## Primos efectivos y excepciones pequeñas

Para una familia de primos efectivos cada número vale al menos $400+L$. Repetimos la cota superior con cuatro clases evitadas para $7\le p\le L$ y cero para los demás primos. Ningún término puede ser igual a uno de los primos usados en la criba, y el producto sigue dando el mismo orden superior. Para concluir una cota inferior de igual orden haría falta un argumento adicional. Alcanzar cada familia admisible infinitas veces sería consecuencia de la conjetura de tuplas primas para las formas lineales $400k+b+r$. Acá no se supone esa conjetura.

Para todo $L$ hay una precaución al usar $A(L)$ como techo de casos reales. Si el primo que ya fija la cota es menor que $400+L$, la cota vale sin excepciones, como en las quince filas del censo. En general basta revisar aparte los $k\ge1$ con $400k+L\le4N$. Fuera de ese tramo todos los términos superan los primos que pueden bloquear una familia, así que el máximo modular es una cota válida.

## ¿Puede un único primo gobernar para siempre el techo final?

No. Al usar solo los primos hasta un límite fijo $z\ge7$, el promedio de bases permitidas es $N/3$ por el producto anterior truncado en $z$. Para $z$ fijo esto crece de forma lineal con $L$. El máximo tras esos filtros es al menos ese promedio, mientras que $A(L)/L$ tiende a cero. Por eso, para cada $z$ fijo, al crecer suficientemente $L$ algún primo mayor que $z$ tendrá que bajar el techo. Eso es compatible con que el 13 siempre sea el primero en romper el objetivo específico $3(L-1)$ desde siete letras.
