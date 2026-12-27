# Cómo decidir primalidad agrupando pisos de las 22 letras

**Para cada entero $n\ge 2$ bastan $\lfloor\log_4 n\rfloor$ franjas.** Cada una reúne pisos consecutivos. Si todos los restos de estas franjas son cero, el número es primo. Si aparece un resto distinto de cero, es compuesto. La primera franja que detecta composición basta para detenerse.

La prueba usa la misma suma ponderada por longitud de los ensayos anteriores. Lo que cambia es qué pisos se suman juntos. La fórmula de la sección 4 permite calcular cada acumulado sin generar palabras, visitar los pisos por separado ni probar divisores de $n$. El costo interno sigue creciendo con la raíz cuadrada de $n$ o más, según cómo se multipliquen los polinomios.

[Programa](franjas.py) · [Verificador](verificar.py) · [Resultados](control.txt) · [Límite de las clases periódicas fijas](tres-clases/DEMOSTRACION.md)

**Continuación.** La [simetría de las franjas hasta la primera señal](SIMETRIA.md) permite reemplazar el cálculo polinómico por un coeficiente binomial en cada corte necesario para decidir primalidad. Se conservan los tiempos originales de este informe como referencia.

## 1. Cómo armar las franjas

Fijamos el número $n$. Un piso $L$ contiene las escrituras de ese número con exactamente $L$ letras. Usamos las 22 letras con valores de 1 a 9, de 10 a 90 por decenas y de 100 a 400 por centenas. Se permiten repeticiones. Este uso de «piso» admite todas las longitudes de un mismo número. En el [espacio vertical](../espacio-vertical-22/INFORME.md) se asignaba a cada número su longitud mínima.

El piso superior contiene $n$ álef. Medimos la distancia hacia abajo con $d=n-L$. En el piso de distancia 1 hay una bet y el resto son álef. Esos dos pisos tienen aportes conocidos, así que empezamos en 2.

1. Calculamos $D=\lfloor\sqrt n\rfloor$.
2. Agrupamos las distancias en $2$ a $3$, $4$ a $7$, $8$ a $15$, $16$ a $31$ y así sucesivamente. Cortamos la última franja en $D$ inclusive.
3. En cada franja sumamos los aportes y tomamos el resto al dividir por $n$.

Para **1.201** hay cinco franjas. Las distancias son 2–3, 4–7, 8–15, 16–31 y 32–34. Las cinco dan cero. Para **2.401** también hay cinco franjas y ya la segunda da 343.

| Número | Restos por franja, desde arriba | Resultado |
|---:|---|---|
| 12 | 10 | Compuesto |
| 49 | 0, 7 | Compuesto |
| 51 | 17, 34 | Compuesto |
| 53 | 0, 0 | Primo |
| 121 | 0, 0, 11 | Compuesto |
| 1.201 | 0, 0, 0, 0, 0 | Primo |
| 1.729 | 0, 247, 1.121, 224, 105 | Compuesto |
| 2.401 | 0, 343, 1.029, 1.029, 1.421 | Compuesto |

**Por qué separar importa.** En el 51, los dos restos suman 51. Si se juntaran todas las distancias de 2 a 7 en una sola franja, el resultado sería cero, igual que para el 53. Al mantener el corte entre 3 y 4, la primera señal queda visible.

## 2. Qué se suma

Un vector $x$ de 22 coordenadas cuenta las ocurrencias de cada letra. Si sus valores son $a_i$, un piso fija dos ecuaciones.

$$\sum_i a_i x_i=n,\qquad \sum_i x_i=L.$$

Llamamos $W(n,L)$ al número de palabras ordenadas que satisfacen esas ecuaciones. Cada vector aporta $L!/\prod_i x_i!$ palabras. Distinguir el orden es esencial para contar giros. El aporte del piso a distancia $d$ y el resto de una franja que comienza en $a$ son

$$T_n(d)=\frac{n}{n-d}W(n,n-d),\qquad R_a(n)=\left(\sum_{d=a}^{\min(2a-1,D)} T_n(d)\right)\bmod n.$$

Los inicios son las potencias de dos $a=2,4,8,\ldots$ hasta $D$. Que haya $\lfloor\log_4 n\rfloor$ franjas resulta de contar las potencias $2^j\le\sqrt n$ con $j\ge1$. Para 2 y 3 la lista queda vacía y ambos son primos. El 1 queda fuera del teorema.

## 3. Demostración de la equivalencia

Al mover repetidamente la primera letra al final, una palabra genera un conjunto de giros distintos, su órbita. Si consta de $e$ copias de su bloque mínimo, el tamaño de la órbita es $L/e$. Las copias dividen tanto la longitud $L$ como el valor $n$. En particular $e$ divide $d=n-L$. La órbita aporta al peso del piso

$$\frac{n}{L}\frac{L}{e}=\frac{n}{e}.$$

Esto prueba que $T_n(d)$ es entero. Cada órbita completa, con $e=1$, aporta un múltiplo de $n$.

**Si $n$ es primo**, una cantidad de copias mayor que uno tendría que ser $n$ y eso exigiría $L\ge n$. Todas las franjas se encuentran por debajo de ese piso. Por tanto sus restos son cero.

**Si $n$ es compuesto**, sea $p$ su menor divisor primo. Se cumple $p\le D$. Se usa $p$ para la demostración, el programa desconoce su valor. Sea $[a,b]$ la franja que lo contiene. Los pisos anteriores, con $0<d<p$, solo admiten órbitas completas. En la franja elegida se cumple

$$a\le p\le b\le 2a-1<2p.$$

Si una órbita es corta, $e\ge p$ y $e$ divide $d$. Como $d<2p$, la única posibilidad es **$e=d$**. Solo puede ocurrir si $d$ divide $n$. Para cada una de esas distancias el bloque tiene $t=L/d=n/d-1$ letras y suma $t+1$. Hay una única forma de lograrlo, una bet y $t-1$ álef. La bet puede ocupar $t$ posiciones, que al repetir el bloque forman una única órbita corta. Esto incluye $t=1$, como en el 4.

El aporte de todas las órbitas cortas de esa franja es entonces

$$S=\sum_{\substack{a\le d\le b\\ d\mid n}}\frac{n}{d}.$$

La suma incluye $n/p$, de modo que es positiva. Hay a lo sumo $a$ términos y cada uno es como máximo $n/a$. Si hay $a$ términos, al menos uno tiene denominador mayor que $a$, pues $a\ge2$. En ambos casos

$$0<S\le n\sum_{d=a}^{2a-1}\frac{1}{d}<n.$$

Por eso $R_a(n)=S\ne0$. Las otras franjas pueden sufrir cancelaciones internas. Esta franja necesariamente conserva la señal. Quedan demostradas las dos direcciones.

**El extremo es necesario en este diseño.** Para $n=p^2$ con $p$ primo, todos los pisos con $0<d<p$ dan cero y el primero con resto aparece justo en $d=p$. El 121 exige incluir 11. Esto impide recortar siempre el extremo de una ventana superior de pisos consecutivos con este criterio. No da una cota universal para otros métodos.

**Alcance.** La prueba usa que hay una sola letra de valor 1 y una sola de valor 2, y que los demás valores son enteros mayores que 2. Funciona también para otros alfabetos con esas propiedades. No se afirma prioridad bibliográfica.

## 4. Cómo calcular una franja sin recorrer sus pisos

Definimos $F(z)=\sum_i z^{a_i}$ y $G(z)=F(z)/z$. El símbolo $[z^k]$ indica el coeficiente de grado $k$. Como $W(n,L)=[z^n]F(z)^L$, al derivar formalmente se obtiene

$$\frac{n}{L}W(n,L)=[z^{n-1}]F'(z)F(z)^{L-1}.$$

Sea $C_n(t)$ la suma de los aportes desde $d=0$ hasta $t$, con $0\le t<n$. Las longitudes empiezan en $n-t$. Extender la suma más allá de $L=n$ no modifica el coeficiente buscado, porque $F^{L-1}$ ya empieza en grado al menos $n$. Al sumar la serie geométrica resulta

$$C_n(t)=[z^{n-1}]\frac{F'(z)F(z)^{n-t-1}}{1-F(z)}=[z^t]\frac{F'(z)G(z)^{n-t-1}}{1-F(z)}.$$

El resto de cada franja $[a,b]$ es $(C_n(b)-C_n(a-1))\bmod n$. Se reutiliza el acumulado anterior. El primero es $C_n(1)=1+n$, que deja 1. Se calcula **un coeficiente por extremo nuevo**. Nunca se divide por $L$ módulo $n$.

El [programa](franjas.py) calcula $H=F'/(1-F)$ con $H=F'+FH$ y eleva $G$ por cuadrados sucesivos. Trabaja módulo $n$ y descarta los grados mayores que $t$. Para cada multiplicación representa el polinomio como un entero en una base de bloques de bytes mayor que $(t+1)(n-1)^2$. Ningún coeficiente del producto supera esa cota antes de reducir. Así los acarreos no mezclan grados.

**Costo.** Por franja se hacen $O(\log n)$ multiplicaciones polinómicas y se manejan hasta $D+1$ coeficientes por polinomio. Se necesitan $O(\sqrt n\log n)$ bits de almacenamiento para esos coeficientes. El número de franjas por sí solo no mide el tiempo de ejecución. En un número de 299 cifras, $D$ tendría unas 150 cifras. Esta implementación resulta impracticable a esa escala.

## 5. Qué pasó con los tres grupos anteriores

El primer ensayo sumaba todos los pisos en un solo total. En el [censo anterior](tres-clases/censo_anterior.csv) hasta 1.500.000 pasaron diez compuestos. Los primeros cinco fueron 45, 60, 70, 9.018 y 22.778. Separar las longitudes por su resto al dividir por 3 permitió descartar [los diez](tres-clases/excepciones_anteriores.csv). Bastaba evaluar el triple en los que pasaban la suma global porque los tres grupos suman ese total.

La [demostración del límite de los grupos periódicos](tres-clases/DEMOSTRACION.md) aplica el [corolario 1.2 de Banks, Güloğlu y Yeager](https://doi.org/10.4153/CMB-2012-034-x). Hay infinitos compuestos que producen los mismos tres restos que el primo 1.201. El argumento se extiende a cualquier cantidad fija de grupos por longitud módulo $m$.

Aquí se agrupan **distancias consecutivas de una ventana superior**. Los pisos alejados se pueden ignorar por la demostración de la sección 3. Si se quiere una partición de todos los pisos, se pueden reunir los omitidos en un grupo adicional cuyo valor nunca hace falta calcular. Queda abierta en este estudio la variante específica de conservar la clasificación periódica $L\bmod m(n)$ con un módulo creciente pequeño.

## 6. Controles y tiempo de ejecución

El [verificador](verificar.py) cuenta palabras directamente añadiendo la última letra, con enteros exactos. Contrasta cada resto con la fórmula de acumulados y cada clasificación con una criba de Eratóstenes. También controla las diez excepciones anteriores, las fronteras de las franjas y la inclusión de la letra de valor 400. Los [resultados guardados](control.txt) se obtuvieron con las comprobaciones activas.

| Control de 2 a 10.000 inclusive | Resultado |
|---|---:|
| Primos y compuestos de referencia | 1.229 y 8.770 |
| Pisos contados directamente por el verificador | 651.750 |
| Franjas contrastadas | 54.546 |
| Diferencias en los restos o en la clasificación | 0 |
| Compuestos que darían cero al juntar todas las franjas de esta ventana | 859 |

La suma de la ventana solo abarca las distancias de 2 a $D$. El censo histórico de diez excepciones usaba todas las longitudes, incluido el piso de puras álef, y exigía resto 1.

En **999.999.937** el criterio dio 14 ceros. Las franjas reúnen 31.621 distancias y el grado máximo es 31.622. La referencia comprobó independientemente todos los divisores posibles de 2 a 31.622. En tres ejecuciones locales por método con CPython 3.12.16 en macOS arm64, la mediana de `es_primo(n)` fue **10,779 s**, y la de la división directa en Python fue **0,870 ms**. Es una medición de un caso, con el mismo entero primo y sin entrada ni salida dentro de la medición. La reducción en la cantidad de grupos no dio una ventaja de tiempo.

### Reproducción

Desde esta carpeta, con Python 3.9 o posterior, sin instalar paquetes. La opción `--todas` deja ver cada franja después de detectar composición. La opción `--plan` informa el tamaño sin hacer la prueba.

```sh
python3 -B franjas.py --todas 12 49 51 53 121 1201 1729 2401
python3 -B franjas.py --plan 999999937
python3 -B verificar.py --nueve-cifras
python3 -B tres-clases/comprobar.py
```

Para repetir la comparación local de tiempos, ejecutar el siguiente código en esta misma carpeta.

```python
from math import isqrt
from statistics import median
from time import perf_counter
from franjas import es_primo

n = 999_999_937
for prueba in (es_primo, lambda n: all(n % d for d in range(2, isqrt(n) + 1))):
    muestras = []
    for _ in range(3):
        inicio = perf_counter()
        resultado = prueba(n)
        muestras.append(perf_counter() - inicio)
        assert resultado
    print(muestras, median(muestras))
```
