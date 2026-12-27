# Cuartetos simultáneos de una a quince letras y el primo que limita cada caso

**La progresión 3, 6, 9 se corta con cinco letras.** Queda una sola familia de doce cuartetos tras aplicar los filtros hasta el 17. El 19 la bloquea para cualquier cantidad de tav iniciales. El máximo modular baja a once cuartetos y hay nueve familias que alcanzan ese techo.

La regla combinatoria se aplica para cualquier longitud. En este informe se verifica el intervalo de una a quince letras. La [ley general](LEY.md) desarrolla el conteo de bases y el crecimiento del techo.

## Qué estamos contando

Fijamos un único prefijo de $k\ge1$ copias de ת, cada una de valor 400. Elegimos exactamente $L$ letras finales del alfabeto de 22 valores. Se permiten letras repetidas y más copias de ת. La letra que elige entre 1, 3, 7 y 9 **cuenta dentro de las $L$ letras**.

Una base $b$ es una decena no negativa tal que $b+1,b+3,b+7,b+9$ son sumas de $L$ letras. La familia reúne bases distintas para el mismo $k$. Sus candidatos son

$$400k+b+r,\qquad r\in\{1,3,7,9\}.$$

Una familia es **admisible** si para cada primo hay algún resto de $k$ que permite evitar todos sus múltiplos. El teorema chino del resto reúne las condiciones de cualquier lista finita de primos. Eso deja abierta la cuestión de si existe un mismo $k$ que haga primos todos los candidatos.

El **techo modular** es la cantidad máxima de cuartetos en una familia admisible. Por ejemplo, con tres letras hay un techo de seis y se han [verificado cuatro cuartetos simultáneos](../tres-letras/INFORME.md). Con dos letras el techo de tres [sí se alcanzó](../doce-primos/INFORME.md). La tabla siguiente clasifica configuraciones de bases, sin contar distintas escrituras de una misma suma, traslaciones del prefijo ni permutaciones de las filas.

## Resultados

El **último primo** es el último que reduce el máximo al aplicar los filtros en orden creciente. Es **indispensable** cuando quitarlo, conservando todos los demás, admite al menos un cuarteto más.

| Letras $L$ | Bases | Techo de cuartetos | Posiciones | Familias en el techo | Último primo | ¿Indispensable? |
|---:|---:|---:|---:|---:|---:|:---:|
| 1 | 1 | 1 | 4 | 1 | — | — |
| 2 | 13 | 3 | 12 | 3 | 7 | Sí |
| 3 | 53 | 6 | 24 | 28 | 13 | Sí |
| 4 | 93 | 9 | 36 | 5 | 13 | Sí |
| 5 | 133 | 11 | 44 | 9 | 19 | Sí |
| 6 | 173 | 13 | 52 | 1 | 19 | Sí |
| 7 | 213 | 14 | 56 | 18 | 19 | Sí |
| 8 | 253 | 16 | 64 | 15 | 19 | Sí |
| 9 | 293 | 18 | 72 | 9 | 19 | Sí |
| 10 | 333 | 19 | 76 | 31 | 23 | Sí |
| 11 | 373 | 22 | 88 | 1 | 23 | No |
| 12 | 412 | 22 | 88 | 69 | 29 | Sí |
| 13 | 452 | 23 | 92 | 127 | 31 | No |
| 14 | 492 | 25 | 100 | 17 | 37 | Sí |
| 15 | 532 | 27 | 108 | 1 | 29 | Sí |

[Resumen con todos los primos indispensables](resumen.csv) · [Cada filtro, con los máximos antes y después](recorrido.csv) · [Las 335 familias máximas](familias.csv)

Una letra más puede dejar intacto el techo y cambiar mucho la cantidad de maneras de alcanzarlo. De once a doce letras, el máximo se mantiene en 22 cuartetos, pero se pasa de una familia admisible a 69. El último primo tampoco tiene por qué crecer. Al pasar de catorce a quince letras retrocede de 37 a 29.

## Qué hace el 19 con cinco letras

| Primos aplicados en orden | Bases que pueden convivir como máximo | Familias de ese tamaño |
|---|---:|---:|
| Sin filtros | 133 | 1 |
| Hasta 3 | 45 | 1 |
| Hasta 7 | 21 | 1 |
| Hasta 11 | 15 | 2 |
| Hasta 13 | 12 | 12 |
| Hasta 17 | 12 | 1 |
| Hasta 19 | 11 | 9 |

Las doce bases de la única familia que superó los filtros hasta 17 son

```text
40  130  340  460  640  670  880  970  1060  1270  1300  1600
```

Al sumar 1, 3, 7 y 9 se obtienen 48 posiciones. Sus restos al dividir por 19 cubren todos los valores de 0 a 18. Sumar $400k$ a las 48 posiciones desplaza el conjunto de restos y sigue dejando un cero. Como los números son mayores que 19, ese múltiplo es compuesto.

El [control de los 48 desplazamientos](ruptura_19.csv) muestra que el 19 es el único primo que impide esta familia. Al omitirlo se pueden conservar los doce cuartetos a nivel modular. El 17 también resulta indispensable para sostener el techo de once. Al omitirlo, **otra** familia de doce supera los demás filtros, incluido el 19. Se pueden consultar ambas en las [pruebas de omisión](omisiones.csv).

## Cuándo un primo puede sustituir a otro

- **Con once letras**, tras el filtro de 19 queda una sola familia de 23 cuartetos. Cubre todos los restos tanto módulo 23 como módulo 29. El 23 la elimina primero. Si se lo quita, el 29 sigue imponiendo el techo de 22.
- **Con trece letras**, tras el filtro de 29 queda una sola familia de 24 cuartetos. La bloquean el 31 y el 37. Cualquiera de los dos alcanza para eliminarla.

El orden de los filtros atribuye una caída al primer primo que la produce. La prueba de omisión determina si el resultado final depende de ese primo.

## Cómo se verifica el máximo

1. El programa construye todas las sumas posibles de $L$ letras por adición sucesiva y contrasta las bases con la fórmula de la [ley general](LEY.md).
2. Se descartan 2 y 5 como posibles obstrucciones porque los cuatro finales son coprimos con 10. Para cada otro primo $p$, variar $k$ permite que $-400k$ recorra todas las clases módulo $p$. Cada elección elimina las bases que tengan algún $b+r$ en esa clase.
3. Para buscar $t$ cuartetos, se intersectan los conjuntos de bases que sobreviven a cada elección. Basta ensayar los primos $p\le4t$, ya que $4t$ posiciones no cubren los restos de un primo mayor. Si quedan más de $t$ bases al terminar, se eligen $t$ de ellas. El programa busca el mayor $t$ por búsqueda binaria, pues cualquier subconjunto de una familia admisible sigue siendo admisible.
4. Con el máximo $h$ ya calculado, se repite el recorrido para contar todas las familias máximas. Se eliminan estados repetidos y conjuntos de menos de $h$ bases. Si una opción conserva un conjunto entero, las demás opciones sobre ese conjunto solo pueden dar subconjuntos y se pueden omitir. Todas las restricciones posteriores actúan por intersección, así que una familia máxima sigue representada en la rama conservada. Se comprueban los restos de cada familia final de manera directa.
5. Para la prueba de omisión se exige $h+1$ y se retira un solo primo por vez. Cada respuesta afirmativa incluye una familia testigo. Omitir primos posteriores al último descenso no puede aumentar el máximo, pues los filtros previos ya lo fijaron. Los dos casos de sustitución descritos arriba también se verifican directamente.

En las quince filas el filtro que establece la cota superior usa primos menores que 401. Todos los candidatos son al menos 401, lo que excluye que un múltiplo descartado sea el propio primo. Este detalle se debe revisar si se amplía el intervalo del censo.

## Reproducción

Desde la raíz del proyecto, con Python 3.9 o posterior, sin dependencias externas. El [verificador](verificar_ley.py) recalcula los resultados y compara los cinco CSV byte a byte. La opción `--generar` los reemplaza por los resultados del cálculo.

```sh
python3 -B investigacion/ley-cuartetos/verificar_ley.py
```
