# Doce primos con dos letras después de las tav

**Las tres familias alcanzan el máximo de tres cuartetos simultáneos.** Al recorrer desde 1 hasta 20.000.000.000.000 de letras ת iniciales inclusive, dos programas encontraron exactamente los mismos siete casos. Una tercera comprobación confirmó por división exacta los 84 primos distintos.

| Letras base | Valores | Primer k | Casos en el intervalo |
|---|---|---:|---:|
| ס · צ · ש | 60, 90, 300 | **3.925.939.957.153** | 2 |
| י · ק · ת | 10, 100, 400 | 5.557.512.865.968 | 4 |
| ע · ק · ת | 70, 100, 400 | 16.760.051.464.752 | 1 |

[Los 84 primos agrupados por caso](PRIMOS.md) · [Siete posiciones](casos.csv) · [Todos los números y sus letras](todos_los_primos.csv)

## El primer caso, paso a paso

Se empieza con k = 3.925.939.957.153 copias de ת. Su valor es 400k = 1.570.375.982.861.200. Se agrega una de las letras ס, צ o ש y por último una entre א, ג, ז y ט. Con el mismo prefijo hay tres elecciones para la primera letra y cuatro para la segunda.

- Al sumar 60 y uno de los finales 1, 3, 7, 9, el primer cuarteto empieza en **1.570.375.982.861.261**.
- Al sumar 90 y esos mismos finales, el segundo empieza en **1.570.375.982.861.291**.
- Al sumar 300 y los cuatro finales, el tercero empieza en **1.570.375.982.861.501**.

En cada grupo los otros tres primos se obtienen sumando 2, 6 y 8 al primero. La palabra simultáneos se refiere al mismo k. Entre cuartetos puede haber otros primos.

## Por qué tres es el máximo en esta construcción

Tomamos las 22 letras de valores 1 a 9, 10 a 90 de diez en diez, y 100 a 400 de cien en cien. Las dos letras finales se suman. Admitimos repetición y contamos una sola vez cada suma. De las 55 sumas distintas que evitan 2 y 5, tres son 3, 7 y 9. Las otras 52 forman los 13 grupos completos de la forma b + {1, 3, 7, 9} con b en 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300 o 400. El programa de consolidación obtiene las bases directamente de todas las parejas de letras.

Para que los cuatro valores 400k + b + r sean primos, ninguno puede ser múltiplo de 3 o 7, porque todos son mayores que esos divisores. Como 400 deja resto 1 tanto módulo 3 como módulo 7, se necesita que k + b deje resto 1 módulo 3 y alguno de 1, 2 o 3 módulo 7. Eso equivale a los restos 1, 10 o 16 módulo 21. Al cruzar esta regla con las 13 bases, la [tabla de las 21 clases](modulo21.csv) deja a lo sumo tres grupos.

| Resto de k módulo 21 | Únicas ternas que sobreviven |
|---:|---|
| 0 | 10, 100, 400 |
| 4 | 60, 90, 300 |
| 15 | 70, 100, 400 |

En cualquier otro resto quedan una o dos bases. Así se descarta matemáticamente un cuarto cuarteto de esta forma. Los siete ejemplos demuestran que el máximo se alcanza. El límite se refiere a estos grupos completos, sin limitar el total de primos individuales que puede dar un prefijo.

Aquí k cuenta las tav iniciales y se permite que la primera letra añadida sea también ת. Por eso 400k + 400 + r equivale a 400(k + 1) + r. Si se exige que ninguna de las dos letras finales sea otra ת, solo queda la combinación 60, 90 y 300. Los casos 1 y 7 siguen siendo válidos, incluido el primero de todos.

## Cómo se aprovechó la simetría

Cada grupo tiene centro C = 400k + b + 5 y extremos C ± 2 y C ± 4. Se puede marcar todo un grupo en cuanto C módulo p coincida con alguno de esos cuatro desplazamientos reducidos módulo p. Los centros de las bases 90 y 300, además, difieren en 210 y comparten las pruebas por 2, 3, 5 y 7.

En el segundo programa se usó una idea adicional. Sea N el mayor de los doce números y sean d las doce distancias de los números a N. Por cada divisor p, basta calcular **un resto para el grupo entero**. Si N módulo p coincide con algún d módulo p, entonces p divide N − d. A partir de 401 todas las distancias son menores que p y se puede consultar una tabla con el resto directamente. Esto aplica también a grupos que carecen de un único centro de reflexión.

## Controles de exactitud

1. [Búsqueda por centros](buscar.cpp). Se forman las clases válidas para los primos hasta 29. El período es 646.969.323 y quedan 185.640, 142.560 y 176.256 clases, respectivamente, en el orden de los restos 0, 4 y 15. El programa trabaja en bloques de 64 períodos, descarta múltiplos hasta 397 y usa el pequeño teorema de Fermat en base 2 para rechazar compuestos. Cada grupo que supera el filtro se verifica por división hasta la raíz. Cada bloque se completa antes de elegir su mínimo.
2. [Criba por columnas](contraste.cpp). Recorre otro período de 22.309.287, calculado a partir de los primos hasta 23. Marca los múltiplos en cada progresión y comprueba los candidatos restantes por divisibilidad hasta la raíz del mayor. Esta segunda enumeración prescinde del filtro de Fermat. Los dos métodos dieron el mismo número de candidatos por familia después de filtrar hasta 397, con 19.670.063 en total. También coincidieron en las siete ubicaciones exactas.
3. [División directa](verificar12.cpp). Para cada entero se probaron 2 y 3, y todos los divisores de la forma 6m ± 1 desde 5 hasta su raíz cuadrada entera. Esto cubre todos los divisores primos posibles. Se verificaron los 84 enteros sin usar las tablas de los buscadores.
4. [Consolidación](consolidar.py). Controla la cobertura sin huecos ni solapamientos, las 21 clases, la igualdad de las soluciones y las pruebas de los mínimos. Para cada familia se repitió la búsqueda hasta justo antes de la primera solución y la segunda criba hasta esa solución inclusive. Los resultados están en [el resumen](resumen.txt) y [el desglose](familias.csv).

Las cifras son un censo exacto computacional dentro del límite elegido. No establecen cuántos casos hay fuera de él, ni que sean infinitos o inéditos en la literatura. Las tres familias de letras definen el problema. No se comparó la velocidad con todos los algoritmos de búsqueda de primos.

## Reproducción

En una copia descomprimida usar Python 3.9 o posterior, un compilador C++17 compatible con enteros de 128 bits y un entorno de 64 bits. Se usaron Python 3.9.6 y Apple Clang 21 sobre arm64. Se ejecutó la orden completa en una copia limpia y todos los CSV coincidieron byte por byte. La orden vuelve a generar los CSV y los registros de ejecución. El documento con los números formateados se entrega como copia de consulta.

```sh
sh reproducir.sh
```

Los archivos busqueda, continuacion, antes, contraste y barrido con sufijos 1, 2 y 3 corresponden respectivamente a las bases (10, 100, 400), (60, 90, 300) y (70, 100, 400). Los tiempos de los registros dependen del equipo y de la carga.
