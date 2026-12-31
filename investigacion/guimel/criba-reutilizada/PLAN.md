# Reutilizar la criba en una progresión fija

Pregunta. ¿Cuánto se puede ahorrar al preparar una sola vez los restos que descarta el filtro, y qué límite de criba conviene en el tiempo completo? Medir el tiempo hasta el siguiente primo certificado de la sucesión recreativa $2jF+1$, con $F=3^{600}$ y $F=3^{2040}$.

- Comparar límites de 997, 10.000 y 65.536. Para cada límite, comparar el tamiz que vuelve a calcular las fases al abrir cada consulta con el tamiz que conserva las fases en el índice absoluto. Los dos recorren la misma progresión, con lotes de 800 y el mismo certificador de Pocklington. El límite de la ventana es de 65.600 posiciones.
- Usar tres tramos de exploración y ocho de reserva por tamaño, con 12 inicios separados en cada bloque de 299 cifras y 4 en cada bloque de 1.000. Excluir los intervalos previos de Guímel y separar los máximos alcances de las nuevas ventanas. Alternar el orden de los seis métodos. Conservar la configuración más rápida con fases reutilizadas en la exploración de cada tamaño. Compararla contra el tamiz anterior con el límite de referencia de cada tamaño, 10.000 o 65.536, en la reserva.
- En un mismo límite, las posiciones, los candidatos evaluados, el primer certificado y el testigo tienen que coincidir entre los dos tamices. Los tres límites deben entregar el mismo primer primo. Cualquier caso agotado invalida el contraste de promedios hasta revisar la causa.
- Cronometrar la tabla de primos y el precálculo por separado, y el tiempo hasta el certificado en cada consulta. Informar el costo en frío y repartido entre las búsquedas de reserva. Usar 10.000 remuestreos emparejados de tramos para la razón de tiempos. Informar aparte los tiempos puramente de preparación y criba y los números de candidatos que pasaron al certificador.

Este experimento mide optimización de una criba aritmética conocida. Las clases de residuos de las letras comparten la misma sucesión, de modo que las fases se pueden reaprovechar en toda la grilla.
