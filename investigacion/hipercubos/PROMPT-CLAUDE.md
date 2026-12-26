# Verificación independiente de hipercubos en whyNot

Actuá como revisor matemático independiente. Quiero que intentes refutar o reproducir un resultado de matemática experimental. La pregunta principal es si se pueden obtener 16 primos distintos con cuatro decisiones binarias que conserven exactamente las mismas letras hebreas, y si cada decisión puede mover siempre las mismas letras entre los mismos bloques.

Trabajá en dos fases en esta misma sesión. **Primero resolvé el problema a partir de esta especificación. Guardá tus resultados antes de abrir el informe y la evidencia del proyecto.** Si ya viste candidatos, conteos o programas de la investigación, indicá qué viste y distinguí qué parte sigue siendo ciega.

Usá recursos locales, aritmética entera y código propio. Escribí tus programas, salidas e informe en una carpeta de trabajo separada del repositorio. Dejá el código de whyNot y la evidencia original intactos. No publiques, hagas commits, uses infraestructura remota ni envíes datos a terceros.

## Fase A · Investigación ciega

Este documento contiene todas las reglas. Durante esta fase evitá leer el README, el historial, los otros documentos, datos y programas de whyNot. Si una instrucción obligatoria del entorno expone información del resultado, registralo.

### Definiciones

1. Dominio principal de enteros positivos `1 ≤ n < 10^10`. Un cubo aditivo de dimensión cuatro consta de los 16 valores de `n = b + x₁d₁ + x₂d₂ + x₃d₃ + x₄d₄`, con cada `xᵢ` igual a 0 o 1 y `0 < d₁ < d₂ < d₃ < d₄`. Exigí 16 valores distintos dentro del dominio. El origen es el menor valor. Identificá un cubo por su conjunto ordenado de vértices, guardando también el origen y los cuatro pasos. Evitá contar orientaciones y permutaciones de ejes varias veces.
2. Separá cada entero en cuatro bloques de base 1.000 alineados desde la derecha, con pesos `10^9, 10^6, 10^3, 1`. Conservá el lugar de cada bloque vacío. Para escribir un bloque de 0 a 999, concatená la representación de sus centenas, decenas y unidades en ese orden. Un cero se omite. El bloque 000 no aporta letras.
3. Usá estas tablas en el orden de los valores 1 a 9 de cada posición. Las cadenas se dan en orden lógico de escritura.

   - Unidades en orden de 1 a 9 — `א`, `ב`, `ג`, `ד`, `ה`, `ו`, `ז`, `ח`, `ט`.
   - Decenas en orden de 10 a 90 — `י`, `כ`, `ל`, `מ`, `נ`, `ס`, `ע`, `פ`, `צ`.
   - Centenas clásicas de 100 a 900 — `ק`, `ר`, `ש`, `ת`, `תק`, `תר`, `תש`, `תת`, `תתק`.
   - Para el control separado en sofit sustituí únicamente las centenas por `ק`, `ר`, `ש`, `ת`, `ך`, `ם`, `ן`, `ף`, `ץ`. Conservá las formas finales como símbolos distintos.
   - En ambos modos, si las dos últimas cifras de un bloque son 15 o 16, reemplazá las decenas y unidades por `טו` o `טז` respectivamente. Esto vale también con centenas.

4. Para cada vértice contá cuántas veces aparece cada letra, sin contar signos de orden. Los 16 multiconjuntos deben coincidir exactamente dentro de una sola notación. Una misma suma de valores o un mismo conjunto sin multiplicidades no alcanza. Permití cambios en la cantidad de cifras decimales entre vértices.
5. Para la condición más estricta, sea `C(n,j,L)` el número de apariciones de la letra L en el bloque j de n. En cada arista orientada de bit 0 a bit 1, calculá el vector firmado `C(n+dᵢ,j,L) − C(n,j,L)` para todos los bloques y letras. Un eje tiene movimiento fijo si los ocho vectores de sus ocho aristas coinciden componente a componente. Exigí los cuatro ejes fijos para la clasificación estricta. Informá también si las operaciones se pueden describir mediante grupos disjuntos de fichas.

### Preguntas y controles

- Buscá todos los cubos con los 16 vértices primos en clásica. Informá por separado los que están enteramente por debajo de `10^9`, los de 16 números de diez cifras y los que cruzan ese límite. En sofit verificá por separado el rango `1 ≤ n < 10^9`. No traslades conclusiones entre notaciones.
- Para cada cubo encontrado entregá el origen, pasos crecientes, 16 vértices con sus bits, bloques y letras, firma común y resultado por eje. Certificá cada primo de la lista final con un método exacto independiente de la generación de candidatos. En este rango basta dividir por los enteros de 2 a la raíz cuadrada entera inclusive. Verificá también las 32 aristas.
- Determiná si hay unicidad bajo la condición estricta y cuál es el menor máximo de los 16 vértices en cada clase que encuentre soluciones. Identificá los empates. Explicá la cobertura matemática de tus descartes y cómo evitás falsos negativos por ceros, 15/16, 2, 3, 5, longitudes mixtas, límites, desbordamientos y colisiones de firmas o sumas.
- Controlá el enumerador contra fuerza bruta en un universo chico. Incluí un cubo sintético completo, otro con un vértice ausente y otro con sumas repetidas, por ejemplo pasos `1,2,3,8`. Comprobá la escritura de 0, 15, 16, 115, 116, 500, 800, 900, 101.000.001 y los dos lados de `10^9`. Comprobá que la prueba de movimiento fijo distingue pasos numéricos constantes de movimientos de letras que varían.
- Como controles secundarios censá los cubos de exactamente seis cifras en clásica incluyendo compuestos. Calculá su histograma de primalidad. Para ambas notaciones hasta nueve cifras, buscá los que tienen al menos 13 primos, validando las letras también en los vértices compuestos. Priorizá el censo principal si hay un límite de cómputo.

Antes de continuar, guardá tu implementación y una salida fechada con comandos, versiones, tiempos, dominios realmente cubiertos, conteos, candidatos y limitaciones. Conservá esa versión sin cambios. Si el barrido es parcial, especificá qué faltó. Un ejemplo puede probar existencia por sí solo. La ausencia, el mínimo y la unicidad requieren cobertura exhaustiva o demostración.

## Fase B · Contraste después de cerrar la fase A

Abrí ahora `investigacion/hipercubos/INFORME.md` y su carpeta `reproduccion/`. Compará la convención con `gematria.js` de la revisión `ea8e51f120377384ce636938faa79a53eed7a0e6` y distinguí la extensión a cuatro bloques del alcance de la aplicación.

1. Comprobá el ejemplo destacado con tu propio código, incluso si no completaste el censo. Reconstruí los movimientos e indicá si conmutan, si hay letras compartidas entre movimientos y si se conservan las multiplicidades. Mostrá al menos un control que permita distinguir coincidencia de letras y primalidad.
   - Repetí las variantes de la letra móvil sin usar las tablas del informe como entrada. Conservá los otros tres ejes y sustituí esa letra en ambos extremos por cada valor de 1 a 9. Calculá los primos por mitad y explicá qué sucede con ג y ז.
   - Probá dos formas de añadir otra א. Primero ocupá a la vez ambos extremos del eje de traslado con una álef en cada uno e intercambialas. Después, partiendo del ejemplo original, agregá una álef fija en un quinto bloque de peso 10¹². Contá combinaciones, valores distintos, letras, ejes activos y primos en cada ensayo. Separá el último experimento del censo de diez cifras.
   - Una vez guardadas tus salidas para estas variantes, cotejá cada combinación con `reproduccion/variantes.csv`. Si algún número se repite, distinguí la cantidad de combinaciones de la cantidad de enteros distintos.
2. Compará las listas completas por vértices y por tuplas normalizadas con `diez.txt`, `mixtos.txt` y `vertices-10.csv`. Contrastá los resultados secundarios con `resultados.txt`, `seis.csv` y `13-a-16.csv`. Para cada discrepancia, mostrala con un ejemplo mínimo reproducible y explicá qué regla o paso del cálculo la causa. Si corregís tu implementación, conservá por separado el resultado ciego.
3. Revisá los programas originales para detectar supuestos que pudieran omitir soluciones o duplicarlas. Correrlos puede servir de contraste adicional. La verificación independiente debe provenir de tu implementación.
4. Entregá un informe en español con dictámenes separados para existencia, primalidad, conservación de letras, movimientos fijos, conteos, unicidad y mínimo. Usá **confirmado**, **refutado** o **pendiente**, con evidencia por punto. Incluí rutas de los programas y registros que permitan repetirlo. Separá el resultado finito de cualquier afirmación sobre una ley general, una interpretación física o prioridad científica. No presupongas que es inédito.
