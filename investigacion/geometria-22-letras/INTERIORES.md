# Puntos enteros interiores y primalidad

**Para todo impar mayor que 9, ser primo equivale a que ninguno de sus triángulos rectángulos de escrituras contenga puntos enteros estrictamente interiores.** La condición exige considerar todas las parejas perpendiculares de todas las longitudes. Encontrar un solo triángulo vacío no decide el caso.

El conjunto completo de escrituras da otra respuesta. El 4.003, primo, y el 4.009, compuesto, tienen muchos puntos interiores y en ambos todos esos puntos son visibles desde el origen. La distinción se pierde al mirar solamente las escrituras que usan las 22 letras.

[Programa de verificación](interiores.py) · [Datos de 2 a 47.999, CSV comprimido](puntos-enteros.csv.gz) · [Distribución por cantidad de letras distintas](soportes.csv) · [Triángulos de 2 a 24](triangulos-pequenos.csv)

## Dos interiores distintos

El alfabeto de whyNot tiene valores 1 a 9, 10 a 90 de diez en diez y 100 a 400 de cien en cien. Una escritura es un punto $x$ de 22 cantidades enteras no negativas, sin distinguir el orden. Cada copia de una letra de valor $v$ aporta $v$ a la suma $n$ y una unidad a la longitud $L$.

- **Figura completa.** Al permitir cantidades reales, la condición $\sum_v v x_v=n$ corta un símplex de dimensión 21 en el espacio de 22 coordenadas. Su interior relativo exige que las 22 cantidades sean positivas. Si falta alguna letra, el punto está en una cara de la frontera.
- **Triángulo.** Elegimos dos escrituras $X,Y$ del mismo $n$ y del mismo largo, sin ninguna letra en común. Son perpendiculares. El interior relativo de su triángulo con el origen consta de los puntos $aX+bY$ con $a,b>0$ y $a+b<1$. Estos puntos suman $(a+b)n$, un valor menor que $n$. Los tres lados quedan excluidos.

## Cuántos puntos hay en la figura completa

Sea $P(n)$ la cantidad de escrituras sin orden y con repetición. Son [particiones con un conjunto permitido de partes](https://dlmf.nist.gov/26.10). Tomamos $P(0)=1$ y $P(n)=0$ si $n<0$. Una copia de cada una de las 22 letras suma 1.495. Al quitar esas copias de una escritura interior queda una escritura cualquiera de $n-1495$ y la operación se puede invertir.

Por eso hay **exactamente $P(n-1495)$ puntos interiores** y $P(n)-P(n-1495)$ puntos en la frontera. Más generalmente, los puntos con al menos $j$ copias de cada letra son $P(n-1495j)$. Dos recuentos consecutivos dan por diferencia cuántos puntos tienen exactamente $j$ como menor coordenada.

| Número | Clase | Porcentaje que usa las 22 letras | Letras distintas más frecuentes | Interiores no visibles |
|---:|---|---:|---:|---:|
| 4.002 | Compuesto | 0,02651 % | 18 | 102.254.448.136.433 |
| 4.003 | Primo | 0,02657 % | 18 | 0 |
| 4.009 | Compuesto | 0,02694 % | 18 | 0 |

Cada escritura tiene el mismo peso en estos porcentajes. En el 4.003, el 27,31 % usa 18 letras distintas. La proporción interior cambia mucho con el tamaño. En 10.000 alcanza el 4,23 % y en 47.999 el 51,98 %.

Un punto es [visible desde el origen](https://arxiv.org/abs/1608.02703) cuando no hay otro punto entero en el segmento abierto que lo une a cero. Un punto interior no visible tiene que ser varias copias de otro punto que también usa las 22 letras. El 4.009 es $19×211$. Ninguno de sus divisores propios positivos llega a 1.495. Por eso su interior solo tiene puntos visibles. De los 41.797 compuestos del intervalo con interior no vacío, **6.223** comparten esa propiedad con los primos.

## Puntos estrictamente interiores a un triángulo

Sean $g$ y $h$ los máximos comunes divisores de las cantidades de $X$ y de $Y$, respectivamente. Las letras de un lado no aparecen en el otro, así que cada punto entero del plano del triángulo se expresa de manera única como $iX/g+jY/h$ para dos enteros $i,j$. En esa cuadrícula, los vértices son $(0,0),(g,0),(0,h)$.

Un punto estrictamente interior requiere $i,j\ge1$ y $i/g+j/h<1$. Basta comprobar si $(1,1)$ cumple la desigualdad. Para contar todos los puntos, el [teorema de Pick](https://www.math.ucdavis.edu/~latte/background/countingLecture/pick/pick/) da

$$I=\frac{gh-g-h-\gcd(g,h)+2}{2}.$$

El área en esa cuadrícula es $gh/2$. El borde contiene $g+h+\gcd(g,h)$ puntos. En particular, si ambos lados tienen dos copias, el primer punto mixto cae sobre la hipotenusa. Si ambos tienen tres copias, aparece un punto en el interior. Esta es la diferencia entre contar solo el interior y [contar también los lados](TODAS-LAS-CAPAS.md).

### Clasificación exacta

1. **Primos.** Cada divisor común de las cantidades divide la suma. Para un primo, un lado con divisor común mayor que uno tendría que consistir en puras álef. A esa longitud no hay una segunda escritura. En todo par admisible resulta $g=h=1$, y por tanto $I=0$.
2. **Compuestos de la forma $n=k m$ con $k\ge3$ y $m\ge4$.** El [estudio de todas las capas](TODAS-LAS-CAPAS.md) demuestra que todo $m\ge4$ admite dos escrituras perpendiculares de la misma longitud. Repetir cada una $k$ veces da dos lados con $g,h\ge k$. El punto $(1,1)$ queda adentro porque $2/k<1$. El 8 también admite un punto interior, con cuatro doses de un lado y dos unos y dos treses del otro.
3. **El 9 y el doble de un primo.** En ambos casos, $g$ y $h$ deben dividir a $n$ y a $L$, con $L\le n/2$ porque al menos un lado evita la unidad. Para 9, ambos tendrían que ser 3 y $L=3$. Solo podrían repetir tres veces la misma letra de valor 3. Para $n=2p$ con $p$ primo impar, si ambos divisores son a lo sumo 2 no hay interior. Si alguno supera 2, debe ser $p$ y obliga a $L=p$. El otro tendría que ser también $p$, y ambos lados serían puras bet. El 4 solo permite divisores de hasta 2. Quedan descartados todos estos casos.

La lista es completa. Para un compuesto impar mayor que 9 se puede elegir el menor factor de una pareja como $k$ y el mayor como $m$. Para un par $2s$ con $s$ compuesto distinto de 4, escribí $s=ab$ con $a\ge3$ y $b\ge2$ y usá $k=a$, $m=2b$.

Entre los 43.052 compuestos del censo, **40.383** admiten algún triángulo con un punto entero estrictamente interior y **2.669** no lo admiten. Estos últimos son 9 y los 2.668 dobles de primos. Los totales grandes se deducen de la prueba y se verifican con la tabla de productos. La enumeración directa de cada triángulo se hizo para todos los números de 2 a 24.

### Ejemplo de 4.009 frente a 4.003

El 211 se escribe como $100+90+20+1$ y como $200+6+3+2$. Las dos sumas tienen cuatro letras y no comparten ninguna. Repetí cada lado 19 veces. El 4.009 tiene así un triángulo en longitud 76 con $g=h=19$ y **153 puntos enteros estrictamente interiores**. El 4.003 tiene cero en cualquier triángulo. Esto explica por qué los dos interiores mencionados al principio llevan a conclusiones distintas.

## Control sin conocer previamente la clasificación

En la cara donde solo se admiten álef y bet, los puntos son $(n-2j,j)$ para $0\le j\le\lfloor n/2\rfloor$. Excluimos el de puras álef, $j=0$. Un punto de los restantes es visible exactamente cuando $\gcd(n-2j,j)=\gcd(n,j)=1$.

Para todo $n\ge2$, **todos esos puntos son visibles si y solo si $n$ es primo**. Un primo es coprimo con cada $j$ del intervalo. Un compuesto tiene algún divisor entre 2 y la mitad de su valor. Es la condición clásica de coprimalidad de la [función de Euler](https://mathworld.wolfram.com/TotientFunction.html) expresada en dos coordenadas.

El verificador evaluó primero esa condición por máximos comunes divisores, sin una lista de divisores como entrada, y después contrastó con una criba independiente. Hubo 4.946 primos y 43.052 compuestos, sin discrepancias. En un primo se recorren $\lfloor n/2\rfloor$ puntos. La prueba ilustra la geometría y no aporta una ventaja de velocidad frente a la división hasta la raíz.

## Reproducción

Ejecutá `python3 -B interiores.py` desde esta carpeta con Python 3.9 o posterior. El programa recalcula las tres tablas y las compara con los archivos guardados. La opción `--generar` los regenera.

- El total de particiones se verifica por un segundo conteo que separa cuántas letras distintas aparecen. La columna de 22 letras se contrasta con la traslación en 1.495.
- Para contar puntos interiores visibles, cada punto se asigna una sola vez al primer punto entero de su rayo. Se descartan las copias enteras de los primeros puntos de sumas menores.
- Se contrasta Pick con recuentos directos para las 4.096 parejas $1\le g,h\le64$. En la tabla de triángulos pequeños, un punto que aparece en más de un triángulo se cuenta una vez por triángulo.
