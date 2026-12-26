# Un hipercubo de 16 primos con las mismas diez letras

**Resultado del censo de whyNot.** Al extender a cuatro bloques la escritura clásica de tres cifras, aparecen seis hipercubos aditivos de 16 primos por debajo de 10.000.000.000. En uno solo, el que empieza en **823.251.199**, cada eje redistribuye las mismas letras entre los mismos bloques en sus ocho aristas. Tiene ocho primos de nueve cifras y ocho de diez. Su vértice mayor es **1.999.020.253**.

**Estado al 26 de diciembre de 2026.** Resultado computacional reproducible, pendiente de revisión independiente. La existencia del ejemplo se puede verificar directamente. La unicidad y el mínimo dependen además de que el barrido cubra todo el dominio. El [protocolo para Claude](PROMPT-CLAUDE.md) permite auditar ambas cosas por separado.

La convención procede de [gematria.js](../../gematria.js) en whyNot v2.0.1, revisión `ea8e51f120377384ce636938faa79a53eed7a0e6`. El cuarto bloque es una extensión para esta investigación, fuera del límite de nueve cifras de la aplicación. Los números se escriben en grupos de tres desde la derecha. Un bloque vacío no aporta letras, pero conserva su posición. Para comparar letras se ignoran los separadores y se cuentan las repeticiones. Se analizan por separado clásica y sofit.

## Cómo se generan los 16 primos

El punto de partida es **000 | 823 | 251 | 199**. Los bloques, de izquierda a derecha, representan miles de millones, millones, miles y unidades. Se puede activar cualquier combinación de estas cuatro operaciones en cualquier orden. Las dos tav que representan 800 se quedan quietas.

Con cada una de las variables A, B, C y D igual a 0 o 1, el número completo es

```text
N = 823251199 + 5999994 A + 69969960 B + 99800100 C + 999999000 D
```

| Eje | Operación sobre las letras | Cambio en los cuatro bloques | Incremento del número |
|---|---|---|---:|
| A | Intercambiar ג (3) y ט (9) entre millones y unidades | 0, +6, 0, −6 | 5.999.994 |
| B | Rotar כ (20), נ (50) y צ (90) de modo que queden 90, 20 y 50 | 0, +70, −30, −40 | 69.969.960 |
| C | Pasar ק (100) de unidades a millones y ר (200) de miles a unidades | 0, +100, −200, +100 | 99.800.100 |
| D | Pasar א (1) de miles a miles de millones | +1, 0, −1, 0 | 999.999.000 |

Las cuatro operaciones usan conjuntos disjuntos de letras. Los valores de los bloques se mantienen entre 0 y 999. En cada una de las 16 combinaciones la suma de los cuatro bloques es 1.273. Los diez símbolos, con multiplicidad, son א, ג, ט, כ, נ, צ, ק, ר, ת, ת. Esta suma ignora el peso posicional de los bloques. Los enteros, en cambio, son todos distintos.

| A | B | C | D desactivado | D activado |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 823.251.199 | 1.823.250.199 |
| 1 | 0 | 0 | 829.251.193 | 1.829.250.193 |
| 0 | 1 | 0 | 893.221.159 | 1.893.220.159 |
| 1 | 1 | 0 | 899.221.153 | 1.899.220.153 |
| 0 | 0 | 1 | 923.051.299 | 1.923.050.299 |
| 1 | 0 | 1 | 929.051.293 | 1.929.050.293 |
| 0 | 1 | 1 | 993.021.259 | 1.993.020.259 |
| 1 | 1 | 1 | 999.021.253 | 1.999.020.253 |

Cada columna constituye un cubo de ocho primos. La diferencia entre los dos primos de cualquier fila es 999.999.000. La misma alef vale una unidad en el bloque que ocupa y cambia su contribución de 1.000 a 1.000.000.000. Esa operación agrega la cuarta decisión binaria.

Se verificó directamente cada entero por división hasta su raíz cuadrada entera inclusive. Todos son primos. La dimensión es combinatoria y cada eje representa una elección binaria. Las 16 combinaciones son diferentes. Las unidades de millones identifican A, las decenas de millones identifican B, las centenas de millones identifican C y el bloque de miles de millones identifica D. Para desactivar un eje se hace la operación inversa.

**Un control útil.** Al reordenar los bloques de la base, 823.199.251 conserva las diez letras y es compuesto, pues equivale a 7 × 117.599.893. Otra reordenación, 199.251.823, es prima y queda fuera del cubo por ser menor que el origen. La propiedad demostrada pertenece a estas cuatro operaciones. La familia de letras contiene tanto otros primos como números compuestos.

## ¿Qué pasa si cambia la álef?

### Sustituir la letra que se mueve

Se mantienen los ejes A, B y C. Para una letra de valor q entre 1 y 9, la base pasa a ser `823250199 + 1000q` y el paso D pasa a ser `999999000q`. Así se reemplaza la letra tanto en la salida como en la llegada. Los 16 vértices de cada ensayo conservan entre sí sus letras. La colección de letras cambia de un ensayo al siguiente.

| Letra móvil | Valor | Primos con D apagado | Primos con D encendido | Total sobre 16 |
|---|---:|---:|---:|---:|
| א | 1 | 8 | 8 | **16** |
| ב | 2 | 0 | 2 | 2 |
| ג | 3 | 0 | 0 | **0** |
| ד | 4 | 2 | 2 | 4 |
| ה | 5 | 0 | 1 | 1 |
| ו | 6 | 0 | 0 | 0 |
| ז | 7 | 1 | 0 | **1** |
| ח | 8 | 2 | 3 | 5 |
| ט | 9 | 0 | 0 | 0 |

**Guímel (ג).** La suma de bloques es 1.272 + 3 = 1.275. Como 1.000 deja resto 1 al dividirlo por 3, el número tiene el mismo resto que la suma. Los 16 son múltiplos de 3. El mismo argumento explica los ceros de ו y ט.

**Zayin (ז).** La suma es 1.279. Se evita el descarte por 3. Al probar los divisores, el único primo es 823.257.199. En esta familia concreta solo la álef conserva los 16 primos.

### Agregar una segunda álef

1. **Una en cada extremo de D.** Por ejemplo, `001 | 823 | 251 | 199`. Si una álef está en miles y otra en miles de millones, intercambiarlas deja intacto el número. Las 16 combinaciones dan **8 valores distintos y 0 primos**. Por ejemplo, 1.823.251.199 = 7 × 260.464.457. Se pierde un eje. Si se juntaran las dos en la misma posición de unidad, la escritura canónica del valor 2 sería ב.
2. **Una álef adicional fija en un bloque nuevo.** Sumar 10¹² a cada vértice mantiene cuatro ejes activos y conserva once letras, con dos álef. Da **4 primos de 16**. Son 1.000.823.251.199, 1.000.929.051.293, 1.001.823.250.199 y 1.001.829.250.193. Es un ejemplo puntual de trece cifras, fuera del censo de hasta diez cifras. El bloque agregado es fijo y no introduce una quinta decisión.

El [control de variantes](reproduccion/variantes.py) comprueba las multiplicidades, las aristas y la primalidad por división entera. Se ejecuta desde la raíz con `python3 -B investigacion/hipercubos/reproduccion/variantes.py`. Con `--csv` genera la [tabla de 176 combinaciones](reproduccion/variantes.csv), con un divisor propio y su cociente para cada compuesto. En el ensayo de dos extremos las filas con D apagado y encendido repiten el mismo valor, de modo que se pueden ver las ocho coincidencias.

## Qué contamos

Un [cubo de Hilbert aditivo](https://ems.press/journals/rmi/articles/13580) de dimensión cuatro tiene un origen y cuatro incrementos fijos. Para cada incremento se elige entre sumarlo o dejarlo afuera. Exigimos 16 sumas distintas y la misma colección de letras hebreas en las 16 escrituras. Los ejes se orientan hacia números mayores y se ordenan por incremento. No se cuenta de nuevo una permutación de los ejes. Se llama **movimiento fijo de letras** al cambio idéntico de cantidades por letra y por bloque en las ocho aristas paralelas a un eje.

| Alcance | Resultado del censo |
|---|---|
| Exactamente seis cifras, clásica, incluyendo compuestos | 19.180 hipercubos. 347.969 es el único con 12 primos, el máximo. Otros dos llegan a 11. |
| Hasta nueve cifras, clásica | Ningún 16/16. Hay 25 de 15/16, con 12 de nueve cifras uniformes y 13 que mezclan longitudes. |
| Hasta nueve cifras, sofit | Ningún 16/16 ni 15/16. Tres cubos de 14/16. |
| Diez cifras en los 16 vértices, clásica | Cinco de 16/16. Todos conservan las letras y los pasos numéricos. En cada uno hay al menos un eje que cambia qué letras mueve según la arista. |
| Al menos un vértice de diez cifras y otro de menos, clásica | Un único 16/16. Es el de 823.251.199 y tiene los cuatro movimientos de letras fijos. |

### Los seis resultados en notación clásica

| Menor vértice | Mayor vértice | Ejes con movimiento de letras fijo |
|---:|---:|---:|
| **823.251.199** | **1.999.020.253** | **4 de 4** |
| 1.003.445.939 | 9.933.445.001 | 2 de 4 |
| 1.152.397.693 | 3.292.791.157 | 2 de 4 |
| 1.323.797.569 | 9.797.323.561 | 0 de 4 |
| 3.301.465.949 | 5.809.143.761 | 2 de 4 |
| 7.459.908.259 | 9.459.508.657 | 0 de 4 |

El caso mixto tiene el menor vértice máximo de los seis. Según el censo, **1.999.020.253** es el primer límite superior inclusivo que admite un ejemplo. La unicidad se refiere a la condición de cuatro movimientos fijos en la notación clásica de enteros positivos menores que 10¹⁰. Si se exige igual cantidad de cifras en los 16 vértices, el caso mixto queda excluido y ninguno de los otros cinco cumple la condición estricta.

## Comprobaciones y alcance

Una criba generada desde cero reprodujo la lista de 50.847.534 primos del [catálogo de whyNot](../../data/primes_9d_halfgaps.bin.gz) por debajo de mil millones. Los primos 2 y 3 están implícitos en el formato. A partir de 3 se verificó cada salto almacenado en el archivo comprimido. Se recorrieron las dos notaciones, incluyendo las excepciones para 15 y 16 y los bloques vacíos. La extensión clásica de diez cifras examinó 404.204.977 primos adicionales de esa longitud. Se buscaron por separado los cubos que cruzan el umbral.

Agrupamos por cantidades de cada letra. Como 1.000 deja resto 1 módulo 999, todos los números de una misma bolsa tienen el mismo resto módulo 999. Para primos impares su diferencia es múltiplo de 1.998. Esto reduce el tamaño de la búsqueda sin redondear. Un cubo de 16 primos requiere ocho pares de primos para cada una de sus cuatro diferencias. Se descartan los pasos que no alcanzan ese mínimo. Desde cada origen se agregan copias trasladadas del conjunto parcial. Las copias deben ser disjuntas y permanecer en el grupo de primos. El procedimiento recorre todas las posibilidades porque cualquier cubo se puede orientar desde su mínimo.

Para la extensión de diez cifras se separan las centenas de las decenas y unidades. En clásica, cada centena se representa con cero, una o dos tav, más uno de los restos vacío, ק, ר o ש. La cantidad total de tav y las cantidades de cada resto determinan esa parte del inventario. Las demás letras se cuentan aparte. En la búsqueda mixta se admite un cuarto bloque vacío. Su valor se genera en orden creciente, y sumar las centenas de los otros tres bloques nunca cambia el cuarto. Por eso los extremos de la lista generada bastan para comprobar si hay valores a ambos lados del umbral de mil millones.

Se prueban terminaciones 1, 3, 7 y 9. Los únicos primos que ese filtro puede excluir son 2 y 5. En sus respectivos grupos, una única letra valdría 2 o 5 multiplicado por una potencia de mil. Solo la potencia cero produce un primo. Ninguno puede integrar un cubo de 16 primos con las mismas letras. También se excluyen grupos en los que todos los valores son múltiplos de 3 o de 37, pues a lo sumo uno de ellos podría ser primo.

Para los casos con al menos 13 primos, cada vértice compuesto impide usar como centro solo a él y a sus cuatro vecinos. Tres fallas excluyen como máximo 15 centros, así que queda por lo menos uno con sus cuatro vecinos primos. Se exploran desde él los pasos con ambos signos. Las esquinas restantes deben seguir compartiendo la misma colección de letras.

Los cubos de Hilbert en conjuntos de primos ya son objeto de [investigación matemática](https://arxiv.org/abs/2603.14654). La búsqueda bibliográfica inicial no identificó una publicación de este ejemplo concreto y sus reglas hebreas. Esto no establece prioridad científica. El resultado se puede reproducir y queda abierto a revisión independiente.

## Cómo reproducir el resultado

Los comandos se ejecutan desde la raíz del repositorio. La comprobación breve usa únicamente Python 3.9 o posterior. Dejá activadas las verificaciones de Python, sin la opción `-O`.

### Ejemplo de 16 primos

```sh
python3 investigacion/hipercubos/reproduccion/comprobar.py --ejemplo
```

El [verificador](reproduccion/comprobar.py) construye las 16 combinaciones y comprueba que los valores sean distintos, que todos sean primos y que se conserven las diez letras y la suma 1.273. Revisa los cuatro incrementos por bloques y sus 32 aristas. Esta ejecución establece la existencia del ejemplo y no depende de los CSV.

### Censo completo

```sh
python3 investigacion/hipercubos/reproducir.py
```

El [programa de reproducción](reproducir.py) necesita Python, un compilador `c++` con C++17, zlib y Node.js. Se probó con Python 3.9.6, Apple Clang 21 y Node.js 22.23.3. Genera los resultados de nuevo en una carpeta temporal, compara los archivos línea por línea sin depender del orden de las filas y se detiene ante diferencias. Los barridos corren de a uno, pueden llevar varios minutos y usan varios cientos de MB de memoria. Los archivos de referencia quedan intactos.

### Evidencia y programas

| Archivo | Qué permite revisar |
|---|---|
| [vertices-10.csv](reproduccion/vertices-10.csv) | Los 96 vértices de los seis casos completos, con las cuatro decisiones y las letras en cada bloque. Las primeras 16 filas de datos corresponden al ejemplo mixto. |
| [diez.txt](reproduccion/diez.txt) y [mixtos.txt](reproduccion/mixtos.txt) | Cada fila contiene el vértice mínimo y los cuatro pasos positivos crecientes. |
| [diez.cpp](reproduccion/diez.cpp), [mixtos.cpp](reproduccion/mixtos.cpp) y [conteos-10.txt](reproduccion/conteos-10.txt) | Enumeración de diez cifras y de longitudes mixtas. El conteo de primos en grupos mixtos se solapa con los otros universos y no se suma al total. |
| [buscar16.cpp](reproduccion/buscar16.cpp) y [resultados.txt](reproduccion/resultados.txt) | Búsqueda de 16/16 en clásica y sofit hasta nueve cifras, y contraste del catálogo. |
| [casi.cpp](reproduccion/casi.cpp) y [13-a-16.csv](reproduccion/13-a-16.csv) | Los casos con al menos 13 primos hasta nueve cifras, por notación. |
| [seis.py](reproduccion/seis.py) y [seis.csv](reproduccion/seis.csv) | Censo de seis cifras, incluyendo compuestos. |
| [contrastar.mjs](reproduccion/contrastar.mjs) y [verificacion.txt](reproduccion/verificacion.txt) | Revisión de las listas con el motor de whyNot y registro de controles. Para números de diez cifras, el programa convierte por separado el primer bloque y los otros tres. |

La repetición con estos programas verifica la reproducibilidad del cálculo original. El protocolo de revisión independiente propone construir otro enumerador antes de consultar los resultados.
