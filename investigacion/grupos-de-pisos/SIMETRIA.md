# Una cuenta por franja mediante simetría de rotaciones

**Hasta la primera franja con resto distinto de cero, inclusive, alcanza un coeficiente binomial por franja.** En ese tramo, las otras veinte letras pueden modificar la cantidad de palabras y aun así dejar intacto el resto. Una vez que una franja detecta composición, la simplificación puede fallar. Para recuperar las franjas que quedan, el programa vuelve al alfabeto completo.

[Criterio original](INFORME.md) · [Programa](simetria.py) · [Verificador](verificar_simetria.py) · [Mediciones](medir_simetria.py)

**Siguiente ensayo.** [Intercambio de álef y bet, prueba de ceros y tiempos de división](ALEF-BET.md).

## 1. La regla

Se mantiene la definición de la investigación anterior. Para un entero $n\ge2$, el piso $L$ reúne las palabras ordenadas de $L$ letras que suman $n$. Su distancia al piso de puras álef es $d=n-L$. El peso del piso es $T_n(d)=nW(n,L)/L$, donde $W$ cuenta palabras. Se suman los pesos de cada franja de distancias y se toma el resto módulo $n$.

Las franjas son $[a,b]$ con $a=2,4,8,\ldots$ y $b=\min(2a-1,\lfloor\sqrt n\rfloor)$. **Si todas las franjas anteriores dieron cero**, el resto exacto de la actual es

$$R_a(n)=\left(\binom{n+b}{b}-1\right)\bmod n.$$

El primer resto no nulo demuestra composición. Si todos son cero, $n$ es primo. Para 2 y 3 no hacen falta franjas. El 1 queda fuera del criterio.

## 2. Por qué se pueden quitar veinte letras

En la franja actual no puede haber un número de copias $e$ con $1<e<a$ que divida a $n$. De existir, el menor primo divisor de $n$ sería menor que $a$ y una franja anterior habría dado un resto positivo por la [prueba de la sección 3](INFORME.md#3-demostración-de-la-equivalencia).

**En las palabras de las 22 letras**, una órbita corta consta de giros de una palabra formada por $e>1$ copias de su bloque mínimo. Como $e$ divide a $n$ y a $L$, divide también a $d$. Entonces $a\le e\le d<2a$ obliga a $e=d$. El bloque tiene longitud $n/d-1$ y suma $n/d$. Solo hay una unidad por encima del mínimo. Se necesita una bet y todas las demás letras son álef. Las posiciones de esa bet forman una única órbita que aporta $n/d$ al peso. Las órbitas completas aportan múltiplos de $n$.

**En un círculo de $n$ casillas**, repartamos $d$ fichas iguales permitiendo casillas vacías. Es una cuenta auxiliar. Una configuración repetida $e$ veces exige que $e$ divida a $n$ y a $d$. Vuelve a cumplirse $e=d$. El bloque mínimo contiene una ficha en $n/d$ posiciones posibles. La única órbita corta tiene exactamente $n/d$ configuraciones. Las órbitas completas tienen $n$.

En ambos modelos aparece una sola órbita corta cuando $d$ divide a $n$, y ninguna en caso contrario. El peso de la órbita de palabras coincide con el tamaño de la órbita de casillas. Por eso los restos son iguales. Las palabras que contienen otras letras siguen presentes en el modelo original y, en este tramo, sus órbitas aportan cero módulo $n$.

Para sumar desde $d=0$ hasta $b$ se agrega una casilla auxiliar fija donde se guardan las $b-d$ fichas sobrantes. En total distribuimos $b$ fichas en $n+1$ casillas. Con $b$ fichas y $n$ separadores se obtienen exactamente $\binom{n+b}{b}$ configuraciones por el [conteo de estrellas y barras](https://cp-algorithms.com/combinatorics/stars_and_bars.html). Las distancias 0 y 1 aportan $1+n$. Las franjas anteriores aportan cero módulo $n$. Queda demostrada la fórmula.

La simetría funciona para cualquier alfabeto con una sola letra de valor 1, otra de valor 2 y el resto de valores enteros mayores que 2. La deducción parte de la representación de 22 coordenadas y de contar todos los órdenes. No se afirma que sea exclusiva de la guematría ni que sea inédita.

## 3. El límite se ve en el 51

| Distancias | Resto de las 22 letras | Resto de las casillas | Resto que devuelve el programa completo |
|---|---:|---:|---:|
| 2 a 3 | 17 | 17 | 17 |
| 4 a 7 | 34 | 0 | 34 |

El primer 17 alcanza para detener la prueba. En la segunda franja, $d=6$ ya admite tres copias de un bloque de 15 letras con dos unidades extra. Puede haber una guímel o dos bet. La reducción a una sola bet por bloque deja de valer. La columna de casillas usa la diferencia entre los acumulados auxiliares en los dos extremos, incluso en la fila donde la hipótesis dejó de cumplirse.

## 4. Cómo se hicieron las dos aceleraciones

- **Hasta decidir.** En Python estándar se evalúa el binomial de cada extremo. Con FLINT se conserva el binomial entero anterior y se reutiliza. Si $B_t=\binom{n+t}{t}$, entonces $B_b=B_{a-1}\prod_{j=a}^b(n+j)/\prod_{j=a}^b j$. El cociente se calcula de forma exacta antes de tomar el resto. La implementación no prueba posibles divisores de $n$.
- **Si se piden todos los grupos.** Tras la primera señal, la versión estándar retoma los acumulados originales. La versión con FLINT calcula las franjas que faltan en orden descendente y entrega los resultados en orden ascendente. Con $G=F/z$, $H=F'/(1-F)$ y $P_b=H G^{n-b-1}$, el acumulado es el coeficiente de grado $b$ de $P_b$. Para bajar a $t<b$ basta multiplicar $P_b$ por $G^{b-t}$ y truncar en grado $t$. Los términos descartados nunca pueden contribuir a grados inferiores.

El tiempo para obtener todos los restos puede superar ampliamente al de decidir. La versión optimizada sigue trabajando con enteros grandes. Cerca de la raíz cuadrada, el binomial exacto requiere del orden de $\sqrt n\log n$ bits. Calcular unas pocas franjas no vuelve viable esta implementación para el ejemplo de 299 cifras del proyecto.

## 5. Resultados de las mediciones

Para **999.999.937** las dos implementaciones devolvieron exactamente los mismos 14 ceros. El tiempo para obtenerlos pasó de **13,290 s a 6,886 ms**. La mejora total fue de unas 1.930 veces en esta máquina. El efecto combina la simplificación matemática, el uso de aritmética nativa y la reutilización de cálculos.

### Obtener todas las franjas

Medianas en milisegundos por entrada. Se verificó la igualdad de cada intervalo y de su resto. La columna intermedia mantiene la fórmula polinómica, comparte la serie $H$ y usa la misma biblioteca FLINT de la última columna.

| Número | Primera señal | Original en Python | Polinomios con FLINT | Simetría y FLINT |
|---:|:---:|---:|---:|---:|
| 1.201 | Ninguna | 0,234 | 0,047 | 0,0024 |
| 2.401 | 2 de 5 | 0,310 | 0,048 | 0,046 |
| 999.983 | Ninguna | 28,356 | 0,595 | 0,045 |
| 999.999.937 | Ninguna | 13.290,205 | 82,192 | 6,886 |
| 999.002.449 | 14 de 14 | 14.288,439 | 102,996 | 6,431 |
| 999.999.939 | 1 de 14 | 21.619,460 | 89,929 | 60,827 |

En el primo de nueve cifras, frente a los polinomios con FLINT, la versión con simetría fue **11,94 veces más rápida**. El 999.002.449 obliga a llegar al final, con trece ceros y un último resto de 31.607. El 999.999.939 se detecta en la primera franja. Para dar sus trece restos restantes se necesita la recuperación polinómica.

En una corrida separada se registró el [tiempo de entrega de cada una de las 14 franjas](perfil_franjas.csv). La última, desde 16.384 hasta 31.622, tomó 8.396 ms con la versión original y 3,10 ms con la nueva. Este perfil es ilustrativo y no forma parte de las medianas.

### Detenerse en cuanto se conoce el resultado

Medianas en milisegundos. Las primeras tres columnas calculan los mismos restos hasta la decisión. La división directa solo responde si el número es primo y da una referencia de costo. Para la comparación en Python estándar se usa la función de biblioteca `math.comb`.

| Número | Original hasta decidir | Binomial en Python | Binomial con FLINT | División directa |
|---:|---:|---:|---:|---:|
| 1.201 | 0,23396 | 0,00173 | 0,00226 | 0,00073 |
| 2.401 | 0,03703 | 0,00061 | 0,00101 | 0,00036 |
| 999.983 | 28,356 | 0,247 | 0,030 | 0,025 |
| 999.999.937 | 13.290,205 | 124,797 | 6,147 | 0,981 |
| 999.002.449 | 14.288,439 | 143,282 | 6,783 | 1,083 |
| 999.999.939 | 0,05159 | 0,01517 | 0,00958 | 0,00037 |

En 999.999.937 el cambio de fórmula ya reduce el tiempo unas 106 veces sin dependencias externas. El binomial con FLINT todavía tarda unas 6,3 veces lo que tarda la división directa para decidir. El objetivo de recuperar cada resto es distinto del de obtener un único sí o no.

### Cómo se midió

Los [tiempos individuales](tiempos_simetria.csv) se registraron con CPython 3.12.16 en macOS arm64 y python-flint 0.9.0. Se usó `perf_counter_ns` en tres rondas, con el orden de los métodos invertido en la segunda. Se informa la mediana de los tiempos por entrada de cada ronda. Cada fila indica las repeticiones. Las llamadas más breves pueden variar mucho. Se excluyeron las importaciones, la impresión de resultados y la comprobación de igualdad.

Si la decisión llega al final, se usa la misma medición original en ambas tablas. Para la nueva implementación se midieron por separado `todas` y `hasta_decidir`. Sus tiempos pueden variar aun con los mismos resultados y el mismo trabajo aritmético. Los tres tiempos originales del primo de nueve cifras variaron entre 11,62 s y 17,05 s. La medición anterior de 10,779 s pertenece a otra serie. Las razones de velocidad de este informe usan únicamente las observaciones nuevas.

## 6. Validación y reproducción

El [control independiente](control_simetria.txt) contó 651.750 pisos y contrastó 54.546 franjas de todos los números del 2 al 10.000. Las 19.553 franjas necesarias para decidir se recuperaron por el binomial. Hubo 34.993 franjas posteriores. Aplicarles a la fuerza la diferencia de binomiales auxiliares habría errado 27.771 restos. Al volver a las 22 letras se obtuvieron **cero discrepancias**. Los 1.229 primos y 8.770 compuestos coincidieron con la criba. Se incluyeron además doce controles de mayor tamaño.

Para ejecutar sin dependencias desde esta carpeta se necesita Python 3.9 o posterior.

```sh
python3 -B simetria.py 51 53 1201 2401 999999937
python3 -B simetria.py --todas 51 2401
python3 -B verificar_simetria.py
```

Para repetir los dos motores y regenerar los archivos de tiempos, usar Python 3.12 con la [dependencia opcional](requirements-simetria.txt) instalada en ese mismo entorno. El motor de polinomios nativos usa `nmod_poly`, que requiere que el módulo quepa en una palabra de máquina.

```sh
python3 -m pip install -r requirements-simetria.txt
python3 -B simetria.py --nativo --todas 51 2401 999999937 999002449 999999939
python3 -B verificar_simetria.py
python3 -B medir_simetria.py
```
