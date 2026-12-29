# Prueba adicional de las diagonales

Después de la comparación principal se eligió un contraste motivado por la igualdad 400 = 399 + 1. Este análisis es exploratorio y no modifica el orden usado para buscar los primos grandes.

Para cada primo de origen con resto entre 3 y 397 tal que el resto y sus desplazamientos de dos unidades en ambas direcciones sean coprimos con 400, comparar las llegadas a dos filas de distancia con desplazamiento −2, 0 y +2. Son saltos de 798, 800 y 802. Los tres se observan en el mismo grupo de origen. Calcular la proporción de llegadas primas antes y después de condicionar a que la llegada pase el filtro hasta 97.

Para usar las tres columnas de forma simultánea, en cada celda de la fila a pronosticar registrar si eran primos los números situados 798, 800 y 802 unidades antes. Los tres valores ya se conocen al comenzar esa fila. Usar las ocho combinaciones de esos indicadores para estimar la tasa por candidato, con 256 observaciones de la tasa común como suavizado. Comparar con la tasa común sola. Congelar la prioridad al abrir cada fila. Repetir con un filtro solo de 2 y 5 y con el filtro hasta 97.

Conservar los doce bloques de aprendizaje y evaluar en veinte bloques nuevos, a partir de 10^11+2·10^8 y separados por 500.000. Las consultas de distancia parten de cada primo. El error y los aciertos exactos se calculan como en la prueba principal. Remuestrear los veinte bloques juntos para las diferencias emparejadas.
