# ¿Anticipan las 22 coordenadas dónde aparece el próximo primo?

**No encontramos una ventaja predictiva exclusiva de las letras en las reglas ensayadas.** Al elegir un número por intervalo, el modelo ampliado ganó 124 aciertos netos en 300.000 intentos. Solo ganó en una de las tres zonas. La longitud y la cantidad de caminos sí permitieron descartar compuestos, pero una tabla aritmética de 400 entradas reprodujo exactamente los descartes.

**Sí podemos elegir de antemano dónde podría aparecer el único primo de un piso construido para ese fin.** Reservamos la posición de guímel, encontramos allí un primo de 299 cifras y verificamos un divisor de cada uno de los otros 399 números. Esta construcción usa congruencias. Sirve para diseñar pisos especiales, sin predecir cuál será el próximo primo en una zona arbitraria.

[Protocolo](PLAN.md) · [Resultados por zona](datos/resultados.txt) · [Construcción completa](datos/aislamiento.txt) · [Demostraciones](DEMOSTRACIONES.md) · [Reproducción](#reproducción)

## Qué se intentó anticipar

Cada coordenada es el número de ocurrencias de una letra, con valores 1 a 9, 10 a 90 por decenas y 100 a 400 por centenas. No usamos bloques de miles. Para $n=400q+r$, con $0\le r<400$, la escritura canónica tiene $q$ copias de ת y una letra por cada cifra no nula del resto. Llamamos $w(r)$ a la cantidad de esas cifras.

- Un **bloque** es el intervalo numérico de 400 enteros con el mismo q. Allí medimos si se podía anticipar el primer primo a partir de 400q, y también si se podía elegir un primo cualquiera con una sola propuesta.
- Un **piso** reúne las escrituras de igual longitud mínima $L=q+w(r)$. Contiene 400 números desde el piso 3, pero en general no son consecutivos. Aquí estudiamos qué posiciones se pueden excluir o reservar.

El ensayo previo de [Carbon](../cuartetos/REVISION-CARBON.md) clasificaba candidatos a cuartetos usando letras de bloques posicionales. Esta prueba usa los 22 conteos aditivos, incluye escrituras empatadas y apunta a primos individuales. El [estudio de los sesgos en primos consecutivos de Lemke Oliver y Soundararajan](https://arxiv.org/abs/1603.03720) es un motivo para incluir referencias de residuos e historia reciente. Este trabajo no reproduce su experimento.

## Ensayo fuera de muestra

El [protocolo](PLAN.md) quedó registrado en `9e77374`. Los programas de propuesta y la [huella de los 300.000 pronósticos por método](datos/propuestas.sha256) quedaron registrados en `1cd3b21`, antes de puntuar los resultados. Las huellas permiten comprobar que se reprodujeron las elecciones. No certifican por sí solas una fecha externa ni que nadie hubiera calculado esos enteros antes.

Se entrenó una vez sobre 100.000 bloques a partir de 36.000.000.000. Cada zona de evaluación abarca 40 millones de enteros. El primer número de A fue 42.000.000.000, el de B fue 120.000.000.000 y el de C fue 1.000.000.000.000. Entre las tres hubo 4.649.643 primos y ningún bloque vacío. La posición del último primo anterior se actualiza al avanzar. Se comprobó que en ningún caso se usó un primo del bloque que se estaba pronosticando.

### Elegir un primo cualquiera

El modelo aritmético aprendió frecuencias por resto módulo 400 y por distancia al último primo anterior. El ampliado agregó la ocupación de las letras, la forma, las cantidades de escrituras mínimas y con una y dos letras adicionales, la distancia entre vectores, la diferencia de longitudes y los vecinos que superaban la criba corta. Los dos eligieron entre exactamente los mismos candidatos. Ambos recibieron el mismo historial.

| Zona | Aritmético | Ampliado | Diferencia en puntos porcentuales | Margen descriptivo del contraste |
|---|---:|---:|---:|---:|
| A | 34,414 % | 34,332 % | −0,082 | −0,475 a +0,311 |
| B | 32,929 % | 33,143 % | +0,214 | −0,221 a +0,649 |
| C | 30,389 % | 30,381 % | −0,008 | −0,395 a +0,379 |
| Las tres | 97.732 de 300.000 | 97.856 de 300.000 | +0,041 | — |

El ampliado acertó donde el aritmético falló en 39.662 bloques y ocurrió lo contrario en 39.538. Los márgenes de las tres zonas incluyen el cero. No se cumplió el criterio de mejora repetible fijado antes del cálculo. Una selección uniforme entre los mismos candidatos habría acertado un 32,372 % en esperanza. Se calcularon diferencias emparejadas en lotes contiguos, sin suponer independencia de los enteros. [Lotes](datos/lotes.csv) · [Contrastes](datos/contrastes.csv).

### Acertar el primer primo del bloque

| Regla de selección | Aciertos sobre 300.000 | Porcentaje |
|---|---:|---:|
| Primer superviviente de la criba hasta 97 | 96.203 | 32,068 % |
| Añadir el filtro de longitud | 96.420 | 32,140 % |
| Añadir también el filtro de caminos | 96.473 | 32,158 % |
| Criba convencional hasta 1.091 | 145.434 | 48,478 % |
| Elegido por el puntaje aritmético | 1.486 | 0,495 % |
| Elegido por el puntaje ampliado | 417 | 0,139 % |

La longitud descartó 26.257 números y los caminos otros 48.518 entre 14.438.016 supervivientes de la criba hasta 97. Los 74.775 descartados eran compuestos. Eso mejoró el acierto exacto en 270 bloques, o 0,090 puntos. El control hasta 1.091 usa más divisores. Esta comparación mide aciertos, no tiempos a igual presupuesto.

Los dos puntajes estaban entrenados para encontrar *algún* primo. Si eligen uno tardío, basta que exista otro anterior para fallar en el segundo objetivo. Para anticipar el primero entre los métodos ensayados, conviene descartar compuestos y conservar el orden numérico.

### Una predicción que mejora y se explica sin letras

En el bloque que empieza en 42.001.263.200, la criba hasta 97 y la longitud proponen 42.001.263.211. Para el resto 11 hay cinco parejas mínimas de letras sin considerar el orden. Con q tav, se pueden ordenar de $10\binom{q+2}{2}$ maneras. El máximo común divisor de esa cantidad y el candidato es **389**, por lo que el candidato es compuesto. El siguiente superviviente, **42.001.263.221**, sí es el primer primo del bloque.

La misma regla se obtiene porque $400q+11=400(q+1)-389$. El MCD de $q+1$ y el candidato es el MCD de $q+1$ y 389. La [demostración general](DEMOSTRACIONES.md) convierte el filtro de caminos en un MCD con una constante por resto. Este ejemplo fue elegido después de evaluar para ilustrar la identidad.

## Lo que la geometría sí permite hacer

**Trasladar todas las escrituras cortas.** Desde $q=2$, sumar 400 desplaza todas las escrituras mínimas una unidad en el eje de ת. Si se admiten hasta e letras extra, la misma propiedad empieza en $q=2+3e$. La altura absoluta cambia y las relaciones internas se conservan. Por ejemplo, el primo 911 y el compuesto 1.202.111 tienen las mismas 19 formas mínimas, trasladadas 3.003 tav. Esta obstrucción se refiere a la forma relativa y a filtros periódicos fijos. No descarta todo algoritmo concebible que use el número completo.

**Aislar una posición.** En el piso L, la posición r tiene valor $400L-D_r$, donde $D_r=400w(r)-r$. Para r = 3, el déficit es 397. Tomamos el mínimo común múltiplo M de los otros 159 déficits coprimos con 400. En todo piso $L=hM$, las 159 posiciones restantes son compuestas por construcción. Las otras 240 son múltiplos de 2 o de 5. Solo queda comprobar $400hM-397$, que se escribe con $hM-1$ tav y una ג.

En los cinco primeros multiplicadores el candidato fue compuesto. **Para h = 6 fue primo.** [Número completo y valor del piso](datos/aislamiento.txt) · [399 divisores testigo](datos/aislamiento.csv). La prueba de primalidad se hizo con [FLINT 3.6.0](https://github.com/flintlib/flint/blob/v3.6.0/doc/source/fmpz.rst#L1424-L1445). Es una exploración posterior al ensayo predictivo y no se contó como acierto suyo.

El mismo procedimiento sencillo permite reservar 59 posiciones. Con congruencias distintas para las posiciones que se quieren eliminar se puede reservar **cualquiera de las 160**. El teorema de Dirichlet garantiza infinitos pisos con un único primo en cada posición elegida. También existen rachas arbitrariamente largas de pisos sin primos. Se dan los argumentos y las condiciones en las [demostraciones](DEMOSTRACIONES.md). No se reivindica prioridad bibliográfica para estas deducciones.

## Reproducción

Desde la raíz del repositorio, con Python 3.9 o posterior y compilador C++17 de 64 bits compatible con enteros de 128 bits. Los dos primeros comandos no requieren paquetes externos.

```sh
python3 -B investigacion/prediccion-22/comprobar.py
python3 -B investigacion/prediccion-22/reproducir.py
```

El primero revisa los datos guardados, ejemplos y certificados de composición. El segundo regenera todas las propuestas en una carpeta temporal, coteja su huella **antes** de evaluar y exige que los lotes, las tasas y los contrastes coincidan. Para conservar las 300.000 filas completas, añadir `--guardar` y el nombre de una carpeta nueva. Para repetir también la prueba del primo grande, usar Python 3.12 con `python-flint==0.9.0` y añadir `--flint`. Comprobado con Apple Clang 21 sobre arm64. Los archivos en [datos](datos/) se pueden cotejar con `(cd investigacion/prediccion-22 && shasum -a 256 -c SHA256SUMS)`.

La [muestra cada 5.000 bloques](datos/ejemplos.csv) contiene el último primo anterior y los desplazamientos **r** de las propuestas y del primer primo, medidos desde 400q. Se usa −1 para abstenciones o ausencia. [proponer.cpp](proponer.cpp) comprueba el acuerdo de las variables en ambos sistemas de coordenadas antes de puntuar. [evaluar.cpp](evaluar.cpp) calcula las etiquetas por criba de Eratóstenes y contrasta cada elección mediante Miller–Rabin determinista para este rango, con las [doce bases de Sorenson y Webster](https://arxiv.org/pdf/1509.00864). La criba completa de las zonas de prueba solo se construye en esta segunda etapa.
