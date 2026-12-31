# ¿Alguna columna de 613 permite certificar antes un primo de 5.000 cifras?

**El resto 7 fue más rápido en promedio en los seis cortes de reserva**, con **27,76 s** por primo certificado frente a **38,09 s** para el resto 1. Cada columna ganó tres cortes. El intervalo de la razón de tiempos permite tanto una ventaja como una desventaja. El ensayo señala un candidato para repetir la comparación y deja abierta una mejora reproducible.

## La comparación

Tomamos como referencia el resto 1, donde en el [ensayo anterior](../tablas-400-1495/INFORME.md#el-tercer-ancho-613) encontramos un primo de 5.000 cifras. Elegimos antes de medir los restos 3, 7 y 301 como alternativas. Los valores corresponden a guímel, záyin y shin más álef. En esta prueba son **restos al dividir por 613**.

Comparamos el primer primo de cada columna después del mismo corte numérico. Las cuatro columnas se prueban en un corte exploratorio. La alternativa más rápida de ese corte se compara con el resto 1 en seis cortes inéditos. El resultado exploratorio sirve para elegir una finalista. La comprobación de velocidad se hace por separado sobre la reserva.

Se usaron ocho procesos, un filtro de probable primo de FLINT y un certificado de Pocklington. La criba usa primos hasta un millón. Este límite difiere de la búsqueda previa de la columna 1, por lo que el tiempo de esa búsqueda anterior queda como antecedente. Los controles comparables son las búsquedas de resto 1 del propio banco. [Plan](PLAN.md) · [Tiempos por corte](busquedas.csv)

## Cómo se elige una columna

Fijamos $F=3^{10460}$, de modo que $2F\equiv127\pmod{613}$. El inverso de 127 módulo 613 es 251. Para elegir un resto $r$, usamos

$$a_r=(251(r-1))\bmod613,\qquad
N_r(u)=(1226u+2a_r)F+1.$$

Al reemplazar $r$ por 1 se obtiene $a_1=0$ y se recupera $N=1226uF+1$. En cualquiera de las columnas, aumentar $u$ en uno suma exactamente $1226F$ al entero. El criterio de Pocklington usa la misma potencia $F$, que divide a $N-1$ y supera a $\sqrt N$ en todas las ventanas del banco. El resto 1 hace que también conozcamos el divisor 613 de $N-1$. La potencia $F$ sola ya alcanza para la prueba en todos los casos.

## Qué cambia en el filtro

Para un primo pequeño $p$ distinto de 2, 3 y 613, hay un solo resto de $u$ que hace a $N_r(u)$ divisible por $p$. Está dado por

$$u\equiv\bigl(-(2F)^{-1}-a_r\bigr) \cdot 613^{-1}\pmod p.$$

Si cambiamos de $r$ a $s$, las marcas de cada $p$ se desplazan por $(a_r-a_s)613^{-1}$ módulo $p$. Para un conjunto finito de divisores de la criba, el teorema chino del resto permite hacer todos esos desplazamientos con una sola traslación cíclica sobre el período completo. Así, **todas las columnas no nulas tienen la misma fracción de supervivientes sobre un período completo**. En una ventana corta pueden quedar distintas cantidades, en otro orden y con distinto primer primo.

Se comprobó esta cuenta en las 612 columnas usando los divisores 5, 7, 11, 13 y 17. En cada período de 85.085 índices $u$ quedaron 46.080 candidatos. Esa simetría es del filtro. La prueba empírica mide el tiempo real de llegar a un primo y certificarlo.

## Qué se incluye en el tiempo

Por búsqueda se midieron la preparación de las reglas del corte, el marcado, las pruebas de candidato probable y el certificado. El filtro se ejecutó por lotes paralelos. El conteo de pruebas incluye todo el último lote, aunque el primer primo aparezca antes del final de ese lote. Se midieron una vez los inversos compartidos y el arranque de los ocho procesos. El escenario frío suma ese mismo costo a cada búsqueda y el escenario de tanda lo divide entre seis.

Los resultados de una primera ejecución se descartaron al detectar una traslación incorrecta de fase. Se corrigió el inverso y se cotejaron, por división directa, todas las reglas del primer corte para los cuatro restos. La medición volvió a comenzar con los mismos cortes y el criterio de selección fijado en el plan. Los CSV de este directorio contienen la ejecución corregida.

## Exploración

| Resto módulo 613 | Posición del primo | Pruebas de candidato probable | Tiempo de búsqueda y certificado |
|---:|---:|---:|---:|
| 1 | 2.488 | 304 | 22,521 s |
| 3 | 3.833 | 484 | 38,426 s |
| 7 | 2.468 | 304 | 18,006 s |
| 301 | 11.113 | 1.354 | 88,472 s |

El resto 7 pasó a la reserva. En este corte, los restos 7 y 1 requirieron exactamente la misma cantidad de pruebas, pese a la diferencia de tiempo. La columna 301 requirió más pruebas porque su primer primo apareció bastante más lejos del corte.

## Seis cortes nuevos

| Corte | Resto 1, pruebas | Resto 7, pruebas | Resto 1, segundos | Resto 7, segundos |
|---:|---:|---:|---:|---:|
| 1 | 160 | 336 | 13,58 | 27,35 |
| 2 | 176 | 320 | 15,16 | 25,76 |
| 3 | 758 | 447 | 59,79 | 35,60 |
| 4 | 256 | 462 | 20,47 | 36,28 |
| 5 | 674 | 128 | 54,45 | 12,38 |
| 6 | 712 | 352 | 65,08 | 29,17 |
| **Promedio** | **456,00** | **340,83** | **38,09** | **27,76** |

Todos los cortes llegaron a un primo. Las medianas fueron 37,46 s para 1 y 28,26 s para 7. El promedio de 7 bajó **27,1 %** en esta muestra. La razón de medias $T_1/T_7$ fue **1,372**, con un intervalo emparejado del 95 % de **[0,758 a 2,234]**. Se calcularon 10.000 remuestreos de los seis cortes completos. La prueba bilateral exacta de signos dio $p=1$ al quedar tres victorias por columna. Por lo tanto, el resultado no cumple el criterio de ventaja reproducible del plan.

Como comprobación de sensibilidad, el corte que más favoreció a 7 fue el quinto, con una diferencia de 42,07 s. Al quitarlo, las medias pasan a 34,82 s para 1 y 30,83 s para 7. El resto 7 conserva el promedio menor en ese cálculo, con una distancia más reducida. [Resultados emparejados](pares.csv)

El primo del resto 7 en el quinto corte es $1.588.042.038\cdot3^{10460}+1$. Tiene 5.000 cifras y se certificó con el testigo 5. Los 12,38 s de ese corte se midieron con la preparación común ya realizada. [Expansión decimal completa](primo-resto-7-5000.txt) · [Certificado del corte 5, resto 7](certificados.csv)

| Escenario | Resto 1 | Resto 7 |
|---|---:|---:|
| Preparar las reglas del corte, buscar y certificar | 38,09 s | 27,76 s |
| Imputar toda la preparación común a cada búsqueda | 38,44 s | 28,10 s |
| Repartir la preparación común entre seis búsquedas | 38,15 s | 27,82 s |

La preparación común sumó 0,346 s. El certificado mismo promedió 0,539 s con resto 1 y 0,433 s con resto 7. La diferencia principal en las medias provino de cuántos candidatos se probaron antes del primer éxito en cada corte. Un resto distinto cambia los enteros que visitamos, incluso cuando el intervalo y el filtro son comparables. Los resultados de esta prueba cubren cuatro restos en exploración y dos en reserva.

## Verificar y repetir

El [programa de análisis](analizar.py) vuelve a construir la máscara por división directa en $N$, coteja los recuentos de los lotes y comprueba los testigos con enteros de Python. Esa auditoría corre fuera del reloj del banco. No repite todas las pruebas de probable primo de los supervivientes descartados. Los 16 enteros certificados se pueden reconstruir con sus coeficientes y exponentes. [Certificados](certificados.csv) · [Resumen de tiempos](resumen.csv)

El banco corrió en macOS arm64, con Python 3.12.16, python-flint 0.9.0 y FLINT 3.6.0. Para repetirlo, usá una copia de esta carpeta al mismo nivel y conservá las carpetas hermanas de los ensayos anteriores. El banco abre archivos de salida nuevos y el análisis regenera las tablas derivadas.

~~~sh
python3 -B banco.py
python3 -B analizar.py
~~~
