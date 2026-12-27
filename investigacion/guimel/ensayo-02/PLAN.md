# Segunda propuesta para la posición de guímel

**Objeto del ensayo.** Ubicar la siguiente aparición de un primo en la columna de guímel, definida por el resto 3 y el valor 400L − 397 para el piso de longitud mínima L. Se admiten todos los pisos posteriores a L₁ = 6M + 491, excluido, confirmado en [el ensayo anterior](../ensayo-01/primos_A.csv). El piso 31M pertenece a una subsecuencia distinta. La unicidad dentro del piso se medirá aparte y no condicionará el acierto.

## Regla congelada

1. Buscar por bloques de 2.048 saltos. Para cada primo p hasta 100.000, tachar la progresión en la que el valor es múltiplo de p. Registrar como controles la primera posición que sobrevive al límite anterior de 1.091 y al nuevo de 100.000.
2. Visitar los supervivientes del nuevo filtro en orden y conservar como única propuesta el primer valor N que cumpla la condición necesaria de Fermat en base 2, la letra ב. Congelar el salto, piso, número completo y conteos antes de abrir la verificación independiente. La condición usa una potencia modular del candidato, por lo que es una búsqueda de primo probable. No es una predicción deducida únicamente del salto anterior o de la forma de las letras.
3. Solo después de registrar la propuesta, determinar desde el mismo origen el primer salto real con otro cálculo, sin utilizar la propuesta como cota. Confirmar la primalidad con FLINT, documentar cada descarte intermedio y comprobar el estado de las otras 399 posiciones del piso encontrado.
4. Hay acierto si y solo si el primer índice confirmado coincide con la propuesta congelada. No cambiar criterios ante un fallo. Informar las pruebas realizadas sobre supervivientes por separado de las posiciones descartadas en bloque. No inferir una tasa general de una sola experiencia.
