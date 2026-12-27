# El Espacio Vertical de 22 Columnas en Guematría Aditiva Mínima (Sin Base)

**Autor:** Moises Swiczar · Proyecto `whyNot` ([DOI: 10.5281/zenodo.25675080](https://doi.org/10.5281/zenodo.25675080))  
**Fecha:** 27 de diciembre de 2026  
**Regla de construcción:** **Cero base posicional** (sin bloques de miles, sin potencias de `10`, `7`, `22` ni `1.000`). Únicamente las **22 posiciones horizontales clásicas** (`א = 1` hasta `ת = 400`), donde cada entero positivo $N$ se escribe por suma pura usando la **menor cantidad posible de letras $L_{\min}(N)$** y los números primos se agrupan **hacia arriba por piso vertical $L = L_{\min}(N)$ y por forma mínima de letras**.

---

## 1. Teorema de la Escritura Mínima y Ancho Fijo del Edificio Vertical

Sea $\mathcal{A} = \{1,2,\dots,9,\;10,20,\dots,90,\;100,200,300,400\}$ el conjunto de los 22 valores de la guematría clásica. Para todo entero $N \ge 1$, escribimos

$$N = 400q + r, \qquad q = \left\lfloor \frac{N}{400} \right\rfloor, \qquad r = 100h + 10t + u \in \{0, 1, \dots, 399\}$$

con $h \in \{0,1,2,3\}$, $t \in \{0,\dots,9\}$ y $u \in \{0,\dots,9\}$. Definimos el peso no nulo del resto:

$$w(r) = [h > 0] + [t > 0] + [u > 0] \in \{0, 1, 2, 3\}.$$

### Teorema 1 (Exactitud de la longitud mínima $L_{\min}(N)$)
Para todo entero $N \ge 1$, la menor cantidad de letras de $\mathcal{A}$ que suman $N$ es exactamente

$$L_{\min}(N) = q + w(r).$$

*Demostración.* La escritura canónica voraz `ת`$^q$ seguida de a lo sumo una centena $\{100,200,300\}$, una decena $\{10,\dots,90\}$ y una unidad $\{1,\dots,9\}$ usa exactamente $q + w(r)$ letras, luego $L_{\min}(N) \le q + w(r)$. Para ver la cota inferior, supongamos que una combinación de $L$ letras usa $q' \le q$ copias de `ת` (`400`) y $m = L - q'$ letras menores que `400`, cuya suma debe valer $400(q - q') + r$.
- Si $q' = q$, las $m$ letras menores que `400` suman $r = 100h + 10t + u < 400$. Como cada letra de $\mathcal{A} \setminus \{400\}$ tiene un único dígito decimal no nulo, si $m < w(r)$ o bien falta cubrir una de las posiciones decimales no nulas de $r$, o bien hace falta un acarreo desde unidades o decenas, lo cual exige al menos dos letras de esa posición y aumenta el total de letras en vez de reducirlo. Por tanto $m \ge w(r)$ y $L \ge q + w(r)$.
- Si $q' = q - 1$, la suma de las $m$ letras menores que `400` es $400 + r \ge 400$, y como cada letra vale a lo sumo `300`, necesariamente $m \ge 2$. Si $m = 2$, el máximo alcanzable con dos letras $< 400$ es $300 + 300 = 600$, y las únicas sumas $\ge 400$ de dos letras $< 400$ son `400` ($r=0$, donde $q+w(0)=q < q-1+2$), `500 = 300+200` ($r=100$, donde $q+w(100)=q+1 = q-1+2$) y `600 = 300+300` ($r=200$, donde $q+w(200)=q+1 = q-1+2$). Si $m = 3$, el máximo es $900$ y las únicas sumas con $w(r) = 3$ requerirían $q + 3 > (q - 1) + 3$, imposible porque tres letras $< 400$ con suma $400 + 100h + 10t + u$ y $t > 0, u > 0$ tienen a lo sumo una letra de unidades ($\le 9$) y una de decenas ($\le 90$), dejando a la tercera letra $\ge 400 + 100h - 99 > 300$, contradicción. Si $q - q' \ge 2$, entonces $400(q - q') + r \ge 800$, lo que exige $m \ge \lceil (800 + r)/300 \rceil \ge 3 \ge q - q' + w(r)$. En todos los casos $L \ge q + w(r)$. $\blacksquare$

*(Verificado computacionalmente contra programación dinámica exacta en `1..40.000` con `0` discrepancias).*

---

## 2. Ley del Piso Constante (`400` enteros y `160` candidatos a primo por piso para $L \ge 3$)

A diferencia de la escritura con bloques de miles (donde con 2 letras ya se podía saltar a millones o miles de millones), en el espacio aditivo puro sin base **cada piso horizontal $L$ es finito, cerrado y de ancho constante desde el Piso 3 hasta el infinito**:

| Piso vertical $L$ | Enteros exactos en el piso | Rango $[N_{\min}, N_{\max}]$ | Casilleros candidatos a primo ($\gcd(N,10)=1$) | Primos reales verificados |
|---:|---:|---:|---:|---:|
| **$L = 1$** | `22` | `1 .. 400` | `5` (`{2,5}` + `{1,3,7,9}` sin `1` primo) | **`4`** (`ב=2, ג=3, ה=5, ז=7`) |
| **$L = 2$** | `157` | `11 .. 800` | `62` | **`28`** (`11 = יא` hasta `409 = תט`) |
| **$L = 3$** | **`400`** | `111 .. 1.200` | **`160`** | **`70`** *(récord absoluto universal)* |
| **$L \ge 3$ (general)** | **`400`** | $[400(L-3)+111,\; 400L]$ | **`160`** | Decrece suavemente $\sim \frac{400}{\ln(400L)}$ |

*Por qué todo piso $L \ge 3$ mide exactamente `400` (= `ת`):* para cada resto $r \in \{1, \dots, 399\}$ se tiene $w(r) \in \{1,2,3\}$, por lo que $q = L - w(r) \ge 0$ define un **único** entero $N = 400(L - w(r)) + r$ en el piso $L$, más el múltiplo puro $400L$ (`ת`$^L$, correspondiente a $r = 0$). De esos `400` enteros, exactamente $\varphi(400/40) \cdot 16 = 4 \times 10 \times 4 = 160$ terminan en `{1, 3, 7, 9}`.

---

## 3. Las 22 Posiciones Horizontales: 3 Columnas Prohibidas, 2 Chispas y 17 Columnas Eternas

Al ordenar las 22 letras horizontalmente (`1 = א` hasta `22 = ת`) y subir por los **`2.500.000` pisos completos** hasta `1.000.000.000` (**`50.847.534` primos** en total, de los cuales `50.847.510` caen en los pisos completos `1..2.500.000` y `24` en la frontera parcial de los pisos `2.500.001` y `2.500.002`), la ocupación exacta columna por columna en forma canónica mínima es:

| Columna | Letra | Valor | Primos `< 10⁹` que la contienen | Fichas totales acumuladas | Rol estructural en el edificio vertical |
|---:|:---:|---:|---:|---:|---|
| 1 | **א** | 1 | `12.711.386` (`25,00 %`) | `12.711.386` | Columna eterna de unidad (`0` o `1` ficha) |
| 2 | **ב** | 2 | **`1`** | **`1`** | Chispa única del Piso 1 (`p = 2`); vacía para $L \ge 2$ |
| 3 | **ג** | 3 | `12.712.499` (`25,00 %`) | `12.712.499` | Columna eterna de unidad (`0` o `1` ficha) |
| 4 | **ד** | 4 | **`0`** | **`0`** | **Cañón vacío eterno (prohibida en todo primo)** |
| 5 | **ה** | 5 | **`1`** | **`1`** | Chispa única del Piso 1 (`p = 5`); vacía para $L \ge 2$ |
| 6 | **ו** | 6 | **`0`** | **`0`** | **Cañón vacío eterno (prohibida en todo primo)** |
| 7 | **ז** | 7 | `12.712.314` (`25,00 %`) | `12.712.314` | Columna eterna de unidad (`0` o `1` ficha) |
| 8 | **ח** | 8 | **`0`** | **`0`** | **Cañón vacío eterno (prohibida en todo primo)** |
| 9 | **ט** | 9 | `12.711.333` (`25,00 %`) | `12.711.333` | Columna eterna de unidad (`0` o `1` ficha) |
| 10 | **י** | 10 | `5.085.074` (`10,00 %`) | `5.085.074` | Columna eterna de decena (`0` o `1` ficha) |
| 11 | **כ** | 20 | `5.084.155` (`10,00 %`) | `5.084.155` | Columna eterna de decena (`0` o `1` ficha) |
| 12 | **ל** | 30 | `5.084.456` (`10,00 %`) | `5.084.456` | Columna eterna de decena (`0` o `1` ficha) |
| 13 | **מ** | 40 | `5.084.002` (`10,00 %`) | `5.084.002` | Columna eterna de decena (`0` o `1` ficha) |
| 14 | **נ** | 50 | `5.085.671` (`10,00 %`) | `5.085.671` | Columna eterna de decena (`0` o `1` ficha) |
| 15 | **ס** | 60 | `5.084.994` (`10,00 %`) | `5.084.994` | Columna eterna de decena (`0` o `1` ficha) |
| 16 | **ע** | 70 | `5.085.432` (`10,00 %`) | `5.085.432` | Columna eterna de decena (`0` o `1` ficha) |
| 17 | **פ** | 80 | `5.084.257` (`10,00 %`) | `5.084.257` | Columna eterna de decena (`0` o `1` ficha) |
| 18 | **צ** | 90 | `5.084.184` (`10,00 %`) | `5.084.184` | Columna eterna de decena (`0` o `1` ficha) |
| 19 | **ק** | 100 | `12.711.655` (`25,00 %`) | `12.711.655` | Columna eterna de centena (`0` o `1` ficha) |
| 20 | **ר** | 200 | `12.712.908` (`25,00 %`) | `12.712.908` | Columna eterna de centena (`0` o `1` ficha) |
| 21 | **ש** | 300 | `12.710.978` (`25,00 %`) | `12.710.978` | Columna eterna de centena (`0` o `1` ficha) |
| 22 | **ת** | 400 | `50.847.456` (`99,99985 %`) | **`61.848.754.807.172`** | **Columna ascensor vertical ($q = \lfloor N/400\rfloor$ fichas)** |

### Propiedad de separación binaria vs. ascensor vertical
En la forma canónica mínima:
1. **Las primeras 21 columnas (`א..ש`) son estrictamente binarias (`0` o `1` ficha):** jamás llevan 2 fichas de la misma letra, porque duplicar cualquier letra $< 400$ o bien se colapsa en una sola letra mayor (`2+2=4`, `50+50=100`, `200+200=400`), o bien empata en longitud con la descomposición canónica mayor (`300+300 = 400+200`).
2. **Las 3 columnas pares `ד (4)`, `ו (6)` y `ח (8)` tienen `0` primos en todo el universo infinito.** *(Nota sobre empates no canónicos:* solo en el Piso 2 y pisos superiores con descomposición alternativa no voraz —por ejemplo `11 = יא = חג = זד = וה`— pueden aparecer letras pares sumadas a otra letra de distinta paridad, pero en la escritura canónica de menor residuo jamás intervienen).*
3. **Toda la altura vertical hacia el infinito se acumula exclusivamente apilando fichas en la columna 22 (`ת = 400`).**

---

## 4. Agrupación Exacta de Todos los Primos en 4 Formas Mínimas de Letras

Dejando aparte las `4` semillas de una sola letra del Piso 1 (`ב, ג, ה, ז`), **el 100 % de los números primos del universo pertenece a una de 4 Formas Mínimas de Letras** según qué grupos de las 22 columnas enciende junto a la columna `ת`:

| Forma mínima | Patrón de letras en el piso $L$ | Casilleros por piso ($L \ge 3$) | Proporción teórica | Primos reales `< 10⁹` (`50.847.534`) | Proporción observada |
|---|---|---:|---:|---:|---:|
| **Semillas ($L=1$)** | `U` (`ב, ג, ה, ז`) | — | — | `4` | `0,00001 %` |
| **Forma I** | `ת`$^{L-1} + U$ (`400(L-1) + {א,ג,ז,ט}`) | `4 / 160` | **`2,500 %`** | **`1.271.032`** | **`2,500 %`** |
| **Forma II** | `ת`$^{L-2} + D + U$ (`400(L-2) + {י..צ} + {א,ג,ז,ט}`) | `36 / 160` | **`22,500 %`** | **`11.440.957`** | **`22,501 %`** |
| **Forma III** | `ת`$^{L-2} + C + U$ (`400(L-2) + {ק,ר,ש} + {א,ג,ז,ט}`) | `12 / 160` | **`7,500 %`** | **`3.814.273`** | **`7,500 %`** |
| **Forma IV** | `ת`$^{L-3} + C + D + U$ (`400(L-3) + {ק,ר,ש} + {י..צ} + {א,ג,ז,ט}`) | `108 / 160` | **`67,500 %`** | **`34.321.268`** | **`67,499 %`** |

**Conexión directa con los cuartetos primos `400k + {1, 3, 7, 9}`:**
Cada cuarteto primo `400k + {1, 3, 7, 9}` estudiado en `whyNot` es exactamente un **piso $L = k + 1$ donde los 4 casilleros de la Forma I se encienden al mismo tiempo (`4/4`)**. El primer piso del universo con su fila de Forma I completa es **`L = 620`** (`619` copias de `ת` + `{א, ג, ז, ט}` = `{247.601, 247.603, 247.607, 247.609}`), seguido de `L = 1.298` y `L = 2.795`; el ensayo `#8.032` (`k = 50.057.605`) es exactamente la Forma I completa del **Piso `L = 50.057.606`**.

---

## 5. Unicidad vs. Combinaciones Múltiples y Récords en `2.500.000` Pisos

- **Piso `L = 2` (`28` primos entre `11` y `409`):** de los `28` primos de 2 letras, **`25` tienen combinación mínima única** en todo el alfabeto hebreo (como `19 = יט`, `23 = כג`, `401 = תא`, `409 = תט`). Únicamente **`3` primos** admiten más de un par de letras:
  - `11` (`5` pares: `יא, טב, חג, זד, וה`)
  - `13` (`4` pares: `יג, טד, חה, זו`)
  - `17` (`2` pares: `יז, טח`)
- **Piso `L = 3` (`70` primos entre `113 = קיג` y `809 = תתט` — Récord Universal):** es el **piso con más números primos de toda la torre** entre los `2.500.000` pisos completos (`< 10⁹`), superando por `11` primos al segundo máximo (`L = 5`, con `59` primos). De sus `70` primos, **`49` tienen combinación mínima única de 3 letras** y `21` admiten empates de 3 letras (por ejemplo `607 = תרז = ששז`).
- **Cero pisos vacíos en `2.500.000` pisos (`N \le 10^9`):** ningún piso entre `L = 1` y `L = 2.500.000` queda a oscuras (`0` pisos con `0`, `1`, `2` o `3` primos). Para $L \ge 3$, el mínimo observado hasta mil millones es **`5` primos**, alcanzado en exactamente `7` pisos (el primero es **`L = 902.562`**, con los cinco primos `361.023.833`, `361.023.913`, `361.023.931`, `361.023.979` y `361.024.309`).

---

## 6. Reproducción Independiente

Desde la raíz del repositorio:

```sh
python3 -B investigacion/espacio-vertical-22/verificar_espacio_vertical.py
(cd investigacion/espacio-vertical-22 && shasum -a 256 -c SHA256SUMS)
```

Archivos incluidos en este paquete:
- `INFORME.md`: demostración algebraica y resultados del censo de `2.500.000` pisos verticales.
- `pisos_verticales.csv`: tabla exacta de los pisos `L = 1..30`, los primeros pisos con cuarteto completo de Forma I (`L = 620, 1.298, 2.795`), el piso mínimo (`L = 902.562`) y pisos hito hasta `L = 2.500.000`.
- `verificar_espacio_vertical.py`: verificador independiente en Python 3.9+ que comprueba programación dinámica vs. fórmula cerrada $L_{\min}(N) = q + w(r)$, ancho constante `400`/`160`, columnas prohibidas, unicidad en Pisos 2 y 3, división entera directa y paridad exacta con `pisos_verticales.csv`.
- `SHA256SUMS`: sumas de verificación criptográfica SHA-256.
