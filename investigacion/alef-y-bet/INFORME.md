# Por qué aparece álef en los cinco casos

**Álef vale 1. Usarla como base de una potencia no permite distinguir primos de compuestos.** En los cinco casos del ensayo de hasta un millón, solo había una terna final posible. El 403 tiene tres álef, así que no se hizo ninguna prueba informativa. Los otros cuatro aportaron dos bases diferentes, y esas dos pasaron la prueba fuerte de Miller–Rabin a pesar de que el número era compuesto.

El patrón tiene que ver con qué valores probamos. Por ejemplo, tanto el primo 641 como el compuesto 11.041 se escriben con la misma terna final א מ ר, de valores 1, 40 y 200. Cambia la cantidad de tav iniciales, de 1 a 27. Tener álef no implica que un entero sea compuesto.

## Una prueba sin recorrer los divisores

Para todo primo impar n, el resto de 2 elevado a n−1 al dividir por n debe ser 1, por el pequeño teorema de Fermat. Se calcula mediante cuadrados sucesivos sin construir la potencia completa. Si el resto es distinto de 1, ya se demostró que el número es compuesto. En guematría ב vale 2. Se usa como base de cálculo y el número original queda intacto.

| Número | Ternas finales | Bases informativas | Resto de 2 elevado a n−1 |
|---:|---|---|---:|
| 403 | א א א | Ninguna | 376 |
| 11.041 | א מ ר | 40, 200 | 9.822 |
| 97.921 | א כ ש | 20, 300 | 34.753 |
| 188.191 | א צ ק | 90, 100 | 186.964 |
| 416.641 | א מ ר | 40, 200 | 348.383 |

En los cinco casos basta con calcular `pow(2, n-1, n)` en Python. El verificador completo está en [detectar.py](detectar.py). Cuando el resto es 1 se requiere otra comprobación. Por ejemplo, el compuesto 1.907.851 también da resto 1.

## Qué relación tienen los factores ya conocidos

La relación que vimos entre los factores es real. Para los cuatro casos distintos de 403, el número se escribe como n = pq con p y q primos distintos y q−1 igual a dos o tres veces p−1. Para una base a coprima con n, la identidad n−1 = q(p−1) + (q−1) muestra que elevar la base a la potencia n−1 siempre da resto 1 módulo p en estos cuatro casos. Módulo q, la identidad n−1 = p(q−1) + (p−1) reduce la prueba a calcular a elevado a p−1.

Las dos letras mayores que 1 de cada terna dieron resto 1 en esa última cuenta. La base 2 dio, respectivamente, 48, 129, 612 y 996 módulo q. Así se explica la diferencia en la prueba de Fermat para estos casos. La relación entre factores por sí sola no obliga a que las letras pasen la prueba fuerte. Se verificaron además las [cadenas de cuadrados de cada letra](cinco.csv). Los factores solo se utilizaron para entender el resultado después de obtenerlo.

## Prueba en datos nuevos

Se usaron exactamente las tres letras finales de la investigación anterior, con repetición y con acarreo, después de una o más tav. Para cada entero se reúnen los valores distintos mayores que 1 que aparecen en cualquiera de sus ternas. El filtro exige que pase la prueba fuerte para cada valor. Se contaron enteros distintos coprimos con 400 y se estableció la referencia mediante criba.

En el primer tramo, 42.486 de 399.839 candidatos tenían una única terna con álef. Coincidían exactamente con los que tenían menos de tres bases informativas. Entre esos 42.486 había 8.288 primos. La presencia de la letra tampoco es un motivo para descartar una candidatura.

Se fijó el [plan de contraste](plan.txt) antes del segundo barrido. Este se hizo en un tramo disjunto. Los cinco casos originales ya se conocían al elegir la base 2.

| Resultado | De 403 a 1.000.000 | De 1.000.001 a 100.000.000 |
|---|---:|---:|
| Candidatos coprimos con 400 | 399.839 | 39.600.000 |
| Compuestos | 321.420 | 33.917.043 |
| Compuestos que pasan solo Fermat con base 2 | 210 | 1.643 |
| Compuestos que pasan todas las letras | 5 | 7 |
| De ellos, con álef en todas sus ternas | 5 | 7 |
| De ellos, con terna única | 5 | 6 |
| Compuestos que pasan letras más Fermat con base 2 | 0 | 4 |

El caso 25.326.001 admite tres ternas, todas con álef. Hay por tanto un contraejemplo a que la terna única sea necesaria. En conjunto, **12 de 12** contienen álef en todas sus representaciones. Eso se comprobó en este intervalo. No equivale a una demostración universal.

### Control de la letra de las unidades

En el tramo nuevo, se tomaron los compuestos con terna única formada por una unidad y dos múltiplos de 10. Al omitir el control de la unidad se mantienen las otras letras y el mismo número.

| Unidad | Compuestos estudiados | Pasaban con la unidad | Pasaban al omitirla |
|---|---:|---:|---:|
| א, 1 | 3.603.096 | 6 | 6 |
| ג, 3 | 3.603.765 | 0 | 4 |
| ז, 7 | 3.603.380 | 0 | 2 |
| ט, 9 | 4.027.479 | 0 | 0 |

Al sacar 3 o 7 se perdieron seis detecciones que servían. Al sacar el 1 no cambió nada, como exige la identidad 1 elevado a cualquier exponente positivo igual a 1. Esto respalda el mecanismo sin atribuir una propiedad especial de los compuestos al alfabeto.

## Cómo decidir con certeza en el rango del proyecto

El programa usa el resto de Fermat como descarte rápido. Cuando hace falta, ejecuta la prueba fuerte de Miller–Rabin con hasta doce bases fijas, los primeros doce primos desde 2 hasta 37, incluida la comprobación directa de los valores pequeños. El resultado está garantizado para enteros no negativos menores que 2⁶⁴ por el [teorema 1.1 de Sorenson y Webster](https://arxiv.org/pdf/1509.00864). La introducción del artículo explica la distinción entre la prueba de Fermat y la fuerte. Las bases representan potencias, no una lista de divisores por probar.

[Recuentos por categoría](resultados.csv) · [Los doce casos](casos.csv) · [Escrituras con cantidades de tav](escrituras.csv) · [Resultados de las comprobaciones](restos.csv)

En una copia descomprimida con Python 3.9 o superior, se pueden evaluar los cinco enteros sin ejecutar ningún censo.

```sh
python3 -B detectar.py 403 11041 97921 188191 416641
```

Para repetir los dos barridos con C++17 y Python se usa `sh repetir.sh`. Las cribas se usan como referencia para la investigación. No intervienen en la decisión de [detectar.py](detectar.py). El programa [control.py](control.py) comprueba los recuentos por categoría por otra criba, valida individualmente las excepciones y reproduce los cinco casos con la [implementación anterior](primalidad.py).
