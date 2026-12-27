# Cuadrados mágicos `3×3` de nueve primos con las mismas letras hebreas

Un cuadrado mágico `3×3` de nueve números enteros positivos distintos está parametrizado de forma exacta (teorema de Édouard Lucas) por un centro $c$ y dos pasos positivos $0 < h_1 < h_2$ con $h_2 \neq 2h_1$:

$$
\begin{pmatrix}
c - h_1 & c + h_1 + h_2 & c - h_2 \\
c + h_1 - h_2 & c & c - h_1 + h_2 \\
c + h_2 & c - h_1 - h_2 & c + h_1
\end{pmatrix}
$$

Las tres filas, las tres columnas y las dos diagonales suman la misma constante mágica $M = 3c$, y el conjunto de las nueve celdas coincide con la red bidimensional $\{P + i\,h_1 + j\,h_2 : i, j \in \{0, 1, 2\}\}$ de origen $P = c - h_1 - h_2$ (el análogo de orden `3` y dimensión `2` de los hipercubos de Hilbert $\{0, 1\}^d$ estudiados en `whyNot`).

---

## 1. Por qué este fenómeno pertenece exclusivamente a la Guematría Clásica de 22 letras

Para que un mismo movimiento elemental entre dos bloques pueda aplicarse **dos veces seguidas con idéntico incremento** ($i = 0 \to 1 \to 2$) conservando el multiconjunto global de símbolos sin acarreo:

- **En base 10 (dígitos arábigos):** pasar de `(0, 8)` a `(4, 4)` y a `(8, 0)` cambia el inventario de dígitos (`{0, 8} ≠ {4, 4}`). Ningún movimiento entre dos posiciones decimales puede repetirse dos veces conservando las cifras.
- **En Guematría Sofit (27 letras):** como `800` se escribe con una sola letra final (`ף = 800`) y `400` con `ת`, la transición `(—, ף) → (ת, ת) → (ף, —)` cambia las letras (`{ף} ≠ {ת, ת}`).
- **En Guematría Clásica (22 letras):** `800` se representa mediante **dos copias idénticas de tav (`תת = 400 + 400`)**, de modo que `(—, תת) → (ת, ת) → (תת, —)` (o con centena `ק = 100`: `(ק, תתק) → (תק, תק) → (תתק, ק)`) desliza **una sola `ת` por paso** y conserva intacto el inventario de letras en los tres estados.

---

## 2. Resultado del censo exhaustivo hasta `1.000.000.000` (`50.847.534` primos)

Agrupando exhaustivamente los `50.847.534` números primos menores que `10⁹` por su inventario exacto de letras en bloques de tres cifras:

| Dominio y notación | Primos examinados | Cuadrados mágicos `3×3` de `9/9` primos |
|---|---:|---:|
| Hasta 6 cifras (`< 10⁶`), clásica y sofit | `78.498` | **`0`** |
| Hasta 9 cifras (`< 10⁹`), **Sofit (27 letras)** | `50.847.534` | **`0`** |
| Hasta 9 cifras (`< 10⁹`), **Clásica (22 letras)** | `50.847.534` | **Exactamente `3`** |

### El cuadrado mágico primo de menor suma mágica (solo 8 letras hebreas: `א ה מ מ צ ק ת ת`)

Con origen $P = 40.045.991$, pasos $h_1 = 399.600$ (riel de `ת` entre Unidades y Miles) y $h_2 = 49.999.950$ (articulación `מ|תתקצא → צ|תתקמא → קמ|תתצא` porque $90 - 40 = 50$ y $100 - 50 = 50$), centro $c = 90.445.541$ y **constante mágica $M = 271.336.623$**:

| Fila 1 | Fila 2 | Fila 3 | Suma |
|---:|---:|---:|---:|
| **`90.045.941`** (`צ״מה׳תתקמא`) | **`140.845.091`** (`קמ״תתמה׳צא`) | **`40.445.591`** (`מ״תמה׳תקצא`) | `271.336.623` |
| **`40.845.191`** (`מ״תתמה׳קצא`) | **`90.445.541`** (`צ״תמה׳תקמא`) | **`140.045.891`** (`קמ״מה׳תתצא`) | `271.336.623` |
| **`140.445.491`** (`קמ״תמה׳תצא`) | **`40.045.991`** (`מ״מה׳תתקצא`) | **`90.845.141`** (`צ״תתמה׳קמא`) | `271.336.623` |

Las 3 columnas y las 2 diagonales suman también `271.336.623`. Los 9 primos usan **exactamente las mismas 8 letras (`א ה מ מ צ ק ת ת`)** y en base 10 quedan partidos en **5 conjuntos distintos de cifras**. Los otros dos únicos ejemplos menores que `10⁹` comienzan en `24.139.649` ($M = 687.433.317$, 9 letras `דטטכלמקרת`) y `39.224.981` ($M = 1.452.688.593$, 10 letras `אדטכלפקרתת`).

---

## 3. Censo exhaustivo de rieles estrictos de `ת` en cuatro bloques (`< 10¹²`)

En cuatro bloques $(B_3, B_2, B_1, B_0)$, dos pares disjuntos de bloques pueden operar simultáneamente como **rieles puros de `ת`** (cada paso horizontal y cada paso vertical traslada exactamente una `ת` entre los mismos dos bloques). El censo completo sobre los `1.920.000.000` orígenes posibles encontró **`149` cuadrados mágicos `3×3` estrictos** (`112` de paridad $B_0\to B_2, B_1\to B_3$; `17` adyacentes $B_0\to B_1, B_2\to B_3$; `20` cruzados $B_1\to B_2, B_0\to B_3$), de los cuales **`77` tienen longitud uniforme de 12 cifras** y **`21` tienen sus 9 primos en `9` conjuntos de dígitos decimales totalmente distintos**:

1. **Menor origen global estricto (y `9/9` familias decimales distintas):**
   $P = 1.185.803.863$, $h_1 = 399.600.000$, $h_2 = 399.999.999.600$, centro $c = 401.585.403.463$, **suma mágica $M = 1.204.756.210.389$**, **11 letras fijas `א ג ג ה ס פ ק ת ת ת ת`**. Ningún par de sus 9 primos comparte cifras en base 10.
2. **Menor origen estricto por paridad (y `9/9` familias decimales distintas):**
   $P = 1.193.829.817$, $h_1 = 399.999.600$, $h_2 = 399.999.600.000$, centro $c = 401.593.429.417$, **suma mágica $M = 1.204.780.288.251$**, **12 letras fijas `א ג ז ט י כ צ ק ת ת ת ת`**.
3. **Primer cuadrado mágico estricto uniforme de 12 cifras exactas:**
   $P = 100.069.822.841 \to 900.869.022.041$, $h_1 = 399.999.600$, $h_2 = 399.999.600.000$, centro $c = 500.469.422.441$, **suma mágica $M = 1.501.408.267.323$**, **11 letras fijas `א ב ט כ מ ס ק ת ת ת ת`**.

---

## 4. Reproducción directa

```sh
python3 -B investigacion/cuadrados-magicos/verificar_cuadrados_magicos.py
```
