# Nuevos hallazgos sobre simetrías de tres y cuatro letras e hipercubos de cinco dimensiones

Este estudio continúa las líneas abiertas en [tres-letras](../tres-letras/INFORME.md) y en [quinta-dimension](../hipercubos/quinta-dimension/CINCO.md). Todos los resultados están verificados de forma independiente por división entera exacta y aritmética racional en [verificar_nuevos_hallazgos.py](verificar_nuevos_hallazgos.py).

---

## 1. Hipercubos 4D simétricos de 16 primos en `k·ת + 3 letras` (ya en `k = 1` y sin `ת` extra)

En el estudio previo de tres letras finales restringido a cuartetos clásicos `b + {1, 3, 7, 9}`, el único ejemplo hallado de 16 primos (`k = 3.215.009.637.779`, bases `20, 140, 260, 470`) tenía dos limitaciones:
1. Carecía de un centro común de simetría (`20 + 470 ≠ 140 + 260`), y ninguna de las `56` familias simétricas de cuatro cuartetos dio solución hasta `k = 10¹⁵`.
2. Requería incluir una `ת` adicional entre las tres letras finales (`470 = ע + ת`), y ninguna subfamilia sin `ת` extra alcanzó cuatro cuartetos en `20` billones de posiciones.

Al estudiar directamente las **215 sumas candidatas** de tres letras finales sin imponer que dos de los pasos sean `{+2, +6}`:
- Existen **`526.099` hipercubos aditivos 4D admisibles** `400k + s₀ + {0, d₁} + {0, d₂} + {0, d₃} + {0, d₄}` con un único centro común de simetría en las cuatro dimensiones.
- De ellos, **`142.502` no utilizan ninguna `ת` adicional** en ninguno de sus 16 vértices.
- El primer caso puro aparece **en el primer prefijo posible (`k = 1`, una sola `ת = 400` seguida de tres letras menores que `400`)**:

```text
N = 457 + 22 e₁ + 30 e₂ + 84 e₃ + 90 e₄     (e₁, e₂, e₃, e₄ ∈ {0, 1})
```

Los **16 vértices son primos** entre `457` (`ת + א + ו + נ`) y `683` (`ת + ג + פ + ר`), perfectamente reflejados en 8 parejas alrededor del **centro común `570`** (distancias `±1, ±7, ±23, ±29, ±61, ±83, ±91, ±113`, con los primos gemelos `569` y `571` en el núcleo). La tabla completa figura en [teseracto_k1_sin_tav.csv](teseracto_k1_sin_tav.csv). En el mismo `k = 1` aparece también el hipercubo 4D simétrico `433 + {0, 6} + {0, 24} + {0, 130} + {0, 294}` centrado en `660` (con `ת` extra en su extremo superior).

---

## 2. Caja cartesiana `8 × 2 × 2` de 32 primos simultáneos en `k = 1`

Con el mismo prefijo `k = 1` (`400`), al tomar rectángulos primos `2 × 2` de pasos `(d₁, d₂) = (18, 42)` en lugar de `(2, 6)`, aparecen **8 inicios disjuntos**:

```text
s ∈ {49, 61, 199, 201, 291, 301, 369, 421}
```

El producto cartesiano `400 + s + {0, 18} + {0, 42}` genera **32 primos distintos simultáneos** entre `449` y `881` (`26` de ellos sin `ת` extra), listados con sus escrituras en [caja32_k1.csv](caja32_k1.csv).

---

## 3. Techo global de dimensión para hipercubos aditivos en `k·ת + 3 letras` y barrido hasta `k = 20.000.000`

Por el principio del palomar módulo 3, en cualquier cubo aditivo de primos mayores que 3 a lo sumo **uno** de los pasos `dᵢ` puede no ser múltiplo de 6 (si hubiera dos pasos no divisibles por 3, `{0, dᵢ} + {0, dⱼ}` cubriría las tres clases módulo 3). Recorriendo exhaustivamente las `215` sumas candidatas de tres letras demostramos:

| Dimensión | Vértices primos | Familias admisibles (con `ת` extra) | Familias admisibles (sin `ת` extra) | Estado |
|---:|---:|---:|---:|---|
| 4D | 16 | 526.099 | 142.502 | Hallado en `k = 1` (`457..683`, centro `570`) |
| 5D | 32 | **1.002** | **83** | Abierto (`0` casos en `1 ≤ k ≤ 20.000.000`) |
| 6D | 64 | **0** | **0** | **Imposible** (los `8.019.308` cubos 6D geométricos tienen obstrucción modular) |

Un detalle estructural notable de dimensión 5 (`32` primos) es que si los cinco pasos son múltiplos de 6 quedan **`0`** familias admisibles: las `1.002` familias admisibles existen únicamente cuando cuatro pasos son múltiplos de 6 y el quinto deja resto `±1` módulo 3 (por ejemplo `s₀ = 9` con pasos `10, 18, 24, 120, 210`).

Además, al ampliar `20×` el censo de filas completas desde `k = 1.000.000` hasta **`k = 20.000.000`** mediante una criba por máscaras de 215 bits en C++:
- El récord de primos individuales por prefijo sigue siendo **`80` primos en `k = 1`** (`63` sin `ת` extra).
- El récord de parejas simétricas sigue siendo **`23` parejas (`46` primos) alrededor de `1.050` en `k = 2`**.

---

## 4. Cuatro letras después de `ת` (`k·ת + 4 letras`): techo exacto de 36 primos en cuartetos

Al agregar una cuarta letra después del prefijo de `k` letras `ת`:
- Se obtienen **`12.650`** combinaciones sin orden, **`976`** sumas distintas, **`374`** sumas coprimas con 10 y **`93` bases de cuartetos completos** `b + {1, 3, 7, 9}`.
- Al filtrar por divisibilidad: `p = 3` reduce el máximo a `31` cuartetos, `p = 7` a `15`, `p = 11` a `11`, y **`p = 13` fija el techo global exacto en `9` cuartetos simultáneos (`36` primos)**.

| Cuartetos simultáneos | Primos | Familias admisibles en `k·ת + 4 letras` |
|---:|---:|---:|
| 5 | 20 | 13.130 |
| 6 | 24 | 7.469 |
| 7 | 28 | 1.899 |
| 8 | 32 | 189 |
| 9 | 36 | **5** |
| 10 | 40 | **0 (imposible)** |

La serie singular de Hardy–Littlewood sobre las `13.130` familias de `20` primos muestra un valor esperado acumulado de apenas `0,02` hallazgos hasta `k = 10¹⁶` (debido al denominador `(ln N)²⁰`), lo que explica analíticamente por qué los 5 cuartetos completos exigen rangos mucho mayores que los barridos lineales desde `k = 1`.

---

## 5. Hipercubos 5D con las mismas letras en bloques posicionales: optimalidad hasta `10¹⁰` y reducción a 129 cifras

En [CINCO.md](../hipercubos/quinta-dimension/CINCO.md) se habían presentado dos ejemplos concretos con inventario fijo de letras (`22/32` primos desde `40.549.963` y `24/32` desde `423.251.599`) aclarando expresamente que no se sabía si eran óptimos, junto con certificados de existencia de `32/32` primos en `135` y `300` cifras.

### 5.1. Censos exhaustivos en 9 y 10 cifras

Mediante el buscador exhaustivo [censo_5d_9cifras.cpp](censo_5d_9cifras.cpp) sobre los `50.847.534` primos menores que `10⁹` y su extensión a cuatro bloques sobre todos los primos menores que `10¹⁰` demostramos:

1. **Por debajo de `1.000.000.000` (9 cifras), `22 de 32` primos es el máximo global absoluto.** No existe ningún hipercubo 5D con misma bolsa de letras de `23` o más primos. Exactamente **14** hipercubos alcanzan `22/32` (desde `1.780.547`), y **únicamente 3** en todo el dominio tienen movimientos fijos estrictos de letras por bloque:
   - **`21.584.533`** con pasos `399.600`, `1.999.998`, `59.940.000`, `99.900.000`, `399.600.000` (**nuevo mínimo estricto `< 10⁹`**, casi la mitad de `40.549.963`, bolsa `אגגילקקשת`).
   - **`23.508.769`** con pasos `399.600`, `5.999.994`, `40.019.940`, `299.999.700`, `399.600.000` (bolsa `גחטכנקרשת`).
   - `40.549.963` con pasos `399.600`, `2.991.006`, `19.999.980`, `99.999.900`, `399.999.600` (bolsa `גומסצקשת`).
2. **Por debajo de `10.000.000.000` (10 cifras, primer bloque `0..9`), `24 de 32` primos es el máximo global absoluto.** Ningún hipercubo 5D con misma bolsa de letras alcanza `25/32` en ese rango (`77.738.951` alcanza `24/32` con bolsa fija y `423.251.599` lo alcanza con 5 movimientos fijos estrictos). Los 16 registros óptimos están en [censo_5d_9y10_cifras.csv](censo_5d_9y10_cifras.csv).

### 5.2. Reducción racional exacta de `135 → 129` cifras y `300 → 294` cifras

Como `1.000 ≡ 1 (mod 999)` y `999 = 27 × 37`, la suma de los valores de las letras de cualquier segmento determina su resto tanto módulo `3` como módulo `37`. En cada columna de resto `c (mod 111)` de los segmentos restantes, toda palabra cuyo inventario de letras sume `-c (mod 3)` o `-c (mod 37)` produce múltiplos de `3` o de `37` y tiene cero celdas primas marcadas. Por lo tanto, la desigualdad de Cauchy–Schwarz se aplica únicamente sobre el subconjunto vivo `B_vivo ≤ (24/37) B + O(1)` de palabras admisibles módulo `111`, multiplicando la densidad sobreviviente por `B / B_vivo ≈ 37/24 ≈ 1,5417` en cada uno de los cuatro pasos cuadráticos.

Combinando esta estratificación módulo `111` con las cotas explícitas del Teorema 2 de Rosser y Schoenfeld (1962), `x / (ln x − 1/2) < π(x) < x / (ln x − 3/2)`, y el conteo exacto de centenas `H_exact(m)`, demostramos con fracciones exactas:
- **Existencia garantizada de `32/32` primos con las mismas letras y 5 movimientos fijos** en **`129` cifras** (`43` bloques repartidos en segmentos de `4, 5, 7, 10 y 17` bloques, bajando desde `135` cifras).
- **Existencia garantizada de `32/32` primos usando las 22 letras clásicas y reordenando bloques completos** en **`294` cifras** (`98` bloques en segmentos de `7, 10, 15, 24 y 42` bloques, bajando desde `300` cifras).
