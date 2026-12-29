# ¿Sirve conocer el pasado de las 160 columnas?

## Distancias en los enteros ordinarios

Medir por separado el salto después de un primo hasta el siguiente primo en orden numérico y hasta el siguiente en la misma columna módulo 400. El primero se expresa en unidades y el segundo en pasos de 400. Los 160 restos coprimos con 400 se ordenan circularmente por valor.

- Usar veinte bloques de 200.000 números a partir de 10^10 para entrenar y otros veinte desde 10^10 + 10^7 para evaluar. Cada bloque tiene 40.000 enteros adicionales de historia y 40.000 de margen posterior para resolver los resultados. Dejar 100.000 entre inicios y finales de los núcleos contiguos. Una criba completa da la verdad de referencia.
- En cada corte justo después de un primo, el predictor solo usa primos hasta ese corte y divisibilidad por primos hasta 97 de los candidatos siguientes. El control convencional estima una única probabilidad de éxito por candidato que pasa ese filtro. Comparar con el primer sobreviviente y con repetir el salto previo.
- En el recorrido general comparar el control con una probabilidad condicionada por el desplazamiento entre columnas y otra que además usa el par dirigido de restos. Para la misma columna comparar el control con el último salto propio agrupado por magnitud y con el agregado de las edades de las dos vecinas inmediatas al momento del corte. Como contraste adicional cambiar esas vecinas por dos columnas a 53 posiciones a cada lado. Suavizar las frecuencias con 256 observaciones del nivel más general por celda.
- Usar como criterio primario el error absoluto medio de la mediana prevista. Informar también aciertos exactos del salto más probable y puntuación de Brier para un horizonte de 24 unidades o 10 pasos. Contrastar por bloque completo, sin tratar como independientes pronósticos solapados.

## Primos grandes de forma especial

Usar N=2jF+1, con F=3^600 a 299 cifras y 3^2040 a 1.000. El siguiente primo de esta familia no es necesariamente el siguiente primo ordinario. Entre 200 j consecutivos hay un representante de cada columna admisible después de quitar los múltiplos de 5.

1. Entrenar las frecuencias dirigidas sobre 4.096 transiciones consecutivas de 299 cifras desde 10^298, antes de los tramos de evaluación. Comparar desplazamiento y par dirigido para pronóstico. Transferir a 1.000 cifras ajustando la tasa global por longitud logarítmica y fracción que pasa el filtro. La prioridad para la búsqueda será siempre el par dirigido suavizado.
2. Tomar como datos de partida los 256 y 48 primos certificados del control libre de base 3 de combinaciones-tiempo, respectivamente. Buscar estrictamente después de cada uno en ventanas separadas de 65.536 posiciones. Mantener fijos el origen y el historial en cada consulta.
3. Comparar Pocklington creciente, prioridad de las relaciones entre columnas y permutación aleatoria reproducible. Usar la misma criba y los mismos candidatos en bloques de 4.096 posiciones antes de cribar. Para las dos prioridades alternativas ordenar únicamente a los sobrevivientes de cada bloque. Incluir además Proth convencional desde la misma cota numérica, en otra familia. Mezclar los cuatro órdenes por tramo. Registrar preparación, descartes y prueba final, candidatos y fallos. Ningún orden alternativo afirma hallar el primero. La predicción de distancia en esta parte se expresa en pasos de j y se evalúa contra el recorrido creciente.
4. Informar tiempos medios al certificado con el historial disponible y también el costo de aprenderlo. Registrar medianas y victorias, cociente de tiempos emparejados control/modelo y su intervalo percentil del 95 % con 10.000 remuestreos de tramos. Exigir éxito en todas las ventanas y límite inferior superior a 1 frente a Pocklington creciente y Proth en ambos tamaños para hablar de ventaja repetida. El azar es un diagnóstico secundario.

Las versiones de Python y FLINT y las cotas de la criba de primos grandes coinciden con el ensayo anterior. La auditoría posterior queda fuera del reloj.
