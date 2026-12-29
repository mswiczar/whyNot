# Qué cambia entre primos y compuestos en la geometría de las 22 letras

**La red de escrituras cortas puede ser idéntica para un primo y un compuesto.** La diferencia aparece al mirar las cantidades de letras desde el origen. En un compuesto existe alguna escritura que se reparte en grupos idénticos de valor mayor que uno. En un primo, ninguna. Encontrar una sola escritura que falla en ese reparto deja la pregunta abierta.

**Continuación.** [La primera capa de repetición de cada compuesto](PRIMERAS-CAPAS.md) incluye la muestra de 7.216 casos y el recuento completo de los 43.052 compuestos menores que 48.000.

El estudio sigue con [ángulos en las escrituras mínimas](ANGULOS.md), [perpendicularidades en todas las capas](TODAS-LAS-CAPAS.md) y [distribución de puntos interiores y criterio de primalidad](INTERIORES.md).

## Un experimento con guímel

Una tav vale 400 y una guímel vale 3. Abrí la guímel en tres álef de valor 1. Si mantenés las otras veinte letras en cero, podés dibujar cada escritura en un plano. El eje horizontal cuenta las tav y el vertical cuenta las álef.

| Número | Punto elegido (tav, álef) | Puntos enteros entre el origen y la escritura | Reparto en tres grupos |
|---:|---:|---|---|
| 3.603, compuesto | (9, 3) | (3, 1), (6, 2) | 3 de 1.201 |
| 4.003, primo | (10, 3) | Ninguno | Sobra una tav |
| 4.403, compuesto | (11, 3) | Ninguno | Sobran dos tav |
| 4.803, compuesto | (12, 3) | (4, 1), (8, 2) | 3 de 1.601 |

El punto (4, 1) vale 1.601. Tres copias llegan a (12, 3). El contraste decisivo es **4.403**. Esa recta no tiene puntos enteros intermedios, pero en otras columnas aparece la escritura de siete grupos de 629, cada uno con 400 + 200 + 20 + 9. El ejemplo muestra por qué hay que distinguir una escritura del conjunto de todas ellas.

## Dos nociones de geometría

Cada punto guarda 22 cantidades enteras no negativas, una por letra. Usamos 1 a 9, 10 a 90 de diez en diez, y 100 a 400 de cien en cien. La suma ponderada $\sum_v v x_v$ es el número $n$. La suma $L=\sum_v x_v$ es la cantidad de letras. Reordenarlas conserva el punto. No se usan posiciones de miles ni palabras ordenadas.

Si admitimos cantidades fraccionarias, la figura es un símplex de dimensión 21. Sus vértices se encuentran en cada eje a distancia $n/v$ del origen. Dividir las coordenadas por $n$ da la misma figura para todos los enteros. Esta interpretación clásica de las particiones restringidas se desarrolla en [Beck y Robins, *Computing the Continuous Discretely*, §1.2](https://matthbeck.github.io/papers/ccdnew.pdf#page=23).

Con cantidades enteras podemos mirar dos cosas.

1. **La forma relativa.** Unimos dos puntos si una letra de uno se puede partir en dos del mismo valor total para obtener el otro. La conexión inversa junta esas dos letras. Contamos cada conexión una vez, incluso si hubiera varias fichas idénticas para partir. Cada paso cambia $L$ en uno. La red completa es conexa porque toda letra mayor que uno puede desarmarse hasta llegar a puras álef. Recortar las capas puede dejar puntos aislados.
2. **La posición respecto del origen.** Un punto es [visible desde el origen](https://arxiv.org/abs/1608.02703) si en el segmento abierto no hay otro punto entero. Si todas sus cantidades tienen un divisor común $d>1$, al dividirlas por $d$ aparece un punto intermedio. Recíprocamente, un punto intermedio es una fracción reducida del vector y su denominador divide todas las coordenadas. La figura puede trasladarse sin cambiar sus conexiones y, en el traslado, ganar o perder esta propiedad.

En adelante marcamos las escrituras con un punto entero intermedio, **excluyendo siempre la de puras álef**. En esa dirección hasta un primo se ve como muchas copias de una sola unidad.

### Por qué hay una diferencia exacta

Una escritura marcada equivale a $d$ copias de un mismo conjunto de letras. Si hay alguna letra distinta de álef, cada copia suma más de uno. El número es compuesto. A la inversa, para $n=d m$ con ambos mayores que uno, se puede escribir $m$ con una bet y $m-2$ álef. Repetir esa escritura $d$ veces produce una marca. La equivalencia ya funciona con dos letras. Las otras veinte cambian la forma y la longitud de las representaciones disponibles.

## La red inicial puede coincidir punto por punto

La capa 0 reúne **todas** las escrituras de longitud mínima. La capa +1 usa una letra más, y así sucesivamente. Las conexiones de la tabla son las que van de 0 a +1, de +1 a +2 y de +2 a +3. Se verificaron los conjuntos completos de puntos y de conexiones de estos ejemplos.

| Números | Puntos en las primeras cuatro capas | Conexiones entre ellas |
|---|---:|---:|
| 3.603, 4.003, 4.403, 4.803 | 1 · 5 · 23 · 130 | 3 · 25 · 178 |
| 4.303 y 4.703 | 1 · 6 · 34 · 209 | 4 · 36 · 292 |
| 4.503 y 4.903 | 3 · 19 · 108 · 583 | 17 · 149 · 1.129 |

De 4.003 a 4.803 se agregan dos tav a cada punto. Se conservan 159 puntos y 206 conexiones. En la capa +2, la escritura de 4.803 con doce tav y tres álef está marcada. Su correspondiente de 4.003 con diez tav y tres álef no lo está. En +4 los recuentos ya difieren, con 753 y 755, respectivamente.

Hay una explicación previa en whyNot. Para $n=400q+r$, si $q\ge 2+3e$, [agregar una tav traslada exactamente las capas 0 a +e](../prediccion-22/DEMOSTRACIONES.md#1-las-capas-de-longitud-acotada-se-trasladan). Para una conexión, la diferencia entre los vectores de los extremos se conserva al trasladar ambos. El límite es uniforme, y algunos restos se estabilizan antes. El resultado se refiere a la forma relativa, sin usar la altura absoluta ni la posición del origen.

## Comparación controlada

Tomamos todos los pares $(n,n+400)$ con $4.400\le n<47.600$ en los que ninguno de los dos es múltiplo de 2, 3 o 5. Así se comparan vecinos de la misma columna de resto con una diferencia fija y se evitan tres causas elementales de composición. Ningún entero se usa dos veces. Los dos extremos siguen teniendo tamaños distintos y esta selección no representa a todos los enteros.

| Menor | Mayor | Pares |
|---|---|---:|
| Primo | Primo | 773 |
| Primo | Compuesto | 1.373 |
| Compuesto | Primo | 1.385 |
| Compuesto | Compuesto | 2.229 |
| **Total** | | **5.760** |

Por construcción $q\ge11$, suficiente para la igualdad en las primeras cuatro capas. En los **160 restos** admitidos hubo pares mixtos, entre 9 y 28 por resto. En los **2.758 pares mixtos** la figura relativa inicial entera es compartida por un primo y un compuesto. El recuento mide cuántas veces aparecen ambas clases dentro de cada familia. La igualdad geométrica estaba garantizada por el traslado.

Al conservar el origen y buscar repeticiones, en las capas 0 a +4 hubo cero enteros con marca. En +5 apareció al menos una en **32 de los 7.216 compuestos** (0,44 %) y en **0 de los 4.304 primos**. De esos 32 compuestos, 12 tenían pareja prima. Los otros 7.184 compuestos también admiten repartos, pero hay que ir más lejos. Estos porcentajes corresponden a la muestra elegida.

### Una cota exacta para este alfabeto

**Si $n$ no es múltiplo de 2, 3 ni 5, toda escritura repetible necesita al menos cinco letras adicionales respecto del mínimo.**

Si hay $d>1$ grupos idénticos, $d$ divide a $n$, así que $d\ge7$. Tiene que aparecer alguna letra de valor 1 a 9, porque los otros trece valores son múltiplos de 10. Esa letra aparece al menos siete veces. Siete copias valen entre 7 y 63 y siempre se pueden reemplazar por una o dos letras del alfabeto. Así se ahorran al menos cinco letras. La escritura de partida tenía longitud, como mínimo, $L_{\min}+5$.

El límite se alcanza en **5.621**, usando el 803 de la pregunta. La escritura mínima son catorce tav, una kaf de 20 y una álef, en total 16 letras. Cambiar 20 + 1 por siete guímel da catorce tav y siete guímel, en total 21 letras. Son exactamente siete grupos de dos tav y una guímel. El [teorema de la longitud mínima](../espacio-vertical-22/INFORME.md) confirma que las 16 letras iniciales son óptimas.

Un par de la muestra muestra ambos fenómenos a la vez. **8.449 es compuesto y 8.849 es primo**. Sus primeras seis capas contienen 1, 13, 105, 642, 3.316 y 14.951 escrituras, en total 19.028 por número, en correspondencia exacta. En +5, veintiuna tav y siete záyin de valor 7 forman siete grupos de 1.207. Al trasladar ese punto a 8.849 queda una tav suelta. Es el único punto marcado del primer conjunto y el segundo no tiene ninguno.

## Qué tan visible es el reparto de 803

Hay **44.628.648.237.501.140** formas de sumar 803, sin distinguir el orden y sin límite de longitud. Como $803=11\times73$ y ambos factores son primos, las escrituras repetibles proceden de once copias de una escritura de 73 o de 73 copias de una de 11. Las dos colecciones solo coinciden en la de puras álef, que excluimos de ambas. Quedan $(835.982-1)+(55-1)=836.035$ formas marcadas.

Si cada escritura tuviera el mismo peso, habría aproximadamente una marcada cada **53.381 millones** de escrituras. Este cálculo describe una proporción combinatoria. Un paseo que elige al azar qué letra partir no produce necesariamente esa distribución.

Para mostrar 803 con dos ejes, alcanza con tomar once ayin de 70 y once guímel de 3. El punto (11, 11) es la repetición de (1, 1), que vale 73. Los diez puntos intermedios explican el reparto de un vistazo.

## Reproducción y alcance

Desde la raíz del proyecto, con Python 3.9 o posterior, sin dependencias externas, ejecutá

```sh
python3 -B investigacion/geometria-22-letras/verificar.py
```

El [verificador](verificar.py) compara las salidas con [17 ejemplos](ejemplos.csv) y con el [censo por resto](censo.csv). Con `--generar` vuelve a escribir los dos CSV. Los campos `c0…c5` cuentan puntos, `a01…a23` cuentan conexiones, y `PC` significa que el menor es primo y el mayor compuesto. Los campos de repetición del primer archivo cuentan escrituras por capa y los del segundo cuentan números con al menos una marca.

- Una criba y la división directa clasifican independientemente todos los enteros de 2 a 47.999.
- Se enumeran sumas en orden decreciente y se comprueba su cantidad por particiones de los déficits $400-v$. En la referencia $q=17$ caben todas las combinaciones de las primeras seis capas. Para cantidades menores de tav se descartan los puntos que quedarían con multiplicidad negativa. Para las cuatro capas iniciales se verifica que todos los puntos siguen presentes desde $q=11$.
- Para la visibilidad solo importan la cantidad de tav y el máximo común divisor de las otras multiplicidades. Se conservan todas las parejas de esos dos datos para preguntar si existe al menos una marca. En los ejemplos se inspeccionan directamente las 22 multiplicidades.
- Para cada ejemplo se reconstruyen las conexiones de las primeras cuatro capas en ambos sentidos. El total global de escrituras se calcula por suma de particiones con repetición ilimitada. Es un conteo exacto, sin generar una lista de trillones de combinaciones.

La cota y los ejemplos explican por qué mirar solo los primeros niveles puede ocultar la repetición. La equivalencia global expresa la divisibilidad en coordenadas. Este estudio no prueba una ventaja para predecir primos ni descarta otros patrones estadísticos.
