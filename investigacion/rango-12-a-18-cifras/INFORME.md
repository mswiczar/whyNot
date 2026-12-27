# Hipercubos de primos en 12 a 18 cifras: nuevos récords 5D (`26/32`) y primeros teseractos 4D estrictos de longitud uniforme

Este estudio extiende los censos de [cuatro dimensiones](../hipercubos/INFORME.md) (`< 10¹⁰`) y [cinco dimensiones](../nuevos-hallazgos/INFORME.md) (`22/32` óptimo en `< 10⁹` y `24/32` óptimo en `< 10¹⁰`) hacia el dominio de **cuatro a ocho bloques posicionales** (`11` a `23` cifras decimales) mediante un algoritmo *meet-in-the-middle* en C++17 basado en la factorización ortogonal entre centenas y decenas+unidades.

Todos los enteros reportados en este documento y en los archivos [records_5d.csv](records_5d.csv) y [teseractos_4d_estrictos_12cifras.csv](teseractos_4d_estrictos_12cifras.csv) están verificados de manera independiente por **división entera directa hasta $\lfloor\sqrt{n}\rfloor$ inclusive** en [verificar_records_5d_4d.py](verificar_records_5d_4d.py) (cero pruebas probabilísticas).

---

## 1. Nuevos récords explícitos en cinco dimensiones (`25/32` y `26/32` primos con movimientos fijos estrictos)

Hasta diez cifras (`< 10¹⁰`), el máximo global absoluto para un hipercubo aditivo de dimensión cinco con el mismo multiconjunto de letras hebreas clásicas era **`24 de 32` primos** (`423.251.599` con cinco movimientos fijos de letras).

Al explorar las `10.000` bolsas gemátricas más densas de `11` y `12` cifras (`96.810.295` primos menores que `10¹²`), cosechar las `20.976` semillas 4D estrictas con al menos `14/16` primos y evaluar `93.574.134` redistribuciones exactas del núcleo estacionario de letras hacia cinco, seis, siete y ocho bloques, superamos ese techo en tres escalas distintas:

| Escala | Vértices primos | Ejes con movimiento fijo | Menor vértice | Mayor vértice | Cifras | Letras (multiconjunto fijo) | Familias base 10 |
|---|---:|---:|---:|---:|---:|---|---:|
| 4 bloques (`< 10¹²`) | **25 / 32** | **5 de 5** | `11.023.959.677` | `959.673.011.027` | 11–12 | 13 (`אגזטיכנעקרתתת`) | 9 |
| 5 bloques (`< 10¹⁵`) | **25 / 32** | **5 de 5** | `227.706.489.533` | `400.489.136.627.303` | 12–15 | 13 (`גוזטכלפקרשתתת`) | 3 |
| **6 bloques (`< 10¹⁸`)** | **26 / 32** | **5 de 5** | **`21.619.742.597`** | **`20.449.707.590.002.211`** | **11–17** | **14 (`אבזטיכמצקרשתתת`)** | **9** |
| 6 bloques (`16 + 10`) | **26 / 32** | 3 de 5 | `207.581.713.429` | `20.303.819.181.400.207` | 12–17 | 13 (`אגזטיכפקרשתתת`) | 7 |

### 1.1. Estructura del récord estricto `26 / 32` en seis bloques (`21.619.742.597`)

El origen escrito en seis bloques de tres cifras (`10¹⁵, 10¹², 10⁹, 10⁶, 10³, 1`) es `000 | 000 | 021 | 619 | 742 | 597` (`— | — | כא | תריט | תשמב | תקצז`). Con variables binarias $A, B, C, D, E \in \{0, 1\}$, los 32 vértices están dados por:

$$
N = 21619742597 + 79999920\,A + 299999700\,B + 299999700000\,C + 399600000000\,D + 20448985990559994\,E
$$

| Eje | Operación exacta sobre las 14 letras hebreas | Cambio en los 6 bloques | Incremento |
|---|---|---|---:|
| $A$ | Intercambiar י (`10`) y צ (`90`) entre millones y unidades | `0, 0, 0, +80, 0, −80` | `79.999.920` |
| $B$ | Pasar ת+ק (`500`) de unidades a millones y ר (`200`) de millones a unidades | `0, 0, 0, +300, 0, −300` | `299.999.700` |
| $C$ | Pasar ש (`300`) de miles a miles de millones | `0, 0, +300, 0, −300, 0` | `299.999.700.000` |
| $D$ | Pasar ת (`400`) de millones a miles de millones | `0, 0, +400, −400, 0, 0` | `399.600.000.000` |
| $E$ | Redistribuir las letras estacionarias כ (`20`), ת (`400`), מ (`40`), ט (`9`), ז (`7`), א (`1`) hacia los bloques superiores | `+20, +449, −14, −9, +560, −6` | `20.448.985.990.559.994` |

En los **32 vértices** la suma de bloques sin peso posicional es `1.979`, el multiconjunto de 14 letras es `אבזטיכמצקרשתתת` y se parten en **9 familias distintas de dígitos decimales** en base 10. Exactamente **26 vértices son primos** (`15` en la cara $E = 0$ y `11` en la cara $E = 1$); los únicos 6 compuestos tienen las factorizaciones comprobables:
- `#04` (`0,0,1,0,0`): `321.619.442.597 = 17 × 18.918.790.741`
- `#19` (`1,1,0,0,1`): `20.449.007.990.302.211 = 2.063 × 9.912.267.566.797`
- `#23` (`1,1,1,0,1`): `20.449.307.990.002.211 = 61 × 335.234.557.213.151`
- `#27` (`1,1,0,1,1`): `20.449.407.590.302.211 = 149 × 137.244.346.243.639`
- `#28` (`0,0,1,1,1`): `20.449.707.210.002.591 = 1.361 × 15.025.501.256.431`
- `#31` (`1,1,1,1,1`): `20.449.707.590.002.211 = 17 × 1.202.923.975.882.483`

### 1.2. El récord compacto `25 / 32` dentro de cuatro bloques (`< 10¹²`) y ejes acoplados

Un hallazgo metodológico clave apareció en `11.023.959.677` (`011 | 023 | 959 | 677` → `959 | 673 | 011 | 027`):
- Ningún hipercubo 5D cuyos cinco ejes muevan *por separado* solo centenas o solo decenas+unidades supera `24/32` en las `10.000` bolsas más ricas menores que `10¹²`.
- Sin embargo, el primer eje de `11.023.959.677` (`+8.399.592.000`, cambio por bloques `+8, +400, −408, 0`) **acopla simultáneamente centenas (`ת`) y unidades (`א, ט`) en una sola decisión fija**, alcanzando **`25 / 32` primos** sin salir de cuatro bloques (`11` y `12` cifras).

---

## 2. Resolución en 12 cifras: primeros teseractos 4D `16/16` estrictos de longitud decimal uniforme

En el [censo de hasta diez cifras](../hipercubos/INFORME.md), el único hipercubo 4D `16/16` con los 4 movimientos de letras fijos (`823.251.199`) mezclaba longitudes (`8` primos de 9 cifras y `8` de 10 cifras); ninguno de los cinco casos de 10 cifras uniformes tenía los 4 ejes fijos.

Al extender la búsqueda a cuatro bloques completos (`< 10¹²`) hallamos **16 nuevos teseractos 4D `16/16` con los 4 movimientos de letras estrictamente fijos** (17 en total junto con `823.251.199`), entre los cuales destacan:

1. **Once teseractos `16/16` estrictos (`4/4` ejes fijos) con longitud uniforme de 12 cifras en sus 16 vértices:**
   - Menor origen uniforme: **`123.831.797.179`** → `729.173.591.437` (`14` letras `אגזטכלעצקקשתתת`, pasos `99.999.900`, `6.041.993.958`, `199.999.800.000`, `399.200.000.400`, partido en `6` familias distintas de dígitos en base 10).
   - Menor vértice máximo uniforme: **`271.593.364.817`** → **`591.667.714.073`** (`14` letras `אגדזיסעצקרשתתת`, partido en `4` familias base 10).
2. **Un teseracto `16/16` estricto mixto (`9` a `12` cifras) con origen menor que `823.251.199`:**
   - **`661.779.197`** → `379.997.260.001` (`11` letras `אזטסעצקרשתת`, pasos `5.999.994`, `8.999.991.000`, `70.029.989.910`, `300.299.499.900`). No contradice el mínimo de `< 10¹⁰` porque sus tres pasos mayores superan `10⁹` y llevan ocho vértices a `11` y `12` cifras.
3. **Invisibilidad total en base 10:** Los **17** teseractos estrictos se fragmentan en entre `2` y `7` multiconjuntos distintos de cifras decimales; ninguno existe como familia única bajo permutación de dígitos arábigos.

---

## 3. Por qué `32 / 32` no aparece a escala de portátil: transición de fase de Hardy–Littlewood

¿Por qué encontramos `16/16` (`4D`) ya en `10` cifras (`823.251.199`) y `11` casos uniformes en `12` cifras, mientras que en `5D` la búsqueda intensiva llega a `26/32` pero no a `32/32` en `12–23` cifras?

La respuesta es aritmética y cuantitativa:

1. **Alineación de paridad módulo `999.999`:** Como $1000 \equiv 1 \pmod{999}$ y $1000 \equiv -1 \pmod{1001}$ ($1001 = 7 \times 11 \times 13$), cualquier intercambio de letras entre bloques de la **misma paridad** ($B_0 \leftrightarrow B_2 \leftrightarrow B_4$, $B_1 \leftrightarrow B_3 \leftrightarrow B_5$) produce un paso divisible por $999.999 = 3^3 \times 7 \times 11 \times 13 \times 37$. En un origen coprimo con estos primos, la densidad condicional de primos sube a $p_{\text{par}}(D) \approx \frac{5,374}{D \ln 10}$.
2. **Calibración exacta en `4D` (`16` vértices) frente a `5D` (`32` vértices):**
   Al integrar sobre todos los enteros de $D$ cifras multiplicados por los intercambios conmutativos admisibles de misma paridad y el factor de correlación modular para primos $q \ge 17$:
   - Para **`d = 4` (`16/16` primos)**, la esperanza acumulada en todo el universo cruza $1$ exactamente en **$D = 10$ cifras** ($E_{\text{par}}(10) \approx 1,26$; valor empírico real: `1` caso estricto, `823.251.199`).
   - Para **`d = 5` (`32/32` primos)**, el exponente se duplica de $p^{16}$ a $p^{32}$: por debajo de `24` cifras la esperanza acumulada en **todos** los enteros menores que $10^{24}$ es apenas $E(24) \approx 1,3 \times 10^{-8}$ (con $> 99,999998\,\%$ de probabilidad heurística **no existe ningún hipercubo `32/32` estricto por debajo de 24 cifras**). El umbral heurístico donde $E(D)$ cruza $1$ por primera vez se sitúa en **$D \approx 33\text{–}34$ cifras** (`11–12` bloques), donde localizar un solo ejemplo requiere evaluar del orden de $\sqrt{32}\, p^{-16} \approx 10^{18}$ candidatos (escala exaescala).
   - Por encima de ese umbral heurístico, la demostración incondicional vía el [teorema de Erdős (1964)](../dimension-arbitraria/INFORME.md) y las cotas efectivas de Rosser–Schoenfeld garantiza matemáticamente infinitas soluciones `32/32` (con certificado explícito desde `129` cifras).

---

## 4. Cómo reproducir todas las comprobaciones

Desde la raíz del repositorio (Python 3.9+, sin dependencias externas):

```sh
python3 -B investigacion/rango-12-a-18-cifras/verificar_records_5d_4d.py
```

Para compilar el buscador C++17 y reproducir en menos de un segundo los tres récords estrictos `5/5` (`25/32` en 4 bloques, `25/32` en 5 bloques y `26/32` en 6 bloques) a partir de la redistribución del núcleo estacionario:

```sh
c++ -O3 -std=c++17 -pthread investigacion/rango-12-a-18-cifras/buscador_mitm_5d.cpp -o /tmp/buscador_mitm_5d
/tmp/buscador_mitm_5d --verificar-semillas
```
