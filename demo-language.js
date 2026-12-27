// Collect the static labels once. Keep the original nodes, event handlers and focus.
export const english = () => document.documentElement.lang === 'en';
export const pick = (es,en) => english() ? en : es;
export const grouped = value => english() ? String(value).replace(/\.(?=\d{3}(?:\D|$))/g,',') : String(value);
export const count = value => value.toLocaleString(pick('es-ES','en-US'));

const labels = {
  '9 Cifras · 22 Cols Sin Base · 4D · 5D':'9 digits · 22 columns · 4D · 5D',
  'Cargando primos exactos…':'Loading primes…',
  'Recta 1D':'Number line',
  'Espacio':'Space',
  'Cubo Real (U · ׳ · ״)':'Digit cube (U · ׳ · ״)',
  '9 Hojas Reales (1..9)':'9 sheets (1–9)',
  '22 Cols Vertical (Sin Base)':'22 letter columns',
  '🏛 Pisos 22L':'🏛 Letter floors',
  '🔬 Hallazgos 12·16·4D':'🔬 Discoveries 12·16·4D',
  '📄 Hipercubo 16p':'📄 16-prime hypercube',
  '⊞ Mágico 3×3':'⊞ Magic square 3×3',
  '📊 Torre 1–9':'📊 Counts by digits',
  '⟲ Vista Global':'⟲ Overview',
  'Escala de Cifras (Octavas)':'Number of digits',
  '1.229':'1,229','9.592':'9,592','78,5k':'78.5k','5,76M':'5.76M','50,8M':'50.8M',
  'Todos':'All',
  'Puentes ת Ocultos':'Hidden ת bridges',
  'Solitarios':'Solitary primes',
  'Puente':'Bridge',
  'Solitario':'Solitary',
  'Constelaciones & Hallazgos':'Constellations & discoveries',
  'Oráculo · Número o Palabra':'Explore a number or word',
  'Explorar':'Explore',
  'Probar:':'Try',
  '15.641 (39ת)':'15,641 (39ת)',
  '90.445.541 3×3 Mágico':'90,445,541 magic square',
  '823.251.199 4D':'823,251,199 4D',
  '123.831.797.179 4D-12c':'123,831,797,179 4D · 12 digits',
  '21.619.742.597 5D (26/32)':'21,619,742,597 5D (26/32)',
  '4ª Dimensión · Tiempo = Permutación':'4th dimension · Time = permutation',
  'Pulso':'Speed'
};
const attributes = {
  '#cosmosCanvas': 'Interactive 4D space for prime numbers and gematria',
  '.topology-controls': 'Choose a spatial representation',
  '.hud-left':'Explore scales and constellations',
  '.hud-right':'Explore gematria and permutations',
  '#oracleInput':'Enter a number or Hebrew letters'
};
const tips = {
  '[data-topology="0"]':'Coordinates come from units, thousands ׳ and millions ״ or the number of prime permutations.',
  '[data-topology="1"]':'Nine sheets group numbers by their digital root. Only the prime 3 can appear on sheets 3, 6 and 9.',
  '[data-topology="2"]':'One column per Hebrew letter. Height is the fewest letters needed to write the number.',
  '#btnPlayTime':'Pause or resume the sequence of permutations',
  '#btnAudio':'Play a tone when a permutation lands on a prime',
  '#btnOpenVerticalModal':'Explore any floor by the minimum number of letters across all 22 columns',
  '#btnOpenResearchModal':'Explore verified examples of 12 and 16 primes, the 4D hypercube and prime quartets',
  'a[href="./hipercubo/"]':'Read the paper about 16 primes sharing the same ten Hebrew letters',
  'a[href="./cuadrado-magico/"]':'Read the paper about 3×3 magic squares of primes with the same Hebrew letters',
  '#btnOpenTowerModal':'Exact counts for 1 to 9 digits, covering 50,847,534 primes',
  '#btnResetView':'Return to the full view',
  '[data-filter="1"]':'No other prime with the same number of digits can be made by rearranging these digits',
  '[data-filter="2"]':'Primes with different decimal digits but exactly the same Hebrew letters',
  '#btnPrevStep':'Previous permutation',
  '#btnNextStep':'Next permutation'
};

export function prepareDemoLanguage() {
  const bindings = [];
  const add = (node,key,en) => {
    const es = node.getAttribute(key);
    bindings.push(()=>node.setAttribute(key,pick(es,en)));
  };
  const walker = document.createTreeWalker(document.getElementById('hudGrid'),NodeFilter.SHOW_TEXT);
  while(walker.nextNode()) {
    const node = walker.currentNode;
    const es = node.data;
    const key = es.trim();
    if(Object.hasOwn(labels,key))bindings.push(()=>{node.data=pick(es,es.replace(key,labels[key]));});
  }
  for(const [selector,en] of Object.entries(attributes))add(document.querySelector(selector),'aria-label',en);
  for(const [selector,en] of Object.entries(tips))add(document.querySelector(selector),'title',en);
  add(document.querySelector('#oracleInput'),'placeholder','1–23 digits or Hebrew letters, e.g. 97, 823251199, זמן…');
  for(const link of document.querySelectorAll('.time-controls a'))add(link,'href',link.getAttribute('href')+'en/');
  function render() {
    document.title = pick('whyNot · Observatorio 4D de Primos, Guematría y Permutaciones','whyNot · 4D observatory of primes, gematria and permutations');
    document.querySelector('meta[name="description"]').content = pick(
      'Explorá los números primos en la recta, un cubo y 22 columnas de letras. Tocá un punto para investigar su historia.',
      'Explore primes on a number line, a cube and 22 letter columns. Tap a point to see how it relates to the others.');
    for (const update of bindings)update();
  }
  render();
  return render;
}

export function axisLabel(planet,digits) {
  if(planet.unflattenTarget < .25) return pick(
    'Recta 1D Real: X = valor exacto proporcional del número (sin escala logarítmica oculta), Y = 0, Z = 0.',
    'On the number line, X is proportional to the number. Both Y and Z are zero. Equal gaps represent equal differences.');
  if(planet.topologyTarget > 1.5) return pick(
    '22 columnas de א a ת. La altura indica el mínimo de letras L = ⌊N/400⌋ + w(r). La profundidad distingue las formas I a IV.',
    'Each of the 22 columns represents a letter from א to ת. Height counts the fewest letters needed, L = ⌊N/400⌋ + w(r). Depth shows forms I to IV.');
  if(planet.topologyTarget > .5) return pick(
    '9 hojas por raíz digital. Salvo el primo 3, las hojas 3, 6 y 9 quedan vacías. El radio crece con la raíz cúbica del valor.',
    'Nine sheets group primes by digital root. Apart from the prime 3, sheets 3, 6 and 9 are empty. Radius grows with the cube root of the value.');
  if(digits<=3)return pick(
    'Cubo 10×10×10. X marca unidades, Y decenas y Z centenas. Cada eje va de 0 a 9.',
    'In the 10×10×10 cube, X shows ones, Y tens and Z hundreds. Each axis runs from 0 to 9.');
  return digits<=6 ? pick(
    'De 4 a 6 cifras. X marca el bloque de unidades y Z el de miles. Y cuenta los primos de la misma familia de cifras.',
    'For 4 to 6 digits, X shows the units block and Z the thousands block. Y counts primes made by rearranging the digits.')
    : pick('De 7 a 9 cifras. X marca las unidades, Z los miles y Y los millones. Cada bloque va de 0 a 999.',
           'For 7 to 9 digits, X shows the units block, Z thousands and Y millions. Each block runs from 0 to 999.');
}

export function workerStatus(text) {
  if(text.startsWith('Leyendo'))return 'Reading the prime table from browser storage…';
  if(text.startsWith('Descargando'))return 'Downloading the prime table (29 MB)…';
  if(text.startsWith('Descomprimiendo'))return 'Unpacking 50,847,534 primes…';
  const digits=text.match(/hasta (\d+) cifras/);
  return digits ? 'Computing coordinates for up to '+digits[1]+' digits…' : 'Preparing prime coordinates…';
}

export function letterName(key) {
  const names={'Álef':'Aleph','Guímel':'Gimel','Dálet':'Dalet','Jet':'Het','Lámed':'Lamed','Sámej':'Samekh','Tsadi':'Tsadi','Kof':'Qof'};
  return english() ? names[key] || key : key;
}
