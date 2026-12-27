import { guides } from './constellation-guide.mjs';
// Material público compartido por la guía local y el servidor de DeepSeek.
// Los enlaces se resuelven aquí. El proveedor solo puede elegir identificadores.
const feature = id => './?feat=' + id;
const refs = {
  home: ['Inicio interactivo', 'Interactive home', './?lang=es', './?lang=en'],
  demo: ['Guía del observatorio', 'Observatory tour', './?demo=1'],
  number: ['Explorar el 97', 'Explore 97', './?q=97'],
  cube: ['El cubo de siete primos', 'Seven-prime cube', feature('broken_cube_47')],
  tesseract: ['Ver el 16/16', 'Explore 16/16', feature('hypercube_4d_823251199')],
  twentyfive: ['Ver el 25/32', 'Explore 25/32', feature('penteract_5d_12d_25_32')],
  twentysix: ['Ver el 26/32', 'Explore 26/32', feature('penteract_5d_26_32')],
  clusters: ['Los cuatro cuartetos', 'Four prime quartets', feature('sixteen_primes_3letters')],
  floor: ['El piso 3', 'Explore floor 3', feature('vertical_floor3_70primes')],
  sixgroups: ['Seis cuartetos', 'Six quartets', feature('quartet24_6q_k2_821')],
  square: ['Ver el cuadrado 3×3', 'Explore the 3×3 square', feature('magic_square_3x3_8letters')],
  hypercube: ['Estudio del hipercubo', 'Hypercube paper', './hipercubo/', './hipercubo/en/'],
  dimension: ['Demostración general', 'General proof', './dimension-arbitraria/', './dimension-arbitraria/en/'],
  magic: ['Estudio de cuadrados mágicos', 'Magic square paper', './cuadrado-magico/', './cuadrado-magico/en/'],
  limits: ['Ley de los cuartetos', 'Quartet limits (Spanish)', './investigacion/ley-cuartetos/INFORME.md'],
  symmetry: ['Simetría de los pisos', 'Floor symmetry (Spanish)', './investigacion/grupos-de-pisos/SIMETRIA.md'],
  guimel: ['Predicción en guímel', 'Gimel experiment (Spanish)', './investigacion/guimel/INFORME.md']
};

export function sourceFor(lang, id) {
  if (!Object.hasOwn(refs, id)) return null;
  const [es, en, href, english] = refs[id];
  const target = lang === 'en' && english ? english : href;
  return {title: lang === 'en' ? en : es, href: /^\.\/\?(?:demo|feat|q)=/.test(target) ? target+'&lang='+lang : target};
}

const topics = {
  observatory: ['¿Qué estoy viendo?', 'What am I looking at?', 'Haceme una pregunta sobre esta figura', 'Ask me a question about this figure', 'Mostrame otra constelación', 'Show another constellation'],
  home: ['¿Qué significa desaplanar?', 'What does unfolding mean?', 'Mostrame el 37 en el plano', 'Show 37 on the grid', '¿Qué lograron con IA?', 'What did AI help with?'],
  hypercube: ['¿Por qué hay 16 vértices?', 'Why are there 16 vertices?', 'Activá el eje A', 'Turn on axis A', '¿Y con cinco ejes?', 'What about five axes?'],
  dimension: ['¿Qué demuestra este estudio?', 'What does this prove?', '¿Por qué hay 16 vértices?', 'Why are there 16 vertices?', 'Mostrame el cubo', 'Show me the cube'],
  magic: ['¿Cómo se juega con el cuadrado?', 'How does the square work?', '¿Cuánto suma una fila?', 'What is the row sum?', '¿Qué es guematría?', 'What is gematria?']
};

export function suggestions(lang, topic) {
  return (topics[topic] || topics.home).filter((_, i) => i % 2 === Number(lang === 'en'));
}

// Keep the page language for the controls. Short replies such as "97" or a
// letter in a game inherit the previous question's language.
export function replyLanguage(message, fallback = 'es') {
  const s = normalize(message);
  if (/\b(?:in english|en ingles)\b/.test(s)) return 'en';
  if (/\b(?:in spanish|en espanol)\b/.test(s)) return 'es';
  if (/[¿¡ñáéíóú]/i.test(message) || /\b(?:cuanto|cuantos|cuanta|cuantas|suma|fila|haceme|figura|constelacion|preguntame|diferente|ayuda|desafio|hola|ayudame|explicamelo|gracias)\b/.test(s)) return 'es';
  if (/\b(?:sum|row|quartets|tens|ones|help|hello|challenge|thanks|unflatten|unfolding|play|axis|constellation|figure|ask|meaning|quiz|different)\b/.test(s)) return 'en';
  const words = s.match(/[a-z]+/g) || [];
  const english = /^(?:what|why|how|where|which|is|are|can|could|does|show|plot|unfold|unfolding|the|this|that|it|my|your|i|on|with|and|please|explain|tell|give|play|number|numbers|prime|primes|square|hypercube|cube|quartet|quartets|grid|line|hint|yes|another|next|help|hello|axis|turn|switch|dimension|meaning|thanks)$/;
  const spanish = /^(?:que|por|como|donde|cual|es|son|hay|puedo|puede|podes|mostra|mostrame|desaplana|desaplanar|el|la|este|esto|ese|eso|del|las|los|en|con|y|favor|explica|explicame|decime|dame|quiero|jugamos|juguemos|jugar|numero|numeros|primo|primos|cuadrado|hipercubo|cubo|cuarteto|cuartetos|plano|recta|pista|si|dale|otro|otra|ayuda|hola|eje|activa|gracias)$/;
  const score = words.reduce((n,w)=>n+Number(english.test(w))-Number(spanish.test(w)),0);
  return score > 0 ? 'en' : score < 0 ? 'es' : fallback;
}

const knowledge = {
  observatory: ['El observatorio muestra primos como puntos. Elegí una constelación para ver qué tienen en común y resolver una pregunta sobre ella.',
    'The observatory shows primes as dots. Choose a constellation to see what connects its numbers and try a question about it.'],
  home: ['Probá mover el 97. En la recta importa su valor. En el plano, el 9 indica las decenas y el 7 las unidades. Tocá «Desaplanar la recta» y seguí el punto dorado. El número sigue valiendo 97.',
    'Try moving 97. Its value gives its position on the line. The grid uses 9 tens and 7 ones. Tap “Unfold the number line” and follow the gold dot. Its value stays 97.'],
  ai: ['Moises Swiczar planteó las preguntas de whyNot. Con ayuda de la IA se exploraron ejemplos, se escribieron programas y se revisaron resultados. En el 16/16 podés cambiar cuatro interruptores y verificar los 16 números. La evidencia son las cuentas y las pruebas que se pueden repetir.',
    'Moises Swiczar posed the questions behind whyNot. AI helped explore examples, write programs and check results. In the 16/16 example, try four switches and verify all 16 numbers. The evidence comes from calculations and proofs you can repeat.'],
  play: ['En matemática recreativa jugás con una regla para descubrir un patrón. Probá separar las cifras de un número y adiviná dónde va a quedar. También podés buscar cuatro primos o completar un cubo.',
    'In recreational mathematics you play with a rule to discover a pattern. Try splitting a number into digits and guessing where it will land. You can also find four primes or complete a cube.'],
  prime: ['Un primo es un entero mayor que uno que solo se divide exactamente por uno y por sí mismo. El 7 es primo. El 9 es compuesto porque 3 × 3 = 9. El 1 queda fuera de ambos grupos.',
    'A prime is a whole number greater than one whose only positive divisors are one and itself. Seven is prime. Nine is composite because 3 × 3 = 9. One belongs to neither group.'],
  number: ['En guematría cada letra hebrea tiene un valor. El 97 se puede escribir con צ (90) y ז (7). Son dos letras, así que en la vista de longitud mínima ocupa el piso 2. La suma de sus cifras se reduce a 7 y esa es su hoja en la otra vista.',
    'In gematria each Hebrew letter has a value. You can write 97 using צ (90) and ז (7). Two letters put it on floor 2 in the shortest spelling view. Its digits reduce to 7, so it sits on sheet 7 in the other view.'],
  demo: ['Tocá «Abrir el observatorio» y después «Desaplanar al Cubo Real». Usá «Siguiente» o el botón de cada paso para cambiar de vista. «Modo Avanzado» abre los filtros y la lista de hallazgos. En el celular podés arrastrar para girar y usar dos dedos para el zoom.',
    'Tap “Open the observatory”, then “Unfold into a cube”. Each step gives you something new to try. “Advanced mode” opens filters and discoveries. Drag to rotate and pinch to zoom.'],
  cube: ['Tres decisiones de sí o no dan ocho esquinas. En el cubo de whyNot siete son primos. La esquina que falla es 713.131, porque 47 × 15.173 = 713.131. Probá encontrarla en la demo.',
    'Three yes-or-no choices give eight corners. Seven are prime in the whyNot example. The odd one out is 713,131 because 47 × 15,173 = 713,131. Try spotting it in the demo.'],
  hypercube: ['Pensá en cuatro interruptores. Cada uno mueve letras entre bloques. Con cuatro opciones de sí o no hay 2 × 2 × 2 × 2 = 16 combinaciones. En este ejemplo las 16 son primas y usan las mismas diez letras. Probá encender A y después D.',
    'Think of four switches. Each moves letters between blocks. Four yes-or-no choices give 2 × 2 × 2 × 2 = 16 combinations. All 16 in this example are prime and use the same ten letters. Try turning on A and then D.'],
  dimension: ['Para cualquier cantidad fija de ejes se demuestra que existen infinitos hipercubos de primos con las mismas letras dentro de cada cubo. La prueba cuenta bloques y usa un resultado de Erdős. Eso no nos dice dónde está el primer ejemplo pequeño de 32 primos.',
    'For any fixed number of axes, there are infinitely many prime hypercubes where all vertices of a cube use the same letters. The proof counts blocks and uses a theorem by Erdős. It does not locate the first small example with 32 primes.'],
  magic: ['Elegí una fila, una columna o una diagonal. Los tres primos suman 271.336.623 en el ejemplo de ocho letras. Probá la primera fila con 90.045.941 + 140.845.091 + 40.445.591. Después comparala con otra línea.',
    'Pick a row, column or diagonal. The three primes add to 271,336,623 in the eight-letter example. Try the top row with 90,045,941 + 140,845,091 + 40,445,591, then compare it with another line.'],
  twentyfive: ['Cinco interruptores dan 32 esquinas. En el ejemplo compacto de cuatro bloques, 25 son primas y siete son compuestas. Empieza en 11.023.959.677 y conserva las mismas 13 letras. Abrí el enlace al 25/32 para verlo.',
    'Five switches give 32 corners. In the compact four-block example, 25 are prime and seven are composite. It starts at 11,023,959,677 and keeps the same 13 letters. Open the 25/32 link to see it.'],
  twentysix: ['En el ejemplo de seis bloques, 26 de 32 vértices son primos y todos conservan las mismas 14 letras. Empieza en 21.619.742.597. Es un ejemplo encontrado, no un límite universal.',
    'In the six-block example, 26 of the 32 vertices are prime. They all use the same 14 letters. It starts at 21,619,742,597. It is a known example, not a universal limit.'],
  clusters: ['Un cuarteto reúne cuatro primos con finales 1, 3, 7 y 9 en la misma decena. Probá con 11, 13, 17 y 19. En whyNot encontramos cuatro cuartetos con un mismo prefijo de 3.215.009.637.779 letras tav y tres letras finales.',
    'A quartet is four primes ending in 1, 3, 7 and 9 in the same group of ten. Try 11, 13, 17 and 19. In whyNot four quartets share a prefix of 3,215,009,637,779 tav letters and three final letters.'],
  limits: ['Con dos a seis letras finales, los techos modulares son 3, 6, 9, 11 y 13 cuartetos. Para cinco letras el 19 descarta la última familia de doce. Evitar esas obstrucciones todavía no garantiza que todos sean primos.',
    'With two through six final letters the modular ceilings are 3, 6, 9, 11 and 13 quartets. For five letters, 19 rules out the last family of twelve. Avoiding those obstructions does not guarantee that all the numbers are prime.'],
  floor: ['En la vista de 22 columnas, cada letra tiene su lugar y el piso es la cantidad mínima de letras que suma el número. Una tav vale 400. Por eso 1.201 se escribe con tres tav y una álef, y ocupa el piso 4.',
    'In the 22-column view each letter has a place. The floor counts the fewest letters that add to the number. One tav is 400, so 1,201 takes three tavs and one alef and is on floor 4.'],
  symmetry: ['En el estudio de rotaciones, cada piso agrupa escrituras de la misma longitud. Repetir un bloque puede acortar el ciclo. Las franjas conservan la primera señal de composición. Es un criterio exacto que no predice el próximo primo.',
    'In the rotation study a floor groups spellings of equal length. Repeating a block can shorten the cycle. The bands preserve the first sign of compositeness. This exact test does not predict the next prime.'],
  guimel: ['En la columna de guímel estudiamos números de la forma 400k + 3. En un ensayo se anticipó y confirmó un salto de 13 pisos hasta otro primo de 299 cifras. Un acierto aislado no es una regla de predicción universal.',
    'In the gimel column we study numbers of the form 400k + 3. One experiment predicted and confirmed a gap of 13 floors to another 299-digit prime. One hit is not a universal prediction rule.']
};

export const actions = ['recta','cuarteto','cubo','ver_recta','ver_plano','ver_cubo',
  'mostrar_16','mostrar_25','mostrar_26','mostrar_cuartetos','proponer'];
export const axes = ['eje_a','eje_b','eje_c','eje_d','ejes_cero'];
export const sceneActions = ['scene_explain','scene_distinct','scene_selected','scene_figure','scene_quiz','scene_point','scene_gap','scene_next','scene_prev',
  'scene_line','scene_cube','scene_nine','scene_columns','scene_pause','scene_play'];
const linked = {observatory:['demo'],ai:['hypercube','dimension'], play:['home'], prime:['number'], hypercube:['hypercube','tesseract']};
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,;:]+/g,' ').replace(/\s+/g,' ').trim();

// L de 2 a 15, con repetición y tav adicional.
export const ceilings = [3,6,9,11,13,14,16,18,19,22,22,23,25,27];
export const finalPrimes = [7,13,13,19,19,19,19,19,23,23,29,31,37,29];

function match(s, topic) {
  if (topic === 'magic' && /\b(?:column|columna|row|fila|sum|suma|centro|center)\b/.test(s)) return 'magic';
  if (/\b(?:demostracion|proof|demuestra|prove)\b/.test(s)) return topic;
  if (/\b(?:axis|eje|switch|interruptor)\s*[abcd]\b/.test(s)) return 'hypercube';
  if (/^quiero ver el 16$|enlace.*\b16\b|link.*\b16\b|\b(los|the) 16$/.test(s)) return 'hypercube';
  if (/^quiero ver el 25$|25\s*(\/|de|of|out of)\s*32|penteracto compacto/.test(s)) return 'twentyfive';
  if (/^quiero ver el 26$|26\s*(\/|de|of|out of)\s*32|5d|cinco ejes|five axes/.test(s)) return 'twentysix';
  if (/simetria|symmetr|franjas|binomi|rotacion|rotation/.test(s)) return 'symmetry';
  if (/techo|rompe|obstru|modular|limite|limit|ceiling|por que 19/.test(s)) return 'limits';
  if (/cuartet|quartet|simultane/.test(s)) return 'clusters';
  if (/16\s*\/\s*16|16 prim|16 vert|hipercubo|hypercube|teseracto|tesseract|4d/.test(s)) return 'hypercube';
  if (/magic|cuadrado|square|fila|diagonal|row sum/.test(s)) return 'magic';
  if (/dimension|teorema|theorem|erdos|infinito|infinite/.test(s)) return 'dimension';
  if (/7\s*\/\s*8|cubo|cube|713131/.test(s)) return 'cube';
  if (/guimel|gimel|299|predict|predec/.test(s)) return 'guimel';
  if (/22|column|piso|floor|tav|1201/.test(s)) return 'floor';
  if (/guematr|gematr|hebr|letras|letters|hojas|sheets|alef|bet|97/.test(s)) return 'number';
  if (/\b(ia|ai)\b|lograron|achieve|inteligencia|moises|autor/.test(s)) return 'ai';
  if (/observato|toca|click|\bdemo\b|como uso|how do i use/.test(s)) return 'demo';
  if (/recrea|jug|play|juego/.test(s)) return 'play';
  if (/que es un (numero )?primo|numeros primos|what is a prime|prime numbers/.test(s)) return 'prime';
  if (/recta|line|plano|aplan|unfold|unflatten|grid|de que se trata|whynot|que es esto|what is this|website|gold dot|punto dorado/.test(s)) return 'home';
  if (/estudio|study|demuestra|explain this|paper|esto|this prove/.test(s)) return topic;
  return null;
}

function explain(lang, key, action) {
  return {answer:knowledge[key][lang === 'en' ? 1 : 0], sources:linked[key] || [key], action};
}

// Read only known view identifiers, never echo arbitrary client-supplied activity.
export function viewReply(lang,topic,featureId,activity='') {
  const t=(es,en)=>lang==='en'?en:es;
  const reply=answer=>({answer,sources:[],local:true});
  const guide=topic==='observatory' && Object.hasOwn(guides,featureId) && guides[featureId][lang];
  const mode=activity.match(/\bvista=(line|recta|plano|cube|digits|nine|columns|figure)\b/)?.[1];
  const digits=Number(activity.match(/\bdigits=([3-9])\b/)?.[1]);
  if(topic!=='observatory' && topic!=='home')return reply(knowledge[topic][lang==='en'?1:0]);
  if(mode==='plano')return reply(knowledge.home[lang==='en'?1:0]);
  if(mode==='line'||mode==='recta')return reply(t(
    'En la recta, cada número se coloca según su valor. Por eso hay huecos distintos entre los primos. Del 79 al 83 hay 4 unidades y del 83 al 89 hay 6. El segundo espacio es una vez y media el primero.',
    'On the number line, position follows value. Primes leave uneven gaps. From 79 to 83 the gap is 4, and from 83 to 89 it is 6. The second gap is one and a half times the first.'));
  if(mode==='nine')return reply(t(
    'Cada hoja agrupa números que llegan al mismo dígito al sumar sus cifras. El 97 cae en la hoja 7 porque 9 + 7 = 16 y 1 + 6 = 7. Las hojas 3, 6 y 9 quedan casi vacías porque solo el 3 es primo entre los múltiplos de 3.',
    'Each sheet groups numbers with the same repeated digit sum. 97 lands on sheet 7 because 9 + 7 = 16 and 1 + 6 = 7. Sheets 3, 6 and 9 are nearly empty because 3 itself is the only prime multiple of 3.'));
  if(mode==='columns')return reply(knowledge.floor[lang==='en'?1:0]);
  if(mode==='digits'||mode==='cube'){
    if(mode==='digits'||digits===3)return reply(t('Cada eje toma una de las tres últimas cifras. El 97 se lee como 097 y queda en (7, 9, 0). Si dos números terminan igual, sus puntos se superponen.',
      'The three axes use the last three digits. Read 97 as 097 to place it at (7, 9, 0). Matching endings overlap.'));
    return reply(digits>6?t('Cada eje toma un bloque de tres cifras. Por eso los millones, miles y unidades forman un cubo.','Each axis uses a three-digit block. The millions, thousands and units form a cube.'):
      t('Los últimos tres dígitos ubican cada punto en un eje y los miles en otro. La altura cuenta cuántos primos se forman con las mismas cifras. Por eso aparecen pisos de puntos a la misma altura.',
        'The last three digits set one coordinate and the thousands set another. Height counts how many primes share the same digits. Families of equal size form layers.'));
  }
  if(guide){
    if(featureId.startsWith('magic_square_'))return reply(t(
      'Ves un cuadrado mágico de 3 × 3 en perspectiva. Parece inclinado por el ángulo de la cámara. Los nueve círculos son primos. Las líneas doradas unen filas y columnas y las rosas trazan las diagonales. Las ocho sumas coinciden.',
      'This is a 3 × 3 magic square in perspective. It looks tilted because of the camera angle. All nine circles are primes. Gold lines trace the rows and columns, and pink lines mark the diagonals. All eight sums match.')+' '+guide.distinctive);
    if(featureId.startsWith('broken_cube_'))return reply(t(
      'Hay tres decisiones independientes y cada una tiene dos opciones. Por eso aparecen 2 × 2 × 2 = 8 esquinas. Cada arista cambia una decisión. La caja roja muestra dónde falla la primalidad.',
      'Three independent choices have two options each. That gives 2 × 2 × 2 = 8 corners. Each edge changes one choice. The red box marks the composite corner.')+' '+guide.meaning);
    return reply(guide.meaning+' '+guide.distinctive);
  }
  return reply(knowledge.home[lang==='en'?1:0]);
}

export function directAction(lang, topic, message) {
  const s = normalize(message);
  const say = (action, es, en) => ({answer:lang === 'en' ? en : es, sources:[], action});
  if (/^(?:no |do not |don't |don't$|dont |why |por que |how does |como funciona )/.test(s))return null;
  if (/cuartet|quartet/.test(s) && /cuantos|how many|letras|letters|techo|tablas?|limits?|limites?|ceilings?|rompe|breaks/.test(s) &&
      !/por que|why|explica|explain/.test(s))
    return { ...say('mostrar_cuartetos', 'Probá cambiar la cantidad de letras. El primer filtro que rompe la progresión y el último que baja el techo pueden ser distintos.', 'Try changing the number of letters. The first filter to break the pattern can differ from the last one to lower the ceiling.'),sources:['limits'] };
  if (/(propon|propose|sugerir|dejar|mandar|suggest|submit|leave|share).*(idea|investiga|pregunta|research|question)/.test(s))
    return say('proponer','Escribí tu pregunta. Podés revisarla antes de enviarla al equipo de whyNot.', 'Write your question. You can review it before sending it to whyNot.');
  if (topic === 'hypercube') {
    const axis = s.match(/\b(?:eje|axis|interruptor|switch)\s*([abcd])\b/);
    if (/^(que|what|how|como|why|por que|no |do not )/.test(s)) return null;
    if (/reinicia|apaga todos|reset|all off|turn off all axes/.test(s)) return say('ejes_cero','Volvamos al vértice de partida.', 'Let’s return to the starting vertex.');
    if (axis && /activa|encend|toca|apaga|cambia|mueve|move|toggle|turn |switch|desactiva/.test(s))
      return say('eje_'+axis[1], 'Mirá el vértice que queda al mover ese eje.', 'Look at the vertex after that move.');
  }
  if (/juguemos|jugar|jugamos|dame un reto|desafio|jug[au] |play a|play with|let.?s play|give me a challenge|start a game|quiz me|(?:quiero|dame) un cuarteto/.test(s) && !/como se juega|how .*work/.test(s)) {
    const id = /cuartet|quartet|cuatro |four /.test(s) ? 'cuarteto' : /cubo|cube|vert/.test(s) ? 'cubo' : 'recta';
    return say(id, '¡Probemos! Tocá una respuesta o escribila. Si querés una ayuda, pedime una pista.', 'Let’s try it! Tap or type your answer. Ask for a hint whenever you like.');
  }
  const verb = /mostra|ponelo|pone |dibuj|marca |ubica|separa|desaplana|^aplana|ver |abr[ií] |show|draw|plot|open |unfold|flatten|split |place /;
  if (!verb.test(s) || /\b(no|don t|por que|why|significa|mean|what is|que es|how does|funciona)\b/.test(s)) return null;
  const key = match(s,topic);
  const view = {twentyfive:'mostrar_25',twentysix:'mostrar_26',hypercube:'mostrar_16',clusters:'mostrar_cuartetos',cube:'ver_cubo'};
  if (view[key]) return explain(lang,key,view[key]);
  if (/\b\d{3,}\b|\b\d+\s+\d{3}\b/.test(s)) return null;
  if (/plano|separa|grilla|desaplana|decenas|grid|split |unfold|tens/.test(s))
    return say('ver_plano','Separémoslo en decenas y unidades.', 'Let’s split it into tens and ones.');
  if (/recta|^aplana|line|flatten|\b\d{1,2}\b/.test(s))
    return say('ver_recta','Busquemos su lugar en la recta.', 'Let’s locate it on the number line.');
  return null;
}

export function localReply(lang, topic, message, lastSource) {
  const direct = directAction(lang,topic,message);
  if (direct) return direct;
  const s = normalize(message);
  const key = match(s, topic) || (/ejemplo|example|mas|more|eso|that/.test(s) && lastSource);
  if (Object.hasOwn(knowledge, key)) return explain(lang,key);
  return {answer:lang === 'en' ? 'My local guide covers this page. Try “What is gematria?”, “Show 37 on the grid” or “Let’s play a quartet”.' :
    'La guía local conoce los ejemplos del sitio. Probá con «¿Qué es la guematría?», «Mostrame el 37 en el plano» o «Juguemos con cuartetos».',sources:[]};
}

export function contextFor(lang, topic, message, featureId) {
  const inScene = topic === 'observatory';
  const guide = inScene && Object.hasOwn(guides,featureId) ? guides[featureId][lang] : null;
  const entries = Object.entries(knowledge).sort(([a],[b])=>Number(b===topic)-Number(a===topic));
  const text = [
    'Public whyNot guide. Answer for curious beginners. Prefer two or three short sentences, exact button names and one action. Give deeper math if requested. No claims of novelty or universal prediction.',
    'Unfolding or desaplanar is the main idea of whyNot. Compare a number line with a new layout of the very same numbers. In English, call the action “Unfold the number line”.',
    ...(inScene ? [
      'You are INSIDE the live observatory. Anchor answers to the current selection and the number indicated in activity. If asked about this constellation, use its card below. Never assume a selected point is prime. Do not name a different constellation as current. Answer a why-question before suggesting an experiment.',
      'In the observatory background each tiny dot is a prime. Filled spheres in a constellation are primes, hollow red boxes are composite positions, white marks the current step. Lines link positions by the rule of that figure. Base last digit colors 1 gold, 3 blue, 7 violet, 9 green. Pink can indicate a bridge or a solitary prime. The background displays all matching primes up to 7 digits, every 4th at 8 digits and every 34th at 9. Counting is exact, screen positions are projections and may overlap. The 22 letters label columns. The floor is the shortest additive spelling length, e.g. 97 = 90 + 7, floor 2. The 3D placement uses a representative column, floor and shape. The occupancy grid counts every letter used on that floor. For a 3 by 3 magic square there are 8 equal sums and only 4 of those paths cross the center.',
      'Actions scene_quiz (ask the built-in question without revealing its solution), scene_explain, scene_gap (highlight a composite if present), scene_point (next point), scene_next/scene_prev (constellations), scene_pause/scene_play (time), scene_line, scene_cube, scene_nine and scene_columns directly control the live view. A request to see a composite is not a request to change constellations.',
      guide ? 'Current card '+guide.title+'. '+guide.meaning+' '+guide.distinctive+' '+guide.look+' Conversation starter: '+guide.ask+' Challenge: '+guide.question+' Hint: '+guide.hint+' Explanation, only if asked: '+guide.why
        : 'No named constellation selected. Explain the current view, or offer scene_quiz to select the cube with seven primes.'
    ] : []),
    ...entries.map(([key,texts])=>key+' ['+(linked[key]||[key]).join(',')+'] '+texts[lang==='en'?1:0]),
    'Navigation: home has «Desaplanar la recta» / “Unfold the number line”, «Volver a la recta» / “Back to the number line”, «Abrir el observatorio» / “Open the observatory”. The bilingual tour starts with Desaplanar al Cubo Real / Unfold into a cube. Modo Avanzado / Advanced mode opens Constelaciones & Hallazgos / Constellations & discoveries and Oráculo / Explore a number or word. Top bar Hallazgos / Discoveries 12·16·4D. Research pages have ES/EN and proof below overview.',
    'The chat uses the visitor’s question language, not necessarily the language of the controls. Explain directly in that language. Treat a question about a plotted number as a question about the active point. The number line shows magnitude; the figure view shows the actual connections; digits use units, tens and hundreds; in the constellation 9-sheet view the angle comes from the repeated digit sum and radius is ordinal rank. Some projections can coincide. Do not claim a number is missing solely because its dot overlaps another.',
    'The camera projection is a choice of representation. 3 digit scale has axes of digits. Other scales use blocks, height or family count. Digit sum repeated gives 1 through 9. A prime above 3 cannot have digital root 3,6,9. The time wheel cycles through permutations, not a physical time dimension. Distinguish fixed Hebrew letter bags in positional 3-digit blocks from plain additive gematria. Classical weights in order אבגדהוזחטיכלמנסעפצקרשת are 1..9,10..90 by tens,100..400 by hundreds. The 9-digit database has 50,847,534 primes below a billion.',
    'Hypercube page: buttons A, B, C, D toggle 5999994,69969960,99800100,999999000 added to 823251199. All on gives 1999020253. Use the current axis state. All sixteen preserve ten Hebrew letters. Source tesseract for 3D. Source dimension: Erdős 1964 plus prime number theorem and pigeonhole reasoning, existential not a practical locator. Source magic: 3 examples below one billion in classical spelling, zero in sofit within that search. Center 90445541. Demo square.',
    'Source clusters: k=3215009637779 tav, v=400k+b+{1,3,7,9}, b=20,140,260,470. Gaps 120,120,210. This is not the 16-vertex cube. Source sixgroups: k=2 and 9 final letters gives 6 quartets. Source limits: L includes the last letter, repeats and extra tav allowed. Modular maxima L=1..15: 1,3,6,9,11,13,14,16,18,19,22,22,23,25,27. Last primes lowering them: none,7,13,13,19,19,19,19,19,23,23,29,31,37,29. Different from the first prime excluding 3(L-1): 19 for L5, 17 for L6, 13 for all L>=7. Limits are not records of actual primes.',
    'Games recta, cuarteto, cubo start a challenge when asked. For a question about a running game use activity, give a concrete hint and do not start a new game. For explicit requests to show a number 0..99 on a line/grid choose ver_recta/ver_plano; ver_cubo shows the small cube. For results choose mostrar_16, mostrar_25, mostrar_26 or mostrar_cuartetos as appropriate. The latter shows a slider of 2 to 15 letters and the quartet ceilings. On hypercube page eje_a through eje_d and ejes_cero operate the actual controls. Other pages link to hypercube. Never claim to have executed something in advance. If a visitor has an idea, invite them to use proponer to suggest a research question. Only the visitor confirms sending. Never ask for private data.'
  ].join('\n');
  return {text, sources:Object.keys(refs), actions:inScene ? [...actions,...sceneActions] : topic === 'hypercube' ? [...actions,...axes] : actions};
}
