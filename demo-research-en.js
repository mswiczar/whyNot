// Language adapter for the three existing laboratory dialogs. The app owns
// their data, selection, buttons and event listeners in both languages.
const labels = new Map(Object.entries({
  // Counts and place-value notation
  'Cerrar ventana': 'Close dialog',
  'La Torre Exacta de 1 a 9 Cifras en Guematría (50.847.534 Primos)': 'Counting all 50,847,534 primes with one to nine digits',
  'Orden': 'Digits',
  'Estructura': 'Place values',
  'Total Primos': 'Total primes',
  'Familias Perm.': 'Digit families',
  'Mayor Constelación': 'Largest family',
  'Solitarios': 'Only prime in family',
  '1. Las 4 Columnas Eternas (א, ג, ז, ט)': '1. Four possible endings after 5',
  '2. Puentes Invisibles de la ת': '2. Moving ת between blocks',
  '3. Los 3 Cañones Vacíos (3 · 6 · 9)': '3. Why columns 3, 6 and 9 are nearly empty',

  // Tabs, headings and accessible names
  'Investigaciones Reproducibles whyNot · Cero Mentiras': 'Research you can reproduce',
  'Investigaciones verificadas de whyNot': 'Verified whyNot research',
  'Nuevos Hallazgos (k=1 · 32p · 5D)': 'New findings (k = 1 · 32 primes · 5D)',
  // A left-to-right mark keeps the number after the plus sign on screen.
  '16 Primos (k·ת + 3 Letras)': '16 primes (k·ת\u200e + 3 letters)',
  '12 Primos (k·ת + 2 Letras · 84)': '12 primes (k·ת\u200e + 2 letters · 84 in all)',
  'Álef, Bet & Primalidad (12 Casos)': 'Aleph, Bet and primality (12 cases)',
  'Teseracto 4D (10 Letras Fijas)': '4D tesseract (10 fixed letters)',
  'Cuartetos 8.032 & Qué Funciona': 'Quartet 8,032 and what works',
  'Récords constructivos 5D entre 11 y 17 cifras': '5D examples with 11 to 17 digits',
  'Techo global de dimensión para hipercubos aditivos en tres letras': 'Dimension limit for additive hypercubes with three final letters',
  'Familias admisibles con cuatro letras después de tav': 'Admissible families with four letters after tav',
  'Tabla de los 16 primos simultáneos': 'Table of 16 simultaneous primes',
  'Límites matemáticos por divisibilidad para tres letras': 'Divisibility limits for three letters',
  'Seleccionar uno de los 7 casos verificados': 'Choose one of seven verified cases',
  'Matriz de 12 primos del caso seleccionado': 'The 12 primes in the selected case',
  'Los 12 compuestos hasta 100 millones que pasan la prueba fuerte en todas sus letras': 'The 12 composites up to 100 million that pass the strong test for every letter',
  'Los 16 vértices primos del teseracto de diez letras fijas': '16 prime vertices of the tesseract with ten fixed letters',
  'Los 11 teseractos 4D uniformes de 12 cifras con 4 movimientos fijos': '11 tesseracts with 12 digits at every vertex and four fixed moves',

  // Records
  '✦ Cuadrado Mágico 3×3 (8L · 271.336.623)': '✦ 3×3 magic square (8 letters · 271,336,623)',
  '✦ Penteracto 5D Récord 26/32': '✦ 5D penteract with 26/32 primes',
  '✦ 1er Teseracto 4D Uniforme 12c': '✦ First uniform 12-digit tesseract',
  '⊞ Publicación Mágico 3×3': '⊞ Read the 3×3 magic square paper',
  'Escala y regla': 'Scale and rule',
  'Primos / 32': 'Primes / 32',
  'Origen P': 'Starting point P',
  'Vértice mayor': 'Largest vertex',
  'Bolsa de letras': 'Letters, including repeats',
  'Récord global 5D estricto (6 bloques)': 'Best strict 5D result (6 blocks)',
  'Récord compacto 4 bloques (< 10¹²)': 'Best compact result in 4 blocks (< 10¹²)',
  'Récord 5 bloques (< 10¹⁵)': 'Best result in 5 blocks (< 10¹⁵)',
  'Récord bolsa fija sobre teseracto 16/16': 'Best fixed set of letters built on a 16/16 tesseract',
  '✦ Ver Teseracto k=1 (Centro 570) en 3D': '✦ View the k = 1 tesseract in 3D (center 570)',
  '✦ Ver Caja 32 Primos (k=1) en 3D': '✦ View the box of 32 primes in 3D (k = 1)',
  'Los 16 primos del Teseracto k = 1 (': 'The 16 primes of the k = 1 tesseract (',
  '+ 3 letras < 400, reflejados en 570):': '+ 3 letters totaling less than 400, reflected around 570)',
  'Dimensión': 'Dimension',
  'Cubos geométricos': 'Geometric cubes',
  'Admisibles (con': 'Admissible (with',
  'Admisibles (sin': 'Admissible (without',
  'Resultado demostrado': 'Result',
  'Hallado ya en k = 1 (457..683, centro 570, 0 ת extra)': 'Found at k = 1 (457–683, center 570, no extra ת)',
  'Abierto (exige 1 paso no múltiplo de 3; 0 casos hasta k = 2×10⁷)': 'Open. One step must be indivisible by 3. No example found up to k = 2×10⁷.',
  'Demostrado imposible por divisibilidad modular': 'Divisibility rules prove it impossible.',
  'Cuatro Letras Finales (k·ת + 4L)': 'Four final letters (k·ת\u200e + 4L)',
  'Optimalidad Global 5D (< 10⁹ y < 10¹⁰)': 'Exact 5D maxima below 10⁹ and 10¹⁰',
  'Cotas 32/32 Bajadas a 129 y 294 Cifras': 'Existence bounds for 32/32 lowered to 129 and 294 digits',
  'Cuartetos con 4 letras finales': 'Quartets with four final letters',
  'Familias matemáticamente admisibles': 'Mathematically admissible families',

  // Three and two final letters
  '✦ Ver los 16 Primos en 3D': '✦ View the 16 primes in 3D',
  'Ver 12 Primos en k = 39': 'See 12 primes at k = 39',
  'Ver 23 Parejas Espejo (1.050)': 'See 23 mirror pairs around 1,050',
  'Dos letras (Base)': 'Two letters (base)',
  'Objetivo': 'Target',
  'Familias admisibles': 'Admissible families',
  'Prefijos k explorados': 'Prefixes k searched',
  'Estado': 'Status',
  '1 caso hallado (k = 3.215.009.637.779)': 'One case found (k = 3,215,009,637,779)',
  'Simétricos (a+d = b+c): ninguno hasta 10¹⁵': 'Symmetric (a + d = b + c). None up to 10¹⁵.',
  'Pendiente (0 hasta 10¹⁵)': 'Open. None up to 10¹⁵.',
  'Techo máximo modular (cortado por p = 13)': 'Modular upper bound set by p = 13',
  'Demostrado imposible': 'Proved impossible',
  'Imposible por divisibilidad mod 3·7·11·13': 'Impossible by divisibility modulo 3·7·11·13',
  'Teorema de Representación (> 401)': 'A representation theorem for primes above 401',
  'Por qué las 3 letras solas no filtran compuestos': 'Why three letters alone cannot rule out composites',
  'Por qué sí disparan primos simultáneos': 'How symmetry helps us find primes together',
  '· Prefijo:': '· Prefix',
  '· Familia:': '· Family',
  '1ª Letra': 'First letter',

  // Aleph, Bet and primality
  'Inspeccionar 929 (Primo)': 'Inspect 929 (prime)',
  'Inspeccionar 1.729 (7×13×19)': 'Inspect 1,729 (7×13×19)',
  'Inspeccionar 25.326.001': 'Inspect 25,326,001',
  'Por qué aparece': 'Why does',
  '(1) en los 12 casos': '(1) appear in all 12 cases?',
  'El papel de': 'The role of',
  '(2) y Sorenson–Webster': '(2) and the Sorenson–Webster result',
  'Identidad polinómica exacta': 'An exact polynomial identity',
  'Tramo': 'Range',
  'Compuesto n': 'Composite n',
  'Factorización exacta': 'Exact factorization',
  'Ternas': 'Triples',
  'Resto': 'Remainder',
  'Ninguna (א א א)': 'None (א א א)',
  '1 (pasa Fermat base 2)': '1 (passes Fermat to base 2)',

  // 4D and quartet 8,032
  '✦ Teseracto 10L (823.251.199)': '✦ 10-letter tesseract (823,251,199)',
  '✦ 1er Uniforme 12c (123.831.797.179)': '✦ First uniform 12-digit example (123,831,797,179)',
  '📄 Hipercubo 16p (/hipercubo/)': '📄 The 16-prime hypercube paper',
  '∞ Teorema Dimensión d (/dimension-arbitraria/)': '∞ The theorem for dimension d',
  'Decisiones A · B · C': 'Switches A · B · C',
  'Eje D = 0 (9 cifras ·': 'Axis D = 0 (9 digits ·',
  'en miles)': 'in the thousands block)',
  'Eje D = 1 (10 cifras · +999.999.000)': 'Axis D = 1 (10 digits · +999,999,000)',
  'Resuelto en 12 cifras: 11 teseractos 16/16 uniformes con 4/4 movimientos fijos': '11 uniform 12-digit tesseracts with 16/16 primes and 4/4 fixed moves',
  '(primer origen uniforme:': '(first uniform starting point',
  '; menor vértice máximo uniforme:': ', smallest maximum vertex',
  '; y un mixto 9–12 cifras desde': ', plus a mixed 9–12 digit example starting at',
  'Menor vértice (12 cifras)': 'Smallest vertex (12 digits)',
  'Mayor vértice (12 cifras)': 'Largest vertex (12 digits)',
  'Familias base 10': 'Decimal digit families',
  'Simetría del Centro (400k + 5)': 'Symmetry around the center (400k + 5)',
  'Control Ciego (200 tramos)': 'Blind test across 200 ranges',
  'Lo que SÍ sobrevive y vale oro': 'Which patterns held up?',

  // Floors
  'Espacio Vertical de 22 Columnas · Guematría Aditiva Mínima (Sin Base)': '22 columns · Writing numbers with the fewest Hebrew letters',
  'Piso Vertical': 'Floor',
  'Ir al Piso': 'Go to floor',
  '✦ Proyectar Piso en 3D': '✦ View floor in 3D',
  'Piso 1 (4 semillas)': 'Floor 1 (4 seeds)',
  'Piso 2 (28p · 25 únicos)': 'Floor 2 (28 primes · 25 unique spellings)',
  'Piso 3 (Récord 70p)': 'Floor 3 (record of 70 primes)',
  'Piso 5 (2º máx · 59p)': 'Floor 5 (runner-up · 59 primes)',
  'Piso 620 (1er Cuarteto Forma I)': 'Floor 620 (first Form I quartet)',
  'Piso 902.562 (Mínimo 5p)': 'Floor 902,562 (minimum of 5 primes)',
  'Piso 2.500.000 (Frontera 10⁹)': 'Floor 2,500,000 (10⁹ boundary)',
  'Piso 50.057.606 (Ensayo #8.032)': 'Floor 50,057,606 (trial #8,032)',
  '· Rango sin base:': '· Range',
  'enteros (': 'integers (',
  'candidatos, incluidos 2 y 5) →': 'candidates, including 2 and 5) →',
  'candidatos coprimos con 10) →': 'candidates coprime to 10) →',
  '★ ¡Cuarteto completo 4/4 en Forma I!': '★ Complete quartet in Form I (4/4)!',
  'Ocupación en vivo de las 22 posiciones horizontales en este Piso (las columnas': 'Count the primes that use each of the 22 letters. The columns for',
  'tienen 0 primos en todo el universo):': 'are always empty in this representation.',
  'Ancho Fijo Universal = 400 (': 'Fixed width of 400 (',
  '21 Columnas Binarias + Ascensor': '21 binary columns and the special role of',
  'Las 4 Formas Mínimas (50.847.534 primos)': 'Four shortest forms across 50,847,534 primes',
  'Cerrar explorador vertical': 'Close floor explorer',
  'Bajar un piso (L − 1)': 'Go down one floor (L − 1)',
  'Número de piso vertical L': 'Floor number L',
  'Subir un piso (L + 1)': 'Go up one floor (L + 1)',
  'Pisos verticales destacados': 'Featured floors',
  'Matriz de ocupación de las 22 letras hebreas': 'Counts for each of the 22 Hebrew letters',
  'Filtrar primos del piso por forma mínima de letras': 'Filter primes by their shortest spelling',
  'Primos verificados del piso vertical seleccionado': 'Verified primes on the selected floor'
}));

// Each entry matches the paragraphs of one section, in reading order. Values
// from the catalog are inserted as text, never parsed as HTML.
function explanations(app) {
  const { sixteenPrimes, twelvePrimes, hypercube4D, quartet8032 } = app.discoveries.research;
  const format = new Intl.NumberFormat('en-US').format;
  const data = {
    k: format(sixteenPrimes.k), prefix: format(sixteenPrimes.prefix400),
    symmetry: format(sixteenPrimes.symmetryCenter12), largest: format(twelvePrimes.maxPrime),
    letters: hypercube4D.letters, trial: format(quartet8032.k), center: format(quartet8032.center)
  };
  const paragraphs = new Map([
    ['#towerModal', [
      'Read each block as hundreds (H), tens (T) and units (U). The marks ״ and ׳ separate millions, thousands and units. The table gives exact counts.',
      'Every prime larger than 5 ends in <strong>א</strong> (1), <strong>ג</strong> (3), <strong>ז</strong> (7) or <strong>ט</strong> (9). Other endings would make it divisible by 2 or 5. The two exceptions are <strong>ב = 2</strong> and <strong>ה = 5</strong>.',
      'In a six-digit number (<code>HTU׳HTU</code>), move <strong>ת</strong> (400) across the block separator and rearrange the other letters. Compare <code>347,969</code> (<bdi dir="rtl">שמז׳תתקסט</bdi>) with <code>547,769</code> (<bdi dir="rtl">תקמז׳תשסט</bdi>). Their decimal digits differ, yet they share all eight letters.',
      'Switch to <strong>9 sheets</strong>. Keep adding the digits of a number until only one digit remains. If that digit is 3, 6 or 9, the number is divisible by 3. The only prime on those sheets is <strong>ג = 3</strong>.'
    ]],
    ['#researchModal .modal-header', [
      'The project uses exact division, deterministic tests and independent sieves. See the checks in <code>investigacion/</code>.'
    ]],
    ['#researchPanelNewBody', [
      '<strong>5D records with 11 to 17 digits</strong> · DOI <code>10.5281/zenodo.25675080</code>. A meet-in-the-middle search in C++17 explored the 10,000 densest letter groups below 10¹². The best ten-digit result had 24 prime vertices out of 32. Starting at <code>21,619,742,597</code>, five fixed letter moves give <strong>26/32 primes (81.25%)</strong>. Starting at <code>11,023,959,677</code>, coupling <bdi dir="rtl">ת</bdi> with <bdi dir="rtl">{א,ט}</bdi> gives <strong>25/32 in only four blocks</strong>. The search also found <strong>11 uniform 12-digit 4D tesseracts with 16/16 primes</strong>. A Hardy–Littlewood heuristic estimates just <code>1.3 × 10⁻⁸</code> full 32/32 examples below <code>10²⁴</code>. It suggests a first example around <strong>33–34 digits (11–12 blocks)</strong>. That estimate is unproved.',
      'Try the <strong>215 possible sums of three final letters</strong> without requiring the quartet pattern <code>{1,3,7,9}</code>. There are <strong>142,502 admissible 4D additive hypercubes without an extra ת</strong>. One already appears at <strong>k = 1</strong>. Turn each switch in <code>457 + 22e₁ + 30e₂ + 84e₃ + 90e₄</code> on or off. The <strong>16 primes from 457 to 683</strong> mirror each other around 570. At the same k, eight parallel rectangles with steps <code>(+18, +42)</code> form an <strong>8×2×2 box of 32 primes</strong>.',
      'The 12,650 combinations give 93 quartet bases. Divisibility by 13 sets a limit of <strong>9 quartets, or 36 primes</strong>. Five families are admissible for 36 primes, 13,130 for 20 and none for 40. Admissibility alone does not guarantee a prime example.',
      'An exhaustive search with fixed letters in blocks gives a maximum of <strong>22/32 primes below 10⁹</strong> (three strict examples, smallest origin <code>21,584,533</code>) and <strong>24/32 below 10¹⁰</strong>.',
      'Applying Cauchy–Schwarz separately to classes modulo <code>111 = 3 × 37</code> with exact fractions lowers the guaranteed size bounds from <strong>135 to 129 digits</strong> for fixed letters and from <strong>300 to 294</strong> for all 22 letters. These are existence bounds, not locations of explicit examples.'
    ]],
    ['#researchPanel16Body', [
      'Start with <strong>k = {k}</strong> copies of <bdi dir="rtl">ת</bdi>, worth <code>{prefix}</code>, and add three letters. You get <strong>16 primes in four complete quartets</strong> among 30 primes for this prefix. The first three bases <code>20, 140, 260</code> rise by 120. Those 12 primes mirror each other around <code>{symmetry}</code>. The last base jumps by <code>210</code> to <code>470 = ע + ת</code>. Absorb that extra tav into the prefix and you have <code>k + 1</code> copies of tav plus two letters.',
      'Every prime above <strong>401</strong> can be written as <code>k ≥ 1</code> copies of <bdi dir="rtl">ת</bdi> followed by exactly three Hebrew letters. Allowing <code>k = 0</code> covers all odd primes from 3 onward. Tap a prime to see its spelling.',
      'Above <code>1,200</code>, the possible three-letter endings depend only on the remainder modulo <code>400</code>. For each of the 215 eligible endings, Dirichlet’s theorem guarantees infinitely many primes as k varies. The progression also contains infinitely many composites.',
      'At <code>k = 2</code>, 46 primes form 23 pairs around <code>1,050</code>. Each pair sums to <code>2,100 = 10 × 210</code>. If one number avoids divisibility by 2, 3, 5 and 7, so does its mirror. At <code>k = 1</code> there are 80 individual primes. The general upper bound is 98.'
    ]],
    ['#researchPanel12Body', [
      'With two letters after <bdi dir="rtl">ת</bdi>, arithmetic modulo 21 sets a maximum of <strong>three simultaneous quartets (12 primes)</strong>. All three can occur only when <code>k ≡ 0, 4, 15 mod 21</code>. Searching up to 20 trillion copies of tav found <strong>seven cases and 84 verified primes</strong>. The largest is <code>{largest}</code>.'
    ]],
    ['#researchPanelAlefBody', [
      'Compare <code>simetria-tres-letras</code> and <code>alef-y-bet</code>. The prime <strong>929</strong> and the Carmichael number <strong>1,729 = 7 × 13 × 19</strong> admit the same five final triples, including <bdi dir="rtl">ט כ ק</bdi> (9 + 20 + 100). Repeated squaring with base 20 gives <code>1,065² ≡ 1 (mod 1,729)</code>. Since 1,065 is neither 1 nor −1 modulo 1,729, this proves compositeness without finding a divisor. From 403 through 100,000,000, only <strong>12 composites</strong> pass the strong Miller–Rabin test for every usable letter in all their triples. All 12 use <bdi dir="rtl">א</bdi> = 1 in every spelling, including the three spellings of <code>25,326,001</code>.',
      'Since <code>1ᵐ = 1</code> for every positive exponent, Aleph gives no information in a power test. That leaves fewer useful bases for detecting strong pseudoprimes. Having Aleph in a spelling does not make the number composite.',
      'Adding the test <code>2ⁿ⁻¹ mod n</code> with <bdi dir="rtl">ב</bdi> = 2 rules out 8 of the 12 cases, including all five below a million. For numbers below <code>2⁶⁴</code>, the 12 prime bases from 2 through 37 suffice for a deterministic Miller–Rabin test.',
      'For <code>n &gt; 1</code> and <code>gcd(n, abc) = 1</code>, the coefficient-by-coefficient identity <code>(aX + bY + cZ)ⁿ ≡ aXⁿ + bYⁿ + cZⁿ (mod n)</code> holds exactly when n is prime.'
    ]],
    ['#researchPanel4DBody', [
      'Group digits into blocks of three. Start at <strong>823,251,199</strong> and change four switches to obtain a <strong>4D additive hypercube of 16 primes</strong>. All 16 vertices use the same ten Hebrew letters (<bdi dir="rtl">{letters}</bdi>). The 12-digit search found <strong>11 uniform tesseracts with 16/16 primes and four fixed moves</strong>. A consequence of Erdős’s 1964 theorem is that for every dimension <code>d ≥ 1</code>, there are infinitely many hypercubes of <code>2ᵈ</code> primes sharing the same letters within each cube.'
    ]],
    ['#researchPanel8032Body', [
      'An independent check of <code>400k + {1, 3, 7, 9}</code> examined quartet 8,032 at <code>k = {trial}</code>, centered on <code>400k + 5 = {center}</code>. The question was whether the observed structure could also predict the next prime.',
      'Keep only <code>k mod 21 ∈ {1, 10, 16}</code> to skip six out of seven positions. Compare one remainder at the center <code>C = 400k + 5</code> with <code>±2, ±4</code>. The measured search with a Python modular sieve took <code>0.34 ms</code>.',
      'Given the same modular information, the collection of letters did not improve predictions for the next individual prime. With three-digit blocks, the letters fix the sum of the blocks and hence <code>N mod 999</code> (<code>999 = 27 × 37</code>).',
      'Moving letters between blocks reveals <strong>hypercubes</strong> that decimal digits can hide. Steps divisible by <code>30</code> and <code>210</code> help align <strong>simultaneous constellations</strong> of 12 and 16 primes.'
    ]],
    ['#vertical22Modal', [
      'Add the values of the 22 Hebrew letters (<bdi dir="rtl">א=1 … ת=400</bdi>). Height counts the fewest letters needed. For a remainder r, w(r) counts its nonzero digits. <code>L = ⌊N/400⌋ + w(N mod 400)</code>.',
      'From <strong>L = 3</strong> onward, each floor has <strong>400 integers</strong>. Exactly <strong>160</strong> are coprime to 10 and pass this first filter.',
      'In the displayed shortest spelling, each letter from <bdi dir="rtl">א</bdi> to <bdi dir="rtl">ש</bdi> appears at most once. For primes, <bdi dir="rtl">ד, ו, ח</bdi> never occur. Only the 22nd letter <bdi dir="rtl">ת</bdi> can repeat without limit.',
      'H, T and U stand for hundreds, tens and units. <strong>Form I</strong> (ת+U) 2.50% · <strong>Form II</strong> (ת+T+U) 22.50% · <strong>Form III</strong> (ת+H+U) 7.50% · <strong>Form IV</strong> (ת+H+T+U) 67.50%.'
    ]]
  ]);
  return { data, paragraphs };
}

const letterNames = ['Aleph', 'Bet', 'Gimel', 'Dalet', 'He', 'Vav', 'Zayin', 'Het', 'Tet', 'Yod', 'Kaf', 'Lamed', 'Mem', 'Nun', 'Samekh', 'Ayin', 'Pe', 'Tsadi', 'Qof', 'Resh', 'Shin', 'Tav'];

// Convert printed groups rather than parsing a possibly large integer into a Number.
const commas = value => value.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1,');
const places = value => value.replaceAll('C', 'H').replaceAll('D', 'T');

function translate(value) {
  if (labels.has(value)) return labels.get(value);
  if (/^[CDU׳״]+$/.test(value)) return places(value);
  const column = /^Columna (\d+): (.) \((?:.+ = )?(\d+)\) — (.*)$/.exec(value);
  if (column) {
    const [, index, letter, number, detail] = column;
    const count = detail.match(/presente en (\d+)/)?.[1];
    const text = count === undefined ? 'No prime uses this letter in the displayed form.'
      : `Used by ${count} ${count === '1' ? 'prime' : 'primes'} on this floor.`;
    return `Column ${index} · ${letter} (${letterNames[index - 1]} = ${number}) · ${text}`;
  }
  return commas(value)
    .replace(/^Piso Vertical L = /, 'Floor L = ')
    .replace(/^0 primos en esta forma dentro del Piso L = /, 'No primes in this form on floor L = ')
    .replace(/^(\d+) números primos verificados$/, (_, n) => n + (n === '1' ? ' verified prime' : ' verified primes'))
    .replace(/^Todas /, 'All ')
    .replace(/^Semillas?/, word => word.endsWith('s') ? 'Seeds' : 'Seed')
    .replace(/^Forma /, 'Form ')
    .replace(/ת\+[CDU+]+/g, places)
    .replace(/^Combinación única /, 'Unique spelling ')
    .replace('· Col #', '· Column #')
    .replace('· Única', '· Unique')
    .replace('pares/ternas', 'pairs/triples')
    .replace(/^✦ Proyectar Caso (\d+) en 3D$/, '✦ View case $1 in 3D')
    .replace(/^Caso /, 'Case ')
    .replace(/^([\d,]+) a ([\d,]+)$/, '$1 to $2')
    .replace(/^(\d+ \(\d+) con$/, '$1 with')
    .replace(/^(\(\d+)L · (\d+) base 10\)$/, '$1 letters · $2 digit families)')
    .replace('Bolsa fija', 'Fixed letters')
    .replace('ejes fijos', 'fixed axes')
    .replace('eje acoplado', 'coupled axis')
    .replace(' cifras', ' digits')
    .replace(' cifra', ' digit')
    .replace(' primos', ' primes')
    .replace(' cuartetos', ' quartets');
}

const installed = new WeakSet();
export function installResearchLanguage(app) {
  const dialogs = document.querySelectorAll('#researchModal, #towerModal, #vertical22Modal');
  if (!dialogs.length || !app?.discoveries?.research || installed.has(dialogs[0])) return;
  installed.add(dialogs[0]);
  const { data, paragraphs } = explanations(app);
  const originals = new WeakMap();
  const floor = document.getElementById('v22FloorInput');
  const inEnglish = () => /^en\b/i.test(document.documentElement.lang);

  function renderParagraphs(root, en) {
    for (const [selector, copy] of paragraphs) {
      const section = root.matches(selector) ? root : root.querySelector(selector);
      if (!section) continue;
      const list = section.querySelectorAll('p:not(.lab-help p)');
      list.forEach((element, index) => {
        if (!copy[index]) return;
        if (!originals.has(element)) originals.set(element, [...element.childNodes]);
        if (!en) {
          element.replaceChildren(...originals.get(element));
          return;
        }
        // Only trusted, static text from explanations() is used as markup.
        const template = document.createElement('template');
        template.innerHTML = copy[index];
        const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          node.data = node.data.replace(/\{(\w+)\}/g, (match, key) => data[key] ?? match);
        }
        element.replaceChildren(template.content);
      });
    }
  }

  function render(root) {
    const en = inEnglish();
    renderParagraphs(root, en);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest('p,.lab-help')) continue;
      if (!originals.has(node)) originals.set(node, node.data);
      const es = originals.get(node);
      const value = en ? es.replace(es.trim(), () => translate(es.trim())) : es;
      if (node.data !== value) node.data = value;
    }
    for (const element of root.querySelectorAll('[aria-label], [title], a[href]')) {
      if (!originals.has(element)) {
        originals.set(element, ['aria-label', 'title', 'href']
          .filter(key => element.hasAttribute(key)).map(key => [key, element.getAttribute(key)]));
      }
      for (const [key, es] of originals.get(element)) {
        if (key !== 'href') element.setAttribute(key, en ? translate(es) : es);
        else if (/^\.\/(hipercubo|dimension-arbitraria|cuadrado-magico)\/$/.test(es)) {
          element.setAttribute(key, en ? es + 'en/' : es);
        }
      }
    }
    // Avoid changing a partially typed value when switching languages.
    if ((root.id === 'vertical22Modal' || root.id === 'v22FloorSummary') && floor) {
      const current = document.querySelector('#v22FloorSummary strong')?.textContent.match(/[\d.,]+/)?.[0];
      if (current && current.replace(/[.,]/g, '') === floor.value.replace(/[.,]/g, '')) floor.value = current;
    }
  }

  // The app rebuilds only these containers when changing case, floor or filter.
  // Observing direct children leaves text updates and the chat out of the loop.
  const updates = new MutationObserver(records => {
    for (const root of new Set(records.map(record => record.target))) render(root);
  });
  for (const container of document.querySelectorAll(
    '#researchPanel12Body, #v22FloorSummary, #v22MatrixGrid, #v22ShapeFilterRow, #v22PrimesGrid'
  )) updates.observe(container, {childList: true});
  const renderAll = () => dialogs.forEach(render);
  new MutationObserver(renderAll).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  renderAll();
}
