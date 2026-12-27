# Protocolo previo al contraste de las 22 coordenadas

Se fija el diseño antes de calcular las etiquetas de evaluación. El punto de partida es la revisión `7ff14a3` de whyNot. El historial de Git conserva el protocolo por separado. El estudio es retrospectivo sobre enteros calculables, sin pretender que los intervalos sean secretos ni desconocidos para todos los estudios anteriores.

## Pregunta

¿La forma canónica mínima, la geometría de sus empates y la cercanía a otro primo mejoran la ubicación de un primo una vez que se dispone de la información aritmética convencional? Separar tres posibilidades.

1. Un filtro puede eliminar compuestos con certeza. Comparar cada eliminación con su expresión directa mediante el cociente y el resto al dividir por 400.
2. Una regla de preferencia puede mejorar los aciertos fuera de muestra aunque no garantice primalidad.
3. Una señal exclusiva requeriría que la predicción no coincidiera con un control aritmético que usa los mismos datos. Descartar una pretensión de exclusividad si se puede reproducir exactamente candidato por candidato.

## Datos y congelación

Un bloque q contiene 400q hasta 400q + 399 inclusive. Es un intervalo numérico, no un piso de longitud constante. Usar sin selección previa estos bloques consecutivos.

| Uso | Primer q | Número de bloques |
|---|---:|---:|
| Entrenamiento único | 90.000.000 | 100.000 |
| Evaluación A | 105.000.000 | 100.000 |
| Evaluación B | 300.000.000 | 100.000 |
| Evaluación C | 2.500.000.000 | 100.000 |

Para cada bloque se conoce el último primo anterior a 400q. Al avanzar se permite usar resultados pasados. No se entrena de nuevo entre zonas. Emitir los pronósticos sin consultar la primalidad del bloque actual. Separar la generación de propuestas de su evaluación por criba completa. Conservar los bloques vacíos y las abstenciones como fallos. Comprobar las etiquetas de los candidatos elegidos con un segundo método exacto.

## Reglas

1. **Base 97.** Primer superviviente de una criba común por todos los primos hasta 97.
2. **Longitud.** Partir del mismo conjunto y descartar si la longitud mínima y n tienen un divisor común propio. Elegir el menor que queda.
3. **Caminos.** Al filtro anterior agregar el MCD con la cantidad total de escrituras mínimas ordenadas de n. Eliminar solo si el MCD está estrictamente entre 1 y n. Elegir el menor. Construir y comprobar una versión equivalente con una tabla aritmética que no enumere letras en cada consulta.
4. **Control convencional de mayor alcance.** Primer superviviente al cribar hasta 1.091. Es un control positivo con más divisores y otro coste, no una comparación a igual esfuerzo.
5. **Puntaje aritmético.** Sobre los supervivientes de caminos, estimar la frecuencia de primalidad por resto módulo 400 y distancia al último primo anterior al bloque. El puntaje es la media de las dos frecuencias suavizadas.
6. **Puntaje ampliado.** A las mismas dos frecuencias se añaden con igual peso por familia la ocupación de las primeras 21 coordenadas (media de las letras presentes), la forma unidad/decena/centena, las cantidades de representaciones sin orden con 0, 1 y 2 letras de exceso (tres frecuencias), la distancia Manhattan al vector canónico del último primo anterior, la diferencia de longitud mínima y la cantidad de vecinos del mismo bloque y longitud a distancia Manhattan 2 que pasaron la criba del 97. La coordenada 22 aporta q a la longitud, los caminos y las distancias. Confrontar también con una traducción aritmética literal del puntaje.

Cada frecuencia con h primos en m observaciones se suaviza como (h + 200p)/(m + 200), con p la frecuencia global del entrenamiento tras el filtro de caminos. Las categorías ausentes reciben p. Desempatar por el menor entero. Las dos reglas de puntaje se entrenan para elegir cualquier primo, sin usar las respuestas futuras.

## Medidas y lectura

- Principal: proporción de bloques en que la única propuesta es prima. Secundaria: proporción en que es exactamente el primer primo. Registrar también la tasa de una selección uniforme entre los supervivientes del filtro de caminos, como esperanza calculada después del pronóstico.
- Para el efecto del puntaje ampliado frente al aritmético, contar victorias y derrotas sobre los mismos bloques. Por zona usar 100 lotes consecutivos de 1.000 bloques y un margen descriptivo de 2,64 errores estándar entre medias de lotes para los seis contrastes (tres zonas y dos objetivos). No supone independencia de los enteros ni es una garantía probabilística sobre todos los primos.
- Considerar una mejora repetible de un objetivo solo si el margen inferior es positivo en las tres zonas y se supera también la tasa del primer superviviente de caminos en las tres. Incluso entonces, distinguir rendimiento predictivo de la procedencia de la señal. No elegir retrospectivamente la zona o el objetivo favorable.
- Verificar las identidades de representación con programación dinámica y los casos base mediante contraejemplos. Publicar también resultados negativos, límites, código, recuentos y huellas de las propuestas. Ninguna diferencia de acierto se interpretará como ganancia de tiempo sin un ensayo de coste específico.
