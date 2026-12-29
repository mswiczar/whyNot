# Ángulos entre escrituras de los primos

**Exactamente siete primos tienen dos escrituras mínimas sin ninguna letra en común. Son 11, 13, 17, 113, 613, 617 y 911.** En la geometría de las 22 cantidades, esas dos escrituras forman 90°. El resultado permite repetir cada letra sin límite y considera iguales los reordenamientos.

[Los 4.946 primos menores que 48.000](primos-22.csv) · [Los 26.350 pares de escrituras mínimas](pares-primos.csv) · [Verificador](angulos_primos.py)

**Continuación.** [Perpendicularidades y simetrías en todas las capas](TODAS-LAS-CAPAS.md), con el ejemplo de los dos triángulos congruentes de 4.003 y 4.002.

## Qué se mide

Un punto $x$ tiene 22 coordenadas. Cada una cuenta las copias de una letra. Todas las coordenadas tienen la misma escala. El valor de la letra sirve para calcular la suma, y la distancia mide cambios en las cantidades. La capa 0 reúne todas las escrituras mínimas de un mismo número. La capa +4 admite exactamente cuatro letras más.

Usamos el [producto interno euclídeo](https://interactivetextbooks.tudelft.nl/linear-algebra/Chapter1/Inner_Product.html). El ángulo en el origen es $\arccos((x\cdot y)/(\|x\|\|y\|))$. Las puntas están a distancia $\|x-y\|$. A radio 1 la separación es $2\sin(\theta/2)$. Los rayos enteros se tocan en el origen. Los ángulos se comparan por el valor racional exacto del coseno al cuadrado, ya que todas las coordenadas son no negativas.

## Por qué la lista de siete es completa

1. El producto interno suma términos no negativos. Vale cero exactamente cuando las escrituras no comparten letras.
2. Escribí $n=400q+r$ con $0\le r<400$. Se puede representar con $q$ tav y hasta tres letras para el resto. Si una escritura mínima prescindiera de tav, cada letra valdría a lo sumo 300 y tendríamos $n\le300(q+3)$. Para $q\ge10$ esto contradice $n\ge400q$. **Desde 4.000, todas las escrituras mínimas comparten tav.**
3. Para 2 a 3.999 se enumeraron las escrituras mínimas y se compararon todos sus pares. Un recuento independiente comprobó la longitud y el número de alternativas. A continuación se da un testigo por primo.

| Primo | Primera suma | Segunda suma |
|---:|---|---|
| 11 | 10 + 1 | 9 + 2 |
| 13 | 10 + 3 | 9 + 4 |
| 17 | 10 + 7 | 9 + 8 |
| 113 | 100 + 9 + 4 | 90 + 20 + 3 |
| 613 | 400 + 200 + 10 + 3 | 300 + 300 + 9 + 4 |
| 617 | 400 + 200 + 10 + 7 | 300 + 300 + 9 + 8 |
| 911 | 400 + 400 + 100 + 10 + 1 | 300 + 300 + 300 + 9 + 2 |

El 911 tiene 19 escrituras mínimas. De sus 171 pares, 36 forman ángulos rectos. También hay compuestos con ángulos rectos, por ejemplo 14 = 10 + 4 = 9 + 5.

## El 4.003

Su única escritura mínima es diez tav y una guímel. En las capas 0, +1, +2, +3 y +4 hay 1, 5, 23, 130 y 753 escrituras. Los respectivos recuentos de pares perpendiculares son 0, 0, 0, 0 y **48**.

Con hasta 14 letras hace falta alguna unidad para terminar en 3. Sin tav, aun tomando trece letras de 300 y una de 9, solo se llega a 3.909. Por eso hay que esperar al menos hasta las 15 letras. En esa longitud ya se puede hacer lo siguiente.

- 13 × 300 + 100 + 3 = 4.003
- 7 × 400 + 6 × 200 + 2 + 1 = 4.003

Ambas sumas están en la capa +4 y no tienen letras en común. Esta perpendicularidad es distinta de que una escritura se pueda dividir en grupos idénticos.

## ¿La figura distingue un primo de un compuesto?

El primo 607 se escribe como 400 + 200 + 7 o 300 + 300 + 7. El compuesto 187 = 11 × 17 se escribe como 100 + 80 + 7 o 90 + 90 + 7. En ambos casos las normas al cuadrado son 3 y 5, el producto interno es 1, la distancia es $\sqrt{6}$ y el ángulo es 75,03678°. Cambian las letras, se conserva el dibujo.

De 4.946 primos estudiados, 2.313 solo admiten una escritura mínima y 2.633 admiten al menos dos. Para **2.003 de estos 2.633** se certificó un compuesto menor que 48.000, sin divisores 2, 3 ni 5, con la misma figura mínima completa tras permutar ejes. El certificado compara las columnas de la matriz de escrituras, conservando el orden de filas de la enumeración. Es una condición suficiente. Cuando no se halló pareja no se afirma que sea imposible.

Los primos con varias escrituras alcanzaron siete distancias al cuadrado distintas entre las puntas, 4, 6, 8, 10, 14, 16 y 18. También se observaron las siete en compuestos impares. La explicación depende de las sumas admitidas.

### Comprobación para todas las escrituras mínimas

La [fórmula de longitud mínima](../espacio-vertical-22/INFORME.md) da $L(n+400)=L(n)+1$. Añadir una tav a dos escrituras mínimas preserva la distancia. Si $q<9$ podemos trasladar el par a $q=9$. Si $q>9$, por la cota anterior ambas tienen tav y podemos quitársela hasta llegar a $q=9$. Se conserva la paridad en ambos sentidos. Por eso basta comprobar 3.600 a 3.999. El [recuento exacto](distancias-bloques.csv) da los siete cuadrados anteriores para los impares y añade 12 y 20 para los pares. Trasladar ambas puntas conserva la distancia, aunque suele cambiar el ángulo en el origen.

## Anexo sobre la primera repetición de los compuestos

Esta medición usa [otra selección de escrituras](PRIMERAS-CAPAS.md). Cuando dos rayos constan de la misma cantidad de copias, dividir ambos vectores por esa cantidad recupera dos escrituras mínimas del mismo bloque. Entonces se aplica la lista de distancias anterior. Los otros 7.901 pares del intervalo tienen cantidades de copias diferentes.

En 23.177, los 22 puntos ocupan 11 dimensiones afines. Sus 231 pares dan 32 ángulos y 27 distancias. Los rayos 1–5, 6–10 y 15–19 forman tres conjuntos de cinco puntos equidistantes, con lado 14. Al reunir los puntos correspondientes de cada conjunto se obtienen cinco triángulos congruentes de lados 14, $7\sqrt6$ y $7\sqrt{14}$. En el intervalo completo, al omitir la columna tav sube el ángulo en 198.065 de los 198.428 pares donde ambos rayos la ocupaban. Este último recuento solo describe compuestos.

[Resumen por compuesto](geometria-por-numero.csv) · [Pares de 23.177](pares-23177.csv) · [208.836 pares comprimidos](pares-22.csv.gz)

## Reproducción

Desde esta carpeta, con Python 3.9 o posterior, ejecutá `python3 -B angulos_primos.py` para el estudio principal y `python3 -B angulos.py` para el anexo y el recuento de distancias. Los dos verifican los archivos guardados. La opción `--generar` los vuelve a escribir.
