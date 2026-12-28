export const figureNotes = {
  vertical_floor3_70primes: [
    'De los 70 primos del piso, 49 tienen una sola combinación mínima de letras y 21 admiten más de una. Por ejemplo, 607 puede escribirse como תרז (400 + 200 + 7) o ששז (300 + 300 + 7), y ambas formas lo ubican en el piso 3.',
    'Of the 70 primes on this floor, 49 have a unique shortest letter combination and 21 have more than one. For example, 607 can be written as תרז (400 + 200 + 7) or ששז (300 + 300 + 7), and both forms put it on floor 3.',
  ],
  magic_square_3x3_8letters: [
    'El centro de este cuadrado vale un tercio de la suma mágica, así que las dos celdas opuestas que lo acompañan deben sumar el doble del centro. En la columna del medio, 140.845.091 + 40.045.991 = 180.891.082 = 2 × 90.445.541.',
    'The center of this square is one third of the magic sum, so two opposite cells on a line through it must add up to twice the center. In the middle column, 140,845,091 + 40,045,991 = 180,891,082 = 2 × 90,445,541.',
  ],
  magic_square_3x3_strict_9of9_b10: [
    'Mover una ת del último bloque de tres cifras al primero cambia el número en 399.999.999.600, porque suma 400 × 1.000.000.000 en un bloque y resta 400 en el otro. Del centro a la celda inferior izquierda, 401 | 585 | 403 | 463 pasa a 801 | 585 | 403 | 063.',
    'Moving one ת from the last three-digit block to the first increases the number by 399,999,999,600, because it adds 400 × 1,000,000,000 in one block and subtracts 400 in the other. From the center to the bottom-left cell, 401 | 585 | 403 | 463 becomes 801 | 585 | 403 | 063.',
  ],
  mirror_23_pairs_1050: [
    'Como 2.100 es múltiplo de 2, 3, 5 y 7, reflejar un número en 1.050 conserva si es divisible por cada uno de esos cuatro primos. El primo 829 pasa esos filtros y su reflejo también, pero 2.100 − 829 = 1.271 = 31 × 41 y por eso queda afuera de las 23 parejas.',
    'Since 2,100 is a multiple of 2, 3, 5, and 7, reflecting a number across 1,050 preserves whether it is divisible by each of those four primes. The prime 829 and its reflection both pass those filters, but 2,100 − 829 = 1,271 = 31 × 41, so the pair is absent from the figure.',
  ],
  solitaire_9d_101001001: [
    'Hay 56 órdenes de los cuatro unos y cinco ceros que empiezan con 1, de los cuales solo 21 terminan también en 1 y pueden ser primos. Entre esos candidatos, 111.000.001 = 7 × 15.857.143, de modo que queda afuera aunque conserve las nueve cifras y termine en 1.',
    'There are 56 ways to arrange the four ones and five zeros with a leading 1, and only 21 of those also end in 1 and can be prime. One of those candidates, 111,000,001 = 7 × 15,857,143, is composite even though it keeps all nine digits and ends in 1.',
  ],
  giant_8d_no8: [
    'De los 40.320 órdenes de los ocho dígitos distintos, 20.160 terminan en 1, 3, 7 o 9 y pasan el filtro de la última cifra. Por ejemplo, 12.345.679 termina en 9 y tiene suma de cifras 37, pero es compuesto porque 12.345.679 = 37 × 333.667.',
    'Of the 40,320 arrangements of the eight distinct digits, 20,160 end in 1, 3, 7, or 9 and pass the last-digit filter. For example, 12,345,679 ends in 9 and its digits add up to 37, but it is composite because 12,345,679 = 37 × 333,667.',
  ],
  t_bridge_12: [
    'En esta familia también hay pares que conservan las cifras decimales al intercambiar los dos bloques completos de tres cifras. Así, 347 | 969 y 969 | 347 son dos primos de la figura que conservan tanto las cifras como las ocho letras hebreas.',
    'This family also contains pairs that keep the same decimal digits by swapping the two whole three-digit blocks. For example, 347 | 969 and 969 | 347 are two primes in the figure that share both their decimal digits and their eight Hebrew letters.',
  ],
  seeds_2357: [
    'La suma de las cuatro cifras es 17 en las 24 permutaciones, así que ninguna es múltiplo de 3. El candidato 2.573 termina en 3 y pasa ese filtro, pero 2.573 = 31 × 83 y queda afuera de los ocho puntos.',
    'The four digits add up to 17 in all 24 permutations, so none is a multiple of 3. The candidate 2,573 ends in 3 and passes that filter, but 2,573 = 31 × 83, so it is absent from the eight points.',
  ],
  arith_1487: [
    'Entre los ocho primos de la figura hay una sola progresión de tres términos con salto positivo constante. Si probás armar otra con 1.847 y 4.871 como puntas, el punto medio sería (1.847 + 4.871) ÷ 2 = 3.359, que queda fuera de la familia por sus cifras.',
    'Among the eight primes in the figure, there is exactly one three-term progression with a constant positive step. If you try using 1,847 and 4,871 as the endpoints of another one, the midpoint would be (1,847 + 4,871) ÷ 2 = 3,359, whose digits put it outside the family.',
  ],
  tzeruf_281: [
    'Entre los seis órdenes de las cifras decimales, solo 281 y 821 dejan el 1 al final, así que los otros cuatro son pares. En el juego con letras, la cuenta es aditiva y el orden no altera el valor, como en אפר = 1 + 80 + 200 = 281.',
    'Of the six arrangements of the decimal digits, only 281 and 821 end in 1, so the other four are even. In the letter exercise, the values are added and their order does not change the total, as in אפר = 1 + 80 + 200 = 281.',
  ],
  kabbalah_137: [
    'La familia del triángulo se define por las cifras decimales y puede tener distintas letras hebreas en cada vértice. Por ejemplo, 137 = קלז (100 + 30 + 7) y 317 = שיז (300 + 10 + 7) comparten las cifras 1, 3 y 7, pero de sus letras solo comparten ז.',
    'The triangle groups numbers by their decimal digits, so its vertices can have different Hebrew letters. For example, 137 = קלז (100 + 30 + 7) and 317 = שיז (300 + 10 + 7) share the digits 1, 3, and 7, but their only shared letter is ז.',
  ],
  genesis_37_73: [
    'Al invertir un número de dos cifras, la distancia entre las dos lecturas es nueve veces la diferencia entre la cifra mayor y la menor. Para el par 17 y 71, la distancia es 71 − 17 = 54 = 9 × (7 − 1).',
    'When you reverse a two-digit number, the distance between the two readings is nine times the difference between the larger and smaller digits. For the pair 17 and 71, the distance is 71 − 17 = 54 = 9 × (7 − 1).',
  ],
};
