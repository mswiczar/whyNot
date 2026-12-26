# whyNot · Observatorio 4D de Primos, Guematría y Permutaciones

> *«¿Y si estamos viendo los números enteros en una recta numérica como aplanados, y en realidad viven agrupados en más dimensiones y en el tiempo?»*

**whyNot** desaplaná los **50.847.534 números primos** menores que `1.000.000.000` (**1 a 9 cifras**: las 3 vueltas completas `CDU״CDU׳CDU`), los escribe en **Guematría** y usa **coordenadas 100% reales sin un solo número aleatorio** (cero esferas inventadas, cero `jitter`).

- **En vivo:** https://whynot.moshito.work

## Cómo ejecutarlo localmente

No requiere compilación (incluye Three.js en `vendor/` para funcionar directo o en GitHub Pages):

```bash
python3 -m http.server 8470
```

Luego abre `http://localhost:8470`.

## Qué incluye el proyecto

- **Planetario WebGL 4D (`index.html`, `planetarium.js`, `gematria.js`, `audio.js`, `app.js`):**
  - **Desaplanar en GPU:** Transición continua en shaders desde la recta numérica 1D hacia las **Constelaciones de Permutación** o la **Torre de 9 Arquetipos** (*Mispar Katán*, que revela los 3 cañones vacíos en `3, 6 y 9`).
  - **4ª Dimensión (Tiempo = Permutación + Audio Armónico):** Rueda temporal tipo *Séfer Yetzirá* que recorre las permutaciones haciendo sonar acordes pitagóricos en cada primo y pulsos huecos en los vértices compuestos rotos.
  - **Oráculo + Teclado Alef-Bet:** Buscador de cualquier número (`1..999.999`) o palabra hebrea, *Tzerufim*, primos hermanos y puentes ocultos.
- **Tablas y bases completas en Guematría:**
  - `primos_guematria.md` / `.json`: Primos de 1 a 4 cifras (`1.229` primos; los `143` de 3 cifras en `86` familias y los `1.061` de 4 cifras en `336` familias).
  - `primos_5_cifras_guematria.md` / `.json`: Los `8.363` primos de 5 cifras en `1.109` familias (`103` solitarios; los tres conteos son primos) y cuartetos simétricos `2×2`.
  - `primos_6_cifras_guematria.md` / `.json`: Los `68.906` primos de 6 cifras en `2.967` familias, cubos rotos `7/8` y **Puentes Ocultos de la `ת`** (como `347.969 שמז׳תתקסט` ↔ `547.769 תקמז׳תשסט`, distintos en cifras decimales pero idénticos en letras hebreas).
