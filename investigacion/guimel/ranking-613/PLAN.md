# ¿Se sostienen las columnas con más primos en la tabla de 613?

Se cuenta cada primo ordinario según su resto al dividir por 613. La columna 0 solo contiene el primo 613. Las comparaciones usan las otras 612.

1. Contar los primos hasta un millón como referencia de números pequeños.
2. Fijar cuatro bandas disjuntas cerca de $10^8$, $10^{10}$, $10^{12}$ y $10^{14}$. Cada banda contiene 19.616.000 enteros consecutivos y comienza en el primer múltiplo de 1.226 desde ese umbral. Se divide en 16 bloques de 1.226.000 enteros. Cada columna contiene exactamente 16.000 candidatos impares en cada banda.
3. Obtener los primos por criba segmentada. Registrar por columna los primos y los candidatos que pasan la criba hasta 997. Cotejar una muestra predeterminada de cada bloque con FLINT.
4. Mostrar los primeros puestos y la intersección entre los diez primeros de bandas distintas. Usar el resto menor para desempatar el corte de diez e informar empates del primer lugar. Medir además correlación de rangos con rangos medios en los empates.
5. Elegir por conteo los diez primeros de la primera mitad de cada banda. Medir cómo les va, sin cambiar el grupo, en la segunda mitad. Repetir la comparación con los diez primeros de cada banda sobre la banda siguiente. Informar tasa de primos por candidato impar y por candidato que pasó la criba, frente al resto de columnas. Los intervalos por bloques son descriptivos de estas ventanas.

Esta prueba trata primos ordinarios. Los primos de la progresión especial de los ensayos de 5.000 cifras quedan fuera.
