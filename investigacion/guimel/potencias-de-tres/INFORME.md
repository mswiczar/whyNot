# Guímel en base tres. Buscar un primo que sea fácil de demostrar

[Enunciado, demostración y certificado reproducible](DEMOSTRACION.md)

**Resultado.** Para encontrar algún primo certificado de 299 cifras de la forma $400q+3$, ensayamos elegir una subfamilia en la que $N-1$ es múltiplo de una gran potencia de 3. En 24 tramos el tiempo mediano hasta el primo demostrado bajó de 835,59 a 8,54 ms. La búsqueda hasta el candidato probable tardó 6,17 y 8,32 ms, respectivamente. La ventaja medida está en la certificación. Si se pide el primo inmediatamente siguiente de la columna, la subfamilia omite posiciones y no sirve para esa tarea.

## Cómo representarlo

La identidad $3^{20}=3.486.784.401$ termina con resto 1 al dividir por 400. Para $t$ entero positivo y $u$ entero no negativo elegimos

$$F=3^{20t},\qquad K=400u+2<F,\qquad N=K F+1.$$

En base tres se escribe $K$ seguido de $20t-1$ ceros y un 1. Al volver a las 22 letras, $N$ conserva exactamente la forma del [ensayo de guímel](../INFORME.md). Se obtiene una pila de tav y una sola guímel porque

$$N=400\left(uF+\frac{F-1}{200}\right)+3.$$

La búsqueda usa multiplicación y potencias para elegir números. La escritura en letras sigue siendo una suma. El ejemplo $u=14$ y $t=1$ da $5602×3^{20}+1=19.532.966.214.403$, primo con testigo 2.

## Un ejemplo de 1.000 cifras

**$N=4.151.602×3^{2080}+1$**, con $u=10.379$, $t=104$ y testigo $a=3$. [Leer todas las cifras](guimel-1000.txt).

Con el exponente fijado en 2080 y empezando en $10^{999}$, apareció en la posición 703 de esta progresión, contando desde 1. El control posterior verificó que los 702 términos anteriores fallan la condición necesaria de Fermat en base 2. Encontrar el candidato tomó 598,17 ms y certificarlo con Pocklington otros 8,86 ms. Es una medición individual, separada del experimento de 299 cifras. No se investigó prioridad histórica del primo.

## Continuación a 5.000 cifras

**$N=206\,512\,802\cdot3^{10460}+1$**, con $u=516.282$, $t=523$ y testigo $a=7$. [Entero completo](guimel-5000.txt) · [Certificado y condiciones](certificado-5000.json) · [Prueba](DEMOSTRACION.md).

Desde $10^{4999}$ y con el exponente fijado, el primer coeficiente admisible corresponde a $u=512.408$. La búsqueda encontró el primo en la posición 3.875. Tardó 71,40 s hasta el candidato y 1,90 s adicionales hasta el certificado. La comprobación posterior repitió las dos condiciones de Pocklington con enteros de Python, sin FLINT.

Es una corrida exploratoria con cuatro procesos, criba hasta 100.000 y 732 consultas de primo probable, incluidas las del último lote paralelo. Los tiempos no incluyen la auditoría ni el cierre de los procesos. Este ensayo no estima una aceleración a 5.000 cifras. Cambian el tamaño y los recursos frente a las mediciones anteriores. No se auditó por separado cada descarte de esta extensión ni se estudió si el primo era inédito.

### Por qué es una prueba

Usamos el [teorema 1.3 de Grau, Oller-Marcén y Sadornil](https://www.unioviedo.es/grau/ARTICULOS%20PUBLICADOS/articulo42.pdf#page=1), que enuncia el criterio clásico de Pocklington para $N=Kp^e+1$ con $K<p^e$. Aquí $p=3$. Basta comprobar para el mismo testigo

$$a^{N-1}\equiv 1\pmod N,\qquad \gcd(a^{(N-1)/3}-1,N)=1.$$

Para cada primo que divide a $N$, el orden de $a$ divide $N-1$ pero no $(N-1)/3$. Ese orden contiene toda la potencia de 3 de $N-1$, al menos $F$, y divide al primo menos uno. Así, cada divisor primo sería mayor que $F>\sqrt N$. Esto descarta que $N$ sea compuesto. La construcción pertenece a una familia clásica de primos de forma especial.

## Comparación local

Se eligieron 24 inicios $B_i=(25+9i)10^{298}/25$ para $i=1,\ldots,24$, sin incluir el comienzo del ensayo piloto $10^{298}$. Desde cada inicio se tomó el primer término mayor o igual y se avanzó dentro de cada progresión. Se rotaron los seis órdenes de ejecución. La columna «control» mantiene el mismo resto que la familia especial al dividir por 3 y por 400. Todas las series usan la misma criba por índices hasta 10.000, lotes de 4096 posiciones y el mismo filtro de primo probable de FLINT.

| Serie y prueba final | Posiciones, mediana | Hasta el probable | Prueba final | Total mediano |
|---|---:|---:|---:|---:|
| $400q+3$, FLINT | 226 | 6,174 ms | 825,940 ms | 835,594 ms |
| $1200q+403$, FLINT | 137 | 5,177 ms | 831,347 ms | 838,941 ms |
| $(400u+2)3^{600}+1$, FLINT | 212,5 | 8,322 ms | 3,396 ms | 12,059 ms |
| Mismos 24 candidatos especiales, Pocklington | 212,5 | 8,322 ms | 0,142 ms | 8,539 ms |

Las medianas se calculan por columna. La tercera y cuarta fila comparten la misma búsqueda. Cada total incluye una sola prueba final. La comparación entre los primeros dos recorridos y el especial cambia la progresión y, por tanto, los números. La comparación entre las últimas dos filas mantiene idénticos los candidatos y cambia solo la prueba final. El cociente de las medianas de certificación sobre esos candidatos fue 23,9. En los 24 casos se ensayó Pocklington antes que FLINT.

- La subfamilia con Pocklington ganó los 24 tramos en tiempo total frente a la columna ordinaria. En tiempo hasta el probable ganó 12 y perdió 12. La razón entre las medianas totales fue 97,85. Usando FLINT para ambas pruebas finales fue 69,29.
- Los números especiales también pueden ser fáciles para el propio [verificador de FLINT](https://github.com/flintlib/flint/blob/main/doc/src/algorithms/number-theory/primality-proving.md), que ya utiliza criterios basados en $N-1$ o $N+1$. No se atribuye la ventaja a las letras hebreas.
- Para cada exponente fijo la separación especial es $400F$, frente a 400 en la columna ordinaria. Las ventanas están emparejadas por inicio y cantidad de cifras, no por distancia recorrida. Son 24 inicios deterministas y una ejecución por serie e inicio. No se estima una aceleración universal.
- Entorno local macOS arm64, Python 3.12.16, python-flint 0.9.0 y FLINT 3.6.0. Se excluyó la preparación común de la tabla de primos pequeños, que tomó 0,164 ms una sola vez. Se incluyeron la preparación específica de cada progresión y el tamiz de cada tramo. No se cronometra la carga de bibliotecas ni la auditoría. Los tiempos no son una comparación directa con las ejecuciones anteriores del proyecto.

## Archivos y reproducción

En [resultados.csv](resultados.csv) los enteros largos deben leerse como texto. El [verificador](verificar.py) comprueba por separado las dos condiciones con enteros de Python para los 25 resultados de forma especial del CSV y el ejemplo de 5.000 cifras. El [ensayo](ensayo.py) valida los resultados de las tres familias del CSV con FLINT. La opción de auditoría recorrió sin criba las 17.793 posiciones anteriores de esas 73 filas, incluidas las repeticiones entre series, y todas fallaron Fermat en base 2.

Desde esta carpeta, para comprobar los certificados sin dependencias externas, ejecutá

```sh
python3 -B verificar.py
```

Para reproducir la búsqueda y los descartes, con python-flint en la versión del [proyecto](../ensayo-01/requirements.txt), ejecutá

```sh
python3 -B verificar.py --anteriores
python3 -B ensayo.py nueva-corrida.csv
python3 -B extender.py 5000 nueva-extension.json
```

El [programa de la extensión](extender.py) vuelve a buscar y guarda la expresión corta en el JSON. Los tiempos varían al repetirlo. La búsqueda se detiene explícitamente si se agotan las ventanas o si las bases ensayadas no dan un certificado. Un caso inconcluso no se registra como compuesto.
