# ¿Se mantiene el ahorro de la criba a 1.000 y 5.000 cifras?

En las 96 búsquedas nuevas de **1.000 cifras**, reutilizar los restos redujo la preparación de reglas de **14,04 a 0,72 ms** por consulta. Los candidatos que llegaron al certificador fueron idénticos. El costo completo estimado en frío fue de **995,48 ms** al recalcular y **996,91 ms** al reutilizar. Al repartir la preparación entre ocho búsquedas, los promedios pasaron de **993,61 a 987,87 ms**. El intervalo del 95 % incluye la igualdad en ambas comparaciones.

## La regla, paso a paso

1. Se fija $F=3^e$ y se genera la lista $N_j=2jF+1$. Con $F=9$ aparecen 19, 37, 55, 73 y 91 al comenzar en $j=1$.
2. Para cada primo chico $p$ que no divide a $2F$, resolvemos $2Fj+1\equiv0\pmod p$. En el ejemplo, $p=5$ tacha $j=3,8,13,\ldots$, porque corresponden a 55, 145, 235 y otros múltiplos de 5. Al cambiar el punto de partida, el mismo patrón se traslada.
3. Se recorren los sobrevivientes en orden. La potencia conocida $F$ divide a $N-1$. Como elegimos $N<F^2$, el criterio clásico de Pocklington permite probar la primalidad con un testigo que satisface dos condiciones comprobables.
4. Se mide la búsqueda hasta que se cumplen las condiciones del certificado. El siguiente primo de esta lista es el siguiente de la progresión elegida. La lista puede saltar primos ordinarios entre dos candidatos.

En la criba hasta 65.536 hay 6.542 primos pequeños. Los casos 2 y 3 se resuelven por construcción. Quedan **6.540 clases de descarte** que se pueden guardar. Con 96 búsquedas y 12 preparaciones, como se hizo en la réplica, el número de inversos bajó de 627.840 a 78.480. Con una sola preparación para esas 96 búsquedas corresponderían 6.540. El número de candidatos que necesitan una prueba de primalidad sigue igual. [Demostración, ejemplo y amortización](TEORIA.md)

## Réplica de 1.000 cifras

Usamos $F=3^{2040}$, un solo proceso, la criba hasta 65.536 y bloques de 800. Se buscaron los mismos primos en las dos variantes, con dos búsquedas cronometradas por ventana, en orden alternado. No se reutilizó ninguna respuesta de primalidad. La tabla y las fases se prepararon por separado para cada variante, una vez antes de cada región de ocho consultas. Para estimar el arranque en frío se suma ese costo a cada consulta. La columna de tanda lo cuenta una sola vez por región.

| Escenario | Recalcular reglas | Reutilizar reglas | Razón recalcular/reutilizar, IC 95 % |
|---|---:|---:|---:|
| Desde la criba ya preparada | 993,34 ms | 986,57 ms | 1,007 [0,975 a 1,046] |
| Una búsqueda con preparación incluida | 995,48 ms | 996,91 ms | 0,999 [0,967 a 1,036] |
| Tanda completa de ocho, por primo | 993,61 ms | 987,87 ms | 1,006 [0,974 a 1,045] |

Los intervalos usan 10.000 remuestreos de las 12 regiones emparejadas. En promedio, las dos variantes evaluaron **110,44 candidatos** por primo. El tiempo medio del certificado final fue de 14,94 y 14,54 ms, respectivamente. El trabajo con los candidatos dominó el tiempo total. Guardar las reglas ganó 60 de 96 comparaciones de búsqueda con la criba ya preparada. Esa cifra es compatible con una diferencia de tiempo pequeña. [Tiempos por ventana](mil.csv) · [Etapas](etapas-mil.csv) · [Comparación](comparacion-mil.csv)

## Cuatro ventanas de 5.000 cifras

Usamos $F=3^{10460}$ y seis procesos para las pruebas de probable primo de FLINT. Los dos métodos ejecutaron su propia criba de cada bloque. Se comprobó que entregaran la misma lista ordenada antes de mandarla a probar una sola vez. Los candidatos probables se certificaron con Pocklington. El costo del certificado se contabiliza en ambas variantes. Los tiempos completos de esta tabla se reconstruyen sumando la preparación y la criba propias a los tiempos medidos de las pruebas compartidas. Son costos por etapas de las cuatro ventanas, con arranque de procesos incluido de acuerdo con cada escenario.

| Medida media | Recalcular reglas | Reutilizar reglas |
|---|---:|---:|
| Preparar la tabla y, cuando corresponde, los restos | 1,77 ms | 26,94 ms |
| Adaptar o calcular las reglas por búsqueda | 43,77 ms | 0,48 ms |
| Cribar los bloques por búsqueda | 1,83 ms | 1,86 ms |
| Pruebas comunes por búsqueda | 47.610,19 ms | 47.610,19 ms |
| Certificado por búsqueda | 406,41 ms | 406,41 ms |
| Tiempo en frío estimado | 48.255,85 ms | 48.237,76 ms |
| Tiempo por primo en la tanda de cuatro | 48.110,62 ms | 48.073,65 ms |

El ahorro reconstruido es **18,09 ms en frío** y **36,97 ms por búsqueda en la tanda**, frente a unos 48 segundos por primo. La cuarta ventana consumió 149 segundos de pruebas compartidas y las otras tres, entre 6 y 27 segundos. Las dos cribas llegaron al mismo primer primo de cada ventana. El número de llamadas al filtro de probable primo incluye el lote final completo. [Datos por región](cinco-mil.csv) · [Comparaciones por etapas](comparacion-cinco-mil.csv)

La comprobación por separado del primer corte dio **10,464 s** de pared recalculando y **9,877 s** reutilizando las fases. Ambas ejecuciones incluyen el arranque, la criba y el certificado. En esa pareja, las pruebas de probable primo por sí solas variaron 0,573 s. Recalcular las reglas llevó 61,41 ms, frente a 1,53 ms al adaptar las guardadas. Por eso esta repetición permite verificar el costo de preparación y el cronómetro, pero su diferencia total no estima una aceleración reproducible. [Repetición en frío](frio-cinco-mil.csv)

El mayor primo de estas cuatro ventanas se escribe como **$1.673.568.700\cdot3^{10460}+1$**, con testigo 2. Conserva 5.000 cifras. Está en el resto 301. El piloto previo de 5.000 cifras restringía los candidatos a la columna guímel, con resto 3. [Certificados de las cuatro ventanas](certificados-cinco-mil.csv)

## Dónde interviene la guematría

Una tav vale 400. Eso permite organizar la lista en columnas según el resto al dividir por 400. Si $3^e\equiv1\pmod{400}$ y queremos la columna $r$, podemos imponer $2j+1\equiv r\pmod{400}$. Para guímel elegimos $j=200u+1$. Las diagonales propuestas en esa grilla permiten diseñar comparaciones, como el salto 20.806, que sube 52 filas y suma 6 unidades al resto. La estructura deja a la vista qué descartes conviene medir y por qué. Con una progresión fija, reutilizar los restos del tamiz es una mejora de implementación aplicable también sin la representación en letras. [Ensayo de la diagonal](../diagonales-cribadas/INFORME.md)

## Reproducción

El [plan](PLAN.md) fijó los límites de criba, los cortes y el método de comparación. Se usó Python 3.12, NumPy 2.3.5 y python-flint 0.9.0 en macOS arm64. Los informes de certificados incluyen el tiempo de la auditoría con enteros de Python. Esa auditoría se ejecutó aparte. La etapa de certificación cronometrada en el buscador ya comprueba las condiciones de Pocklington antes de declarar primo al candidato.

En una copia de esta carpeta al mismo nivel, conservando las carpetas hermanas de los estudios previos, ejecutar con las dependencias instaladas.

~~~sh
python3 -B ampliar.py 1000
python3 -B ampliar.py 5000
python3 -B ampliar.py frio-5000
python3 -B resumen.py 1000
python3 -B resumen.py 5000
~~~
