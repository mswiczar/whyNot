# Revisión independiente (Carbon): cuartetos primos `400k + {1, 3, 7, 9}` y antecedentes de hipercubos

> **Nota sobre el entorno auditado:** En el repositorio local `/Users/moshe/Documents/whyNot` está presente la carpeta `investigacion/hipercubos` (`v2.0.2`), mientras que los archivos externos citados en el enunciado (`ensayos/prueba-8032`, `serie/`, `revisar.py`) no estaban copiados en el árbol local. Esto permitió cumplir de manera estricta la condición de **recalcular todo desde cero sin reutilizar ninguno de los programas originales**, sobre exactamente la misma plataforma (`Python 3.9.6` y `Apple Clang -O3` en `macOS arm64`).

Todos los programas y datos generados en esta revisión están disponibles en `investigacion/cuartetos/`:
- `auditar_exactitud.c`: recálculo exhaustivo desde `k = 1` hasta `k = 52.500.000` (y catálogo `catalogo_verificado.csv`).
- `benchmark_metodos.py`: benchmark controlado de 7 métodos exactos (6 calentamientos + 102 repeticiones rotadas en `8.032`, más los 100 intervalos `7.932–8.031`).
- `senal_letras_y_teoria.py`: casos límite de la regla del centro, deducción analítica de Mertens–Buchstab y prueba ciega prefijada sobre 200 cuartetos nuevos (`#8.033` a `#8.232`).

---

## 1. Síntesis ejecutiva: qué se reprodujo, qué se refutó y qué queda abierto

| Punto evaluado | Veredicto | Evidencia reproducible |
|---|---|---|
| Conteos históricos (`734` hasta `2.499.999` y `7.289` en `2.500.000..49.999.999`) | **Reproducido exacto** | `734 + 7.289 = 8.023` cuartetos verificados desde `k = 1` (`#1` en `k = 619`). |
| Tabla de los 9 ensayos (`8.024` a `8.032`: propuestas, reales y puestos) | **Reproducida exacta** | Los 9 renglones coinciden dígito por dígito; en `8.032` las `9.107` filas previas son compuestas y el filtro `mod 21` deja exactamente `1.301` posiciones. |
| Afirmación en prosa en `8.032`: *«incluso el fijo hasta 9.973 eligió el mismo candidato»* | **Refutada** | En `8.032` sobreviven **5 falsos positivos** al filtro `<= 9.973` antes de `50.057.605`. El primero es **`k = 50.049.982`** (`20.019.992.801/03/07` primos y `20.019.992.809 = 103.643 × 193.163`, al `73,25 %` de la raíz). `50.057.605` queda **6.º**, no 1.º. *(En `8.031` sí era único sobreviviente: probable arrastre de texto entre ensayos).* |
| ¿Se puede hallar el siguiente cuarteto con **menos trabajo y exactitud total** en Python 3.9.6? | **Sí (`10,0×` más rápido que `Centro` óptimo / `33×` vs `11,32 ms`)** | En `8.032` con tabla lista: `Centro` sin asignaciones mide `3,381 ms`; **Criba corta (`p <= 1009`) + `math.gcd` primorial** (divisibilidad pura) baja a **`0,745 ms`** (`-78 %`, gana `100/100` tramos); **Criba corta (`p <= 541`) + testigo exacto de Fermat + confirmación exacta por divisibilidad** baja a **`0,338 ms`** (`-90 %`, gana `100/100` tramos). |
| Contraste con criba segmentada completa hasta `142.489` | **Depende del régimen (tramo único vs lote)** | Para **un solo cuarteto siguiente** (`Δk ~ 6.500`), la criba segmentada completa **pierde 99 de 100 tramos** (`4,96 ms` vs `3,38 ms`) por el costo fijo de inicializar 53.000 desplazamientos de primos grandes. Para **barrer 100 cuartetos juntos** (`Δk = 652.014`), **arrasa**: `16,05 ms` en total (`0,161 ms` por cuarteto, `15,6×` más rápida que `Centro`). |
| Tasa histórica del `75 %` (`82,17 %` al 1.º y `96,89 %` al Top-2) | **Explicada por teoría analítica clásica** | La integral de semiprimos de Mertens–Buchstab predice sin parámetros libres **`82,31 %`** al 1.º y **`96,87 %`** al Top-2 (y **`98,92 %`** al `98,4375 %` frente al `98,85 %` observado). Además, detenerse al `75 %` y luego confirmar hasta el `100 %` hace **exactamente las mismas divisiones totales** que ir directo al `100 %`. |
| Señal propia de las letras (a igual información modular y presupuesto) | **Refutada ventaja en 200 tramos ciegos (`8.033–8.232`)** | Con filtro `<= 9.973` (`M = 4`), el control modular (`Primer candidato`) acierta **`52/200` (`26,0 %`)** frente a **`31/200` (`15,5 %`)** de mínima longitud de letras y **`31/200`** de máxima repetición, ahorrando además `217.278` divisiones al confirmar minimalidad. |
| Demostración de existencia de 32 primos de 135 y 300 cifras (`CINCO.md`) | **Verificada correcta (y óptima para ese lema)** | La cadena Cauchy–Schwarz + convexidad + independencia de segmentos sin acarreo en `CINCO.md` y `verificar_existencia.py` es rigurosa. Con esa cota `firmas(m)`, `45` bloques (`135` cifras: `4,5,7,11,18`) es el mínimo entero exacto. Sigue abierto hallar un ejemplo explícito `32/32` con inventario fijo. |

---

## 2. Error fáctico detectado en el ensayo 8.032 (caso reproducible)

En la sección *«Qué significa acertar»* del ensayo `8.032` se afirma:

> *«En este caso todos los filtros ensayados, incluso el fijo hasta 9.973, eligieron el mismo candidato.»*

Al revisar exhaustivamente el intervalo `k ∈ [50.048.498, 50.057.605]`, un filtro de divisibilidad fija hasta `9.973` (con `k mod 21 ∈ {1, 10, 16}`) deja pasar **seis** posiciones, cinco de ellas compuestas y anteriores a `50.057.605`:

1. **`k = 50.049.982`** (`k mod 21 = 10`, **1.º candidato del filtro `<= 9.973`**):
   - `20.019.992.801` → **Primo**
   - `20.019.992.803` → **Primo**
   - `20.019.992.807` → **Primo**
   - `20.019.992.809` → **`103.643 × 193.163`** *(menor factor `103.643`, que equivale al `73,25 %` de `isqrt(20.019.992.801) = 141.492`, a solo 1,75 puntos del corte del `75 %` = `106.119`)*.
2. **`k = 50.052.088`** (`min_factor = 12.149` en `400k + 9 = 12.149 × 1.647.941`).
3. **`k = 50.054.602`** (`min_factor = 67.427` en `400k + 7 = 67.427 × 296.941`).
4. **`k = 50.054.671`** (`min_factor = 21.943` en `400k + 7 = 21.943 × 912.449`).
5. **`k = 50.056.429`** (`min_factor = 41.017` en `400k + 1 = 41.017 × 488.153`).
6. **`k = 50.057.605`** (**6.º puesto** bajo `<= 9.973`, cuarteto real `8.032`).

**Diagnóstico de origen:** En el ensayo inmediatamente anterior (`8.031`, tramo `50.047.097..50.048.497`), el filtro fijo `<= 9.973` **sí** deja como único sobreviviente a `[50.048.497]`. La frase era verdadera para el `8.031` y quedó arrastrada o mal atribuida al `8.032`.

---

## 3. Casos límite de la regla del centro (`C = 400k + 5`)

1. **Autodivisibilidad con tabla fija sin cota `p <= isqrt(C + 4)`:**
   El primer cuarteto `400k + {1, 3, 7, 9}` de toda la recta numérica ocurre en **`k = 619`**: `(247.601, 247.603, 247.607, 247.609)` con `isqrt(247.609) = 497`. Como `247.601 > 142.489`, ningún cuarteto de esta familia sufre autodivisibilidad con la tabla particular hasta `142.489`; pero apenas la tabla supera `247.601` (lo que ocurre a partir de `k >= 153.266.000`) o si la regla se aplica a cuartetos generales `p, p+2, p+6, p+8` (como `11, 13, 17, 19`, `C = 15`), recorrer la tabla sin `if p > isqrt(C + 4): break` descarta falsamente el cuarteto en `p = C - 4` porque `C mod (C - 4) = 4`.
2. **Primos pequeños `p < 11`:**
   - Para `p ∈ {2, 3}`, la lista literal `{2, 4, p - 2, p - 4}` contiene valores fuera de `[0, p - 1]` (`4 >= p` y `p - 4 < 0`), por lo que compararla contra `C % p` sin reducir módulo `p` es incorrecto en `p = 2` y solo acierta por accidente en `p = 3` gracias a `{2, 1}`.
   - Para `p = 5`, `C = 400k + 5 ≡ 0 (mod 5)` nunca cae en `{1, 2, 3, 4}`.
   - Para `p = 7`, `{2, 4, 5, 3}` sí son cuatro restos distintos válidos en `[1, 6]`, equivalentes a `k mod 7 ∉ {1, 2, 3}`.
3. ** Extremo `k = 0`:**
   Genera `(1, 3, 7, 9)`. El `1` es unidad (ningún primo lo divide); la fila solo se descarta si se incluye `p = 3` (que divide a `9`) o el filtro `k mod 21 ∈ {1, 10, 16}` (`0 mod 21 = 0`).

---

## 4. Cómo encontrar el siguiente cuarteto con 80 %–90 % menos trabajo (manteniendo exactitud total)

### Por qué `Centro` ganaba ~30 % y cuál era su verdadero cuello de botella

Al separar el efecto del orden de prueba frente al álgebra del centro (`benchmark_metodos.py`):
- Probar los 4 enteros de forma **secuencial** (`is_prime(400k+1) and is_prime(400k+3)...`) con `mod 21` tarda **`142,98 ms`** en `8.032`, porque cada vez que `400k + 1` resulta primo (~15 % de los candidatos), agota los 13.267 primos antes de notar que `400k + 3` era múltiplo de `11`.
- Probar los 4 enteros **intercalando primos** (`n1%p==0 or n2%p==0 or n3%p==0 or n4%p==0`) baja a **`5,020 ms`**, y pasar a **`Centro`** (`r = C % p; r == 2 or r == 4 or r == p-2 or r == p-4`) baja a **`3,381 ms`** (**`-32,65 %`**, reproduciendo la reducción relativa del `30,33 %` del informe).

El cuello de botella restante de `Centro` en Python tiene dos partes:
1. En las ~1.300 posiciones candidatas ejecuta miles de iteraciones de bucle en bytecode Python para primos chicos `11 <= p <= 1.009`.
2. En los pocos candidatos "casi-cuartetos" (y en el cuarteto ganador) recorre uno por uno los **13.267 primos** hasta `141.502`.

### Dos métodos 100 % exactos mucho más rápidos en Python estándar (`stdlib`)

1. **`M5_Criba_Corta_GCD` (divisibilidad elemental pura, sin Fermat):**
   - **Descarte rápido:** criba por tajadas `bytearray` en espacio `k` solo para los 166 primos `11 <= p <= 1.009` (elimina el ~99,7 % de las posiciones a velocidad C de memoria).
   - **Verificación exacta:** como ningún primo `p <= 142.489` puede ser igual a `C ± 2, C ± 4` en este rango, `p` divide a alguno de los cuatro números **si y solo si** divide al polinomio de 137 bits:
     $$F(C) = (C^2 - 4)(C^2 - 16)$$
     Con 8 bloques primoriales precalculados $\Pi_j = \prod p$, evaluar `math.gcd(F(C), Pi_j) == 1` comprueba exactamente **los mismos 13.267 divisores primos** usando aritmética multiprecisión en C dentro de Python.
2. **`M6_Criba_Fermat_Exacto` (testigo exacto de composición + confirmación por divisibilidad):**
   - **Descarte rápido:** criba `bytearray` hasta `p <= 541` (98 primos).
   - **Testigo exacto de composición (Pequeño Teorema de Fermat):** si `pow(2, n - 1, n) != 1`, entonces `2` es un certificado algebraico **100 % exacto** de que `n` es compuesto (cero falsos negativos en toda la matemática). Esto descarta en ~1,5 µs semiprimos altos como `20.004.326.807 = 121.547 × 164.581` (ensayo `8.025`) sin dividir por 11.400 primos.
   - **Confirmación exacta de primalidad:** únicamente cuando los cuatro enteros pasan base 2 (en la práctica, solo en el cuarteto real), se confirma la ausencia total de divisores hasta `isqrt(400k + 9)` mediante `math.gcd(F(C), Pi_j) == 1`.

### Resultados medidos en Python 3.9.6 (`macOS arm64`)

*(Costo separado de preparar tablas una sola vez: lista simple de primos hasta `142.489` = `2,33 ms`; tablas extendidas con inversos modulares y bloques primoriales = `25,83 ms`).*

| Método (todos 100 % exactos, `stdlib`) | Mediana en `8.032` (102 rondas) | IQR en `8.032` | Suma 100 tramos (`7.932–8.031`) | Mediana por tramo (100 tramos) | Victorias vs `Centro` |
|---|---:|---:|---:|---:|---:|
| `M2_Individual_Seq_Mod21` | `142,982 ms` | `140,80–147,67 ms` | `10.616,07 ms` | `73,710 ms` | `0 / 100` |
| `M2b_Intercalado_Mod21` | `5,020 ms` | `4,89–5,20 ms` | — | — | — |
| `M3_Centro_Mod21` *(referencia)* | `3,381 ms` | `3,28–3,55 ms` | `250,55 ms` | `2,034 ms` | — |
| `M4_Criba_Segmentada` *(tramo a tramo)* | `4,963 ms` | `4,86–5,12 ms` | `546,26 ms` | `5,074 ms` | `1 / 100` |
| **`M5_Criba_Corta_GCD`** *(divisibilidad pura)* | **`0,745 ms`** (`4,54×`) | `0,74–0,78 ms` | **`45,81 ms`** | **`0,322 ms`** (`-81,96 %`) | **`100 / 100`** |
| **`M6_Criba_Fermat_Exacto`** | **`0,338 ms`** (`10,00×`) | `0,33–0,36 ms` | **`27,17 ms`** | **`0,216 ms`** (`-88,38 %`) | **`100 / 100`** |
| *Criba segmentada en lote único (100 tramos juntos)* | — | — | *`16,05 ms`* | *`0,161 ms`/cuarteto* | *Régimen por lotes* |

---

## 5. Explicación teórica cerrada del umbral del 75 % y de la ausencia de señal propia

### 5.1. Por qué el 75 % acierta el 82,17 % (ley de semiprimos de Mertens–Buchstab)

Para $N \approx 1{,}05 \times 10^{10}$ (mediana de los 7.296 tramos históricos) y cualquier umbral $\alpha \sqrt{N} > N^{1/3}$, un entero que sobrevive a todos los primos $p \le \alpha \sqrt{N}$ no puede tener tres factores primos: solo puede ser **primo** o un **semiprimo** $q_1 q_2$ con $\alpha \sqrt{N} < q_1 \le \sqrt{N}$. Integrando la densidad asintótica $\int_{\alpha\sqrt{N}}^{\sqrt{N}} \frac{dq_1}{q_1 \ln q_1 \ln(N/q_1)}$ con $\epsilon = \frac{\ln(1/\alpha)}{\ln N}$, el cociente entre semiprimos sobrevivientes y primos es $\ln\frac{1/2 + \epsilon}{1/2 - \epsilon}$. Como para primos grandes ($p > 10^5 \gg 8$) los cuatro miembros del cuarteto no pueden compartir factor primo, la probabilidad de que una fila sobreviviente sea un cuarteto real es:

$$P(\text{acierto al 1.º} \mid \alpha, N) \approx \left(1 + \ln\frac{\ln N + 2\ln(1/\alpha)}{\ln N - 2\ln(1/\alpha)}\right)^{-4}$$

Sin ajustar ningún parámetro libre:
- Para **$\alpha = 0{,}75$**: la fórmula da **`82,31 %`** al 1.º intento (observado: **`82,17 %`**) y $1 - (1 - P)^2 =$ **`96,87 %`** entre los dos primeros (observado: **`96,89 %`**).
- Para **$\alpha = 0{,}984375$**: la fórmula da **`98,92 %`** (observado: **`98,85 %`**).

**Implicación algorítmica:** Cortar al `75 %` sirve para *emitir una conjetura rápida sin confirmar*, pero **no ahorra ni una sola división cuando se exige confirmación exacta del siguiente cuarteto**: toda fila descartada por debajo del `75 %` hace el mismo trabajo en ambos esquemas, y toda fila que supera el `75 %` debe igualmente completarse del `75 %` al `100 %` para confirmarse (o descartarse y seguir).

### 5.2. Por qué el «primer candidato» domina y reordenar por letras no puede reducir el trabajo exacto

1. **Teorema de minimalidad:** Para demostrar con exactitud que $k^*$ es **el menor** $k > k_{\text{prev}}$ con cuatro primos, es obligatorio contar con un certificado de composición para **todas** las posiciones admisibles en $(k_{\text{prev}}, k^*)$. Probar antes un candidato posterior $k_m > k_1$ jamás evita verificar $k_1, \dots, k_{m-1}$; si $k_m > k^*$, todo el trabajo invertido en $k_m$ es pérdida neta.
2. **Invariante modular real de las letras por bloques:** En bloques de tres cifras (`whyNot`), conservar el multiconjunto de letras conserva la suma de bloques $S$, y como $1.000 \equiv 1 \pmod{999}$ ($999 = 27 \times 37$), fija $N \bmod 27$ y $N \bmod 37$. Una vez que el filtro modular ya probó $p \le 97$ (que incluye a `3` y `37`), el inventario de letras no aporta congruencias nuevas módulo primos $p > 97$. Además, en un proceso de supervivencia geométrica con tasa $q$, el candidato $m$-ésimo es el primero en acertar con probabilidad $q(1 - q)^{m-1}$, que es estrictamente máxima en $m = 1$.
3. **Prueba ciega prefijada en 200 tramos nuevos (`#8.033` a `#8.232`, `k ∈ [50.057.606, 51.503.000]`):**
   - Con presupuesto `<= 9.973` (ventana ciega de `M = 4` candidatos sobrevivientes):
     - **Control (`Primer candidato`)**: **`52 / 200` (`26,0 %`)** aciertos al 1.º intento · **`4.231.704`** divisiones totales para confirmar minimalidad.
     - **Letras (`Mínima longitud en bloques whyNot`)**: **`31 / 200` (`15,5 %`)** aciertos · **`4.448.982`** divisiones (`+217.278` divisiones extra desperdiciadas).
     - **Letras (`Máxima concentración de letras repetidas`)**: **`31 / 200` (`15,5 %`)** aciertos.

---

## 6. Revisión de la demostración de 135 y 300 cifras (`CINCO.md`)

Se auditó paso por paso la prueba de existencia de 5 dimensiones (`32/32` primos con el mismo multiconjunto de letras y movimientos fijos por eje) en `investigacion/hipercubos/quinta-dimension/CINCO.md` y `verificar_existencia.py`:

1. **Validez del lema combinatorio:** La medida de probabilidad no uniforme (elegir $x$ uniforme en las $B$ palabras y $y$ uniforme en la clase de $x$, con peso $\frac{1}{B n_i}$), la cota $a_i(a_i - 1) \ge (a_i - 1)_+^2$, Cauchy–Schwarz sobre $\sum n_i = B$ y Jensen sobre la función convexa $u \mapsto (u - K/B)_+^2$ son **100 % rigurosas**.
2. **Validez del conteo de clases `firmas(m)`:** Aunque distintas reparticiones de las excepciones `15 = טו` y `16 = טז` pueden colisionar con combinaciones `9 + 6 = ט + ו` en distintos bloques (haciendo que el número verdadero de clases $K_{\text{real}}(m)$ sea estrictamente menor que `firmas(m)`), el lema solo requiere una **cota superior** $K \ge K_{\text{real}}(m)$, por lo que la prueba es completamente sólida.
3. **Optimalidad del umbral de 135 cifras bajo ese lema:** Incluso reemplazando el corolario 1 de Rosser–Schoenfeld por el Teorema 2 más ajustado ($\frac{x}{\ln x - 1/2} < \pi(x) < \frac{x}{\ln x - 3/2}$ y $\ln 10 \in (2{,}302585, 2{,}302586)$), `44` bloques (`132` cifras) no alcanza a superar $K/B$ en el quinto eje: **`45` bloques (`135` cifras, partición `4, 5, 7, 11, 18`) es el mínimo entero exacto que ese esquema de Cauchy–Schwarz puede certificar**. Para bajar sustancialmente de 135 cifras hacia un ejemplo explícito (~15–25 cifras) hace falta búsqueda constructiva con pre-filtrado modular simultáneo ($10^6 - 1 = 27 \times 37 \times 7 \times 11 \times 13$) en lugar de cotas de densidad de peor caso.

---

## 7. Límites de esta revisión y qué datos cambiarían nuestra opinión

- **Límites:** Los tiempos de `0,338 ms` y `0,745 ms` describen `Python 3.9.6` estándar en `macOS arm64` alrededor de $N \approx 2 \times 10^{10}$. En C/C++ nativo la jerarquía entre `math.gcd` y división directa cambia porque el bucle `% p` ya corre en registros de hardware (aunque la criba corta por bloques + testigo de Fermat/Miller–Rabin determinista sigue dominando asintóticamente a la división hasta $\sqrt{N}$).
- **Qué cambiaría nuestra conclusión sobre la señal propia de las letras:** Un selector basado exclusivamente en la escritura de letras (fijado *antes* de mirar los datos) que, sobre $\ge 1.000$ intervalos nuevos y frente a un control que filtre **exactamente los mismos primos $p \le B$ y además $N \bmod 999$ y la magnitud**, supere a *«elegir siempre el primer candidato sobreviviente»* con significancia estadística ($p < 0{,}01$, es decir $> +3\sigma$ por encima de $q$). Toda la teoría de cribas indica que, una vez descontadas las congruencias modulares finitas que inducen los bloques (`mod 27`, `mod 37`, `mod 1001`), tal exceso no existe.

### Cómo reproducir todos los controles de esta revisión

```sh
cc -O3 investigacion/cuartetos/auditar_exactitud.c -o /tmp/auditar_exactitud -lm && /tmp/auditar_exactitud
python3 -B investigacion/cuartetos/benchmark_metodos.py
python3 -B investigacion/cuartetos/senal_letras_y_teoria.py
```
