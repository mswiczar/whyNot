# Cuatro letras después de `ת` y el límite general de primos simultáneos

Este estudio responde dos preguntas abiertas a continuación de [tres-letras](../tres-letras/INFORME.md) y [nuevos-hallazgos](../nuevos-hallazgos/INFORME.md):

1. ¿Aparecen **20 primos simultáneos en 5 cuartetos completos** (`400k + b + {1, 3, 7, 9}`) con `k·ת + 4 letras` en el horizonte de `20` billones (o `1.000` billones) de letras `ת`, y qué nuevas constelaciones de `16` primos destraba la cuarta letra?
2. **¿Hasta qué cantidad de primos simultáneos se puede llegar** en función de la cantidad $L$ de letras finales después del prefijo de `k` letras `ת`?

Todas las afirmaciones y cada uno de los primos reportados se comprueban por **división entera directa hasta $\lfloor\sqrt{n}\rfloor$** en [verificar_cuatro_letras.py](verificar_cuatro_letras.py).

---

## 1. Búsqueda de `20` primos (`5` cuartetos) y hallazgos de `16` primos (`4` cuartetos) en `k·ת + 4 letras`

Con `4` letras finales después de `k` copias de `ת` existen `93` bases de cuarteto y `13.130` familias matemáticamente admisibles de `5` cuartetos (`20` primos).

### 1.1. Resultado exacto para `20` primos en `k·ת + 4 letras`

La suma exacta de las series singulares de Hardy–Littlewood sobre las `13.130` familias es $\sum \mathfrak{S} = 7,004 \times 10^{14}$ (máximo individual $\mathfrak{S}_{\max} = 4,586 \times 10^{11}$ en `180, 360, 600, 780, 1200`). Debido al denominador $(\ln(400k))^{20}$, la esperanza matemática acumulada es:

- Hasta $k = 2 \times 10^{13}$ (`20` billones de `ת`): **$E \approx 0,0038$**
- Hasta $k = 10^{15}$ (`1.000` billones de `ת`): **$E \approx 0,013$**
- Hasta $k = 10^{16}$: **$E \approx 0,035$** (recién cruza $E = 1$ alrededor de $k \approx 3 \times 10^{18}$).

Ejecutamos en C++17 el barrido completo con rueda modular $M = 3 \cdot 7 \cdot 11 \cdot 13 \cdot 17 \cdot 19 \cdot 23 \cdot 29 = 646.969.323$ sobre **las `13.130` familias completas hasta $k = 2 \times 10^{13}$** y sobre **las `200` familias de mayor densidad hasta $k = 10^{15}$** (`4,62 \times 10^{17}` combinaciones posición-familia evaluadas), confirmando exactamente **`0` soluciones de 20 primos en 5 cuartetos con 4 letras** en ese dominio.

### 1.2. Seis constelaciones de `16` primos (`4` cuartetos) que destraban lo imposible en 3 letras

En `k·ת + 3 letras` (`11.328` familias en 4 letras frente a `738` en 3 letras) solo existía un caso en 20 billones (`k = 3.215.009.637.779`, bases `20, 140, 260, 470`), que carecía de simetría central y exigía usar una `ת` extra en la última fila. Con `4` letras aparecen **6 constelaciones verificadas**, incluyendo las dos propiedades que eran imposibles en 3 letras:

| Tipo de hallazgo | Prefijo `k` (`× ת`) | Bases `b` de los 4 cuartetos | Menor primo → Mayor primo | Propiedad nueva demostrada |
|---|---:|---|---|---|
| **1.ª Simétrica (Teseracto 4D)** | `210.454.942.216` | `30, 240, 630, 840` | `84.181.976.886.431` → `…887.249` | `15×` antes que en 3L; centro único `84.181.976.886.840`; teseracto aditivo 4D `P + {0,2} + {0,6} + {0,210} + {0,600}` |
| **1.ª Pura sin `ת` extra** | `495.476.754.128` | `200, 290, 380, 620` | `198.190.701.651.401` → `…651.829` | `6,5×` antes que en 3L; las 16 colas (`201..629`) usan solo 4 letras `< 400` (`א` a `ש`, p. ej. `629 = ט+כ+ש+ש`) |
| General #3 | `1.311.664.183.041` | `160, 400, 610, 1000` | `524.665.673.216.561` → `…217.409` | Saltos `+240, +210, +390` |
| General #4 | `1.382.962.817.064` | `160, 370, 490, 880` | `553.185.126.825.761` → `…826.489` | Saltos `+210, +120, +390` |
| Pura sin `ת` extra #2 | `3.215.009.637.779` | `20, 140, 260, 470` | `1.286.003.855.111.621` → `…112.079` | En 4 letras `479 = ט+ע+ק+ש` elimina la `ת` extra que necesitaba en 3 letras |
| **2.ª Simétrica (Teseracto 4D)** | `10.643.671.969.678` | `270, 570, 900, 1200` | `4.257.468.787.871.471` → `…872.409` | Teseracto aditivo 4D `P + {0,2} + {0,6} + {0,300} + {0,630}` reflejado en `…871.940` |

### 1.3. Récords en `k = 1` y `k = 2` con `k·ת + 4 letras` (sin exigir cuartetos `{1,3,7,9}`)

- **En `k = 1` (`400` + 4 letras):** aparecen **`139` primos distintos simultáneos** entre `409` y `1.999` (**`111` de ellos sin ninguna `ת` extra**, entre `409` y `1.307`), frente a los `80` primos de 3 letras. Dentro de ese mismo `k = 1`, `12` rectángulos primos disjuntos con pasos `(+30, +84)` forman una **caja cartesiana `12 × 2 × 2` de `48` primos simultáneos**.
- **En `k = 2` (`800` + 4 letras):** aparecen **`39` parejas primas perfectamente simétricas (`78` primos)** reflejadas alrededor de **`1.260 = 6 × 210`** (cada pareja suma `2.520 = 12 × 210`, múltiplo del primorial `2 × 3 × 5 × 7`).

---

## 2. ¿Hasta qué cantidad de primos simultáneos podemos llegar en general?

La respuesta matemática exacta depende de si la cantidad de letras finales $L$ se mantiene fija o puede crecer:

### 2.1. Techo matemático exacto para cada cantidad fija $L$ de letras finales

En estas diez longitudes los filtros de primos pequeños establecen el máximo de cuartetos admisibles y una cota para los primos individuales. Las columnas de máximos se refieren a la admisibilidad modular. La última columna recoge ejemplos efectivamente alcanzados.

| Letras finales $L$ | Bases de cuarteto (con `ת` / sin `ת`) | Máximo exacto en cuartetos (con `ת` extra) | Máximo exacto en cuartetos (sin `ת` extra, letras `< 400`) | Cota modular de primos sueltos (`mod ≤ 43`) | Primos sueltos reales ya en `k = 1` | Mayor récord de cuartetos completos verificado |
|---:|---:|---:|---:|---:|---:|---|
| **1** | `1` / `1` | **4 primos** (1c) | **4 primos** (1c) | `4` | `2` | **4 primos** (`k = 619`: `247.601, 247.603, 247.607, 247.609`) |
| **2** | `13` / `12` | **12 primos** (3c) | **12 primos** (3c) | `31` | `23` | **12 primos** (`k = 3.925.939.957.153`, sin `ת` extra) |
| **3** | `53` / `42` | **24 primos** (6c) | **24 primos** (6c) | `98` | `80` | **16 primos** (`k = 3.215.009.637.779`; `12` en `k = 39`) |
| **4** | `93` / `72` | **36 primos** (9c) | **32 primos** (8c) | `155` | **`139`** (`111` sin `ת`) | **16 primos simétricos / sin `ת` extra** (`k = 210.454.942.216` y `k = 495.476.754.128`; `12` ya en `k = 3`) |
| **5** | `133` / `102` | **44 primos** (11c) | **40 primos** (10c) | `214` | **`192`** | **16 primos** ya en **`k = 2`** (`821..2.089`) |
| **6** | `173` / `132` | **52 primos** (13c) | **44 primos** (11c) | `269` | **`241`** | **16 primos** ya en **`k = 1`** (`821..2.089`) |
| **7** | `213` | **56 primos** (14c) | **52 primos** (13c) | `330` | **`293`** | **16 primos** en `k = 1` |
| **8** | `253` | **64 primos** (16c) | **56 primos** (14c) | `387` | **`346`** | **20 primos (5 cuartetos)** ya en **`k = 2`** (`821..3.259`) |
| **9** | `293` | **72 primos** (18c) | — | — | `399` | **24 primos (6 cuartetos)** en **`k = 2`** (`821..3.469`) y **20 primos** en **`k = 8.780`** (`3.512.051..3.514.549`) |
| **10** | `333` | **76 primos** (19c) | — | — | `453` | **24 primos (6 cuartetos)** ya en **`k = 1`** (`821..3.469`) |

*(Nota: cuando las $L$ letras finales incluyen copias adicionales de `ת = 400`, el efecto aritmético es ampliar el intervalo de `[400k, 400k + 300L]` a `[400k, 400k + 400L]`. Por eso las dos columnas —con y sin `ת` extra— se reportan por separado).*

### 2.2. Qué ocurre al crecer el número de letras

La [ley general de los cuartetos](../ley-cuartetos/LEY.md) precisa el conteo anterior. Las bases forman un intervalo de decenas y tres puntos aislados. Para $L\ge2$ hay exactamente $40L-66-\lceil(L-1)/10\rceil$ bases. El primer primo que frena el objetivo $3(L-1)$ es el 19 con cinco letras, el 17 con seis y el 13 para toda longitud desde siete.

El [censo ampliado](../ley-cuartetos/INFORME.md) distingue los máximos modulares de los récords de primalidad comprobados. Por ejemplo, para cuatro letras hay familias admisibles de nueve cuartetos. Sigue abierta la existencia de un prefijo que produzca los 36 primos de una de ellas.

El [orden de crecimiento corregido](../ley-cuartetos/ASINTOTICA.md) del máximo modular es $\Theta(L/(\log L)^4)$. Para cuartetos efectivamente primos se deduce la cota superior del mismo orden. El crecimiento ilimitado de los casos efectivos sería una consecuencia de la conjetura de las tuplas primas.

En una computadora personal se observaron estos ejemplos.

  - Si **no** se exigen cuartetos `{1,3,7,9}`, ya en `k = 1` se obtienen **cientos o miles de primos simultáneos al instante** (`139` con 4 letras, `346` con 8 letras, `453` con 10 letras).
  - Si se exigen **cuartetos completos `{1,3,7,9}` con pocas letras ($L = 3, 4$)**, cada cuarteto extra divide la densidad por $(\ln N)^4 \approx 1,5 \times 10^6$, dejando a **`16` primos (4 cuartetos)** como frontera práctica de laptop para $L \le 4$, mientras que para $L \ge 8$ los **`20` y `24` primos en cuartetos completos** emergen de inmediato en $k$ pequeño.

---

## 3. Reproducción directa

```sh
python3 -B investigacion/cuatro-letras/verificar_cuatro_letras.py
```
