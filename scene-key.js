import { ALEFBET_KEYS, toMinimalGematria } from './gematria.js?v=3.0.0';

// One explanation per symbol, shared between the on-screen key and the chat.
export const keyQuestions = {
  dots:['¿Por qué hay círculos?', 'Why are there circles?'],
  gap:['¿Qué significa el cuadrado rojo?', 'What does the red square mean?'],
  links:['¿Qué unen las líneas?', 'What do the lines connect?'],
  colors:['¿Qué significan los colores?', 'What do the colors mean?'],
  time:['¿Por qué se mueve el punto blanco?', 'Why does the white dot move?'],
  columns:['¿Por qué hay 22 columnas?', 'Why are there 22 columns?'],
  floor:['¿Qué es un piso?', 'What is a floor?'],
  shapes:['¿Qué son las formas I a IV?', 'What are forms I to IV?'],
  samples:['¿Es una aproximación?', 'Is this an approximation?'],
  sheets:['¿Por qué hay 9 hojas?', 'Why are there 9 sheets?'],
  line:['¿Qué significa desaplanar?', 'What does unfolding mean?']
};
const normalized = s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!,.:;]/g,' ').trim().replace(/\s+/g,' ');
const questionKeys = new Map(Object.entries(keyQuestions).flatMap(([id,strings])=>strings.map(text=>[normalized(text),id])));
export function keyTopic(message){
  const text=normalized(message);
  if(questionKeys.has(text))return questionKeys.get(text);
  if(/^(que es cada cosa|que significa todo esto|what does everything mean)$/.test(text))return 'overview';
  if(/^(por que se mueve|why is it moving)$/.test(text))return 'time';
  if(/\b(rayas?|rayitas?)\b/.test(text))return 'links';
  if(/\b(97 y el 79|79 y el 97|97 and 79|79 and 97)\b/.test(text))return 'line';
  if(/^(?:abr[ií]|ver |cambia|mostra|activa|move |open |show |switch |go |play |dame un reto|ask me)/.test(text))return null;
  if(/\b(?:aproximaci\w*|aproximad\w*|muestra de primos|muestreo|redondeo|se dibujan todos|estan todos|todos los primos en pantalla|exactos o|approxim\w*|sampling|sampled|every prime shown|are all (?:the )?primes (?:shown|visible)|is (?:this|it) exact)\b/.test(text))return 'samples';
  if(/\b(?:formas? (?:i|ii|iii|iv|minimas)|forms? (?:i|ii|iii|iv))\b/.test(text))return 'shapes';
  if(/(?:22 (?:letras|leters|columnas|columns|letters|dimensiones|dimensions)|veintidos|letras hebreas|columnas de letras|hebrew letters|letter columns)/.test(text))return 'columns';
  if(/^(?:que (?:es|son|significa|indica)|como (?:se )?(?:calcula|leo)|what (?:does|is|are)|how (?:do|is)) .*\b(?:pisos?|floors?)\b/.test(text))return 'floor';
  if(/\b(?:punto blanco|white (?:dot|ball)|se mueve|tiempo vivo|pulsos?|moving dot|why does it move)\b/.test(text))return 'time';
  if(/\b(?:cuadraditos?|cuadrad[oa]s? roj[oa]s?|cubo rojo|red (?:square|cube|box)|hueco rojo)\b/.test(text))return 'gap';
  if(/\b(?:colores|colou?rs?|color|de distintos colores)\b/.test(text))return 'colors';
  if(/\b(?:circulos?|esferas?|bolitas?|puntitos|circles?|spheres?|bolas|puntitos de luz)\b/.test(text) || /^(?:que (?:son|representan|significan)|what (?:are|do)) .*\b(?:puntos|dots|points)\b/.test(text))return 'dots';
  if(/\b(?:lineas|aristas|conexiones|edges|connections|lines)\b/.test(text) && !/cuantas|how many/.test(text))return 'links';
  if(/^(?:que|como|por que|what|why|how) .*(?:desaplanar|aplanamiento|aplanar la recta|unfolding|flattening|distancia en esta vista|distance mean in this view)/.test(text))return 'line';
  if(/\b(?:9 hojas|nueve hojas|9 sheets|nine sheets|hoja cae el 97|sheet does 97|suma de cifras en esta vista|digit sum mean in this view)\b/.test(text))return 'sheets';
  if(/^(?:que es un (?:numero )?primo|what is a prime(?: number)?)$/.test(text))return 'prime';
  if(/(?:las cifras en esta vista|read the digits in this view|altura en esta vista|height mean in this view)/.test(text))return 'axes';
  return null;
}

export function explainKey(id,lang,{number=97,layout='',digits=5,activeView='',gap}={}){
  const en=lang==='en';
  const pick=(es,eng)=>en?eng:es;
  const fmt=value=>BigInt(value).toLocaleString(en?'en-US':'es-AR');
  const m=toMinimalGematria(number)||toMinimalGematria(97);
  const amount=fmt(m.floorBig);
  const expression=m.activeCols.map(c=>c.isTav?fmt(BigInt(number)/400n)+' × 400':String(c.val)).join(' + ');
  const value=fmt(number);
  const floor=pick(`${value} = ${expression}. Su escritura mínima usa ${amount} ${m.floorBig===1n?'letra':'letras'}, así que está en el piso ${amount}.`,
    `${value} = ${expression}. Its shortest spelling uses ${amount} ${m.floorBig===1n?'letter':'letters'}, so it belongs on floor ${amount}.`);
  switch(id){
    case 'overview':return pick('Cada punto del fondo es un primo. En la figura, un círculo marca un primo, una caja roja marca un compuesto y la luz blanca señala la posición actual. Las líneas unen números relacionados. Tocá un número y preguntá por él.', 'Every background dot is a prime. In the figure, a circle marks a prime, a red box marks a composite and the white light shows the current position. Lines connect related numbers. Tap any number to ask about it.');
    case 'dots':return pick('Cada puntito del fondo representa un primo. Los círculos grandes son las esferas de los primos que estás explorando. Los agrandamos para que puedas tocarlos y comparar sus números. El círculo blanco señala dónde vas.',
      'Each tiny dot in the background represents a prime. The large circles are spheres marking the primes you are exploring. Their size makes them easy to tap and compare. White marks the current position.');
    case 'gap':{
      const example=gap?.factors ? fmt(gap.number)+' = '+gap.factors.split('(')[0].trim() : pick('713.131 = 47 × 15.173','713,131 = 47 × 15,173');
      return pick('El cuadrado rojo es un cubo hueco. La regla de la figura lo coloca ahí, pero el número se puede descomponer en factores. Por ejemplo, '+example+'. El color te ayuda a encontrar dónde se corta el patrón.',
        'The red square is a hollow cube. The number fits the pattern, but it has factors. For example, '+example+'. Red marks where the run of primes breaks.');
    }
    case 'colors':return pick('En los puntos comunes, el último dígito da el color. Dorado para 1, celeste para 3, violeta para 7 y verde para 9. El 2 y el 5 son casos aparte. Un punto rosa puede marcar un primo sin hermanos o un puente entre familias. Buscá el contorno rojo hueco para reconocer un compuesto.',
      'Ordinary dots use the last digit. Gold means 1, blue 3, violet 7 and green 9. The primes 2 and 5 are special cases. Pink can mark a solitary prime or a bridge between families. An empty red outline marks a composite.');
    case 'links':
      if(layout==='magic_square_3x3')return pick('El dorado recorre filas y columnas. El rosa cruza las diagonales. Las ocho líneas suman lo mismo. ¿Cuántas pasan por el centro? Solo cuatro.', 'Gold follows rows and columns. Pink crosses the diagonals. All eight lines have the same sum, and four pass through the center.');
      if(layout==='quartet_grid')return pick('El dorado une los cuatro primos de cada fila. El rosa conecta finales iguales en distintas filas. Seguí una columna y mirá cuánto cambia el número.','Gold connects the four primes in each row. Pink links matching endings across rows. Follow a column and compare the jumps.');
      if(layout.startsWith('hypercube_'))return pick('Una arista cambia un solo interruptor. El dorado une esquinas de un cubo y el rosa conecta cubos por los ejes adicionales. Una arista roja toca un compuesto.','One edge changes just one switch. Gold joins corners in a cube and pink joins cubes along extra axes. A red edge touches a composite.');
      return pick('Cada línea une números relacionados por la regla de la figura. En el cubo, un paso cambia un par de letras. El dorado une primos y el rojo llega a una esquina compuesta. Si cambiás la vista, escondemos las líneas para comparar posiciones.',
        'A line links numbers related by the rule of the figure. In the cube, one step swaps one pair of letters. Gold joins primes and red reaches a composite corner. Other views hide the lines so you can compare positions.');
    case 'time':return pick('La luz blanca es un marcador. Va de un número al siguiente y la barra inferior muestra el valor. Cada paso recorre una permutación o una posición de la figura. Tocá un punto para frenar y leerlo.', 'The white light is a marker. It visits each arrangement or position in turn, with its value shown along the bottom. Tap a point to pause and read it.');
    case 'columns':return pick('Cada una de las 22 letras hebreas tiene una columna. Sus valores son 1 a 9, 10 a 90 de diez en diez y 100, 200, 300 y 400. Para 97 usás צ (90) y ז (7). En el tablero contás cada letra. En 3D cada número ocupa una sola posición según una letra de referencia, el piso y la forma. ', 'The 22 Hebrew letters each have a column. Their values run from 1 to 9, then 10 to 90 in tens, then 100, 200, 300 and 400. For 97 use צ (90) and ז (7). The board counts each letter. The 3D view places each number once using a reference letter, floor and shape. ')+floor;
    case 'floor':return floor+pick(' Cada tav (ת) suma 400. Para 1.201 usás tres tav y un álef (1), cuatro letras. En este tablero la altura cuenta letras. En la cuenta 400k + r, k cuenta solo las tav.', ' Each tav (ת) adds 400. For 1,201 use three tavs and one aleph (1), four letters. Height here counts letters. In 400k + r, k counts only tavs.');
    case 'shapes':return pick('Separá las tav de 400. Mirá qué queda. La forma I solo tiene unidades (401), la II decenas y unidades (419), la III centenas y unidades (503) y la IV las tres (617). Es otra forma de agrupar números de un mismo piso.', 'Set aside the tavs worth 400. Look at what remains. Form I has ones only (401), II tens and ones (419), III hundreds and ones (503), and IV all three (617). This groups numbers within a floor.');
    case 'samples':return pick('El conteo es exacto. Para que la imagen se mueva con fluidez, la nube muestra todos los primos hasta 7 cifras, uno de cada 4 en la escala de 8 y uno de cada 34 en la de 9. En esa última hay 50.847.534 primos. Dos números pueden taparse en la proyección. La forma del dibujo por sí sola no prueba primalidad.',
      'The counts are exact. For smooth motion, the background shows all primes up to 7 digits, one in every 4 at the 8-digit scale and one in every 34 at 9 digits. That last set has 50,847,534 primes. Points can overlap in projection. A pattern alone does not prove primality.');
    case 'sheets':return pick('Sumá los dígitos hasta que quede uno. Para 97, 9 + 7 = 16 y 1 + 6 = 7. Va a la hoja 7. En las hojas 3, 6 y 9 solo cabe un primo, el 3. Todos los demás números de esas hojas son múltiplos de 3 mayores que 3.', 'Add digits until one is left. For 97, 9 + 7 = 16 and 1 + 6 = 7. It goes on sheet 7. The only prime on sheets 3, 6 or 9 is 3. All other numbers on those sheets are larger multiples of 3.');
    case 'line':return pick('Sobre la recta importa cuánto vale cada número. Dos saltos iguales ocupan el mismo espacio. Al desaplanarla, las cifras o las letras deciden la posición. Probá con 97 y 79. En la recta están a 18 unidades, pero al ordenar por cifras pertenecen a la misma familia.',
      'On the number line, equal differences take equal space. Unfolding lets digits or letters determine position. Try 97 and 79. They are 18 units apart on the line but belong to the same digit family.');
    case 'prime':return pick('Un primo es un entero mayor que 1 que solo se divide exactamente por 1 y por sí mismo. El 7 es primo. El 9 es compuesto porque 3 × 3 = 9.', 'A prime is a whole number greater than 1 divisible only by 1 and itself. Seven is prime. Nine is composite because 3 × 3 = 9.');
    case 'axes':
      if(activeView==='columns')return explainKey('columns',lang,{number});
      if(digits<=3 || activeView==='digits')return pick('Usá las últimas tres cifras. 097 tiene 7 unidades, 9 decenas y 0 centenas. Son sus coordenadas X, Y y Z.', 'Read the last three digits. 097 has 7 ones, 9 tens and 0 hundreds. These give X, Y and Z.');
      return digits<=6?pick('En esta escala, 12.347 se separa en 12 y 347. El último bloque va en X y los miles en Z. La altura cuenta los primos de la misma familia de cifras.', 'At this scale, split 12,347 into 12 and 347. The final block gives X and the thousands give Z. Height counts primes in the same digit family.'):
        pick('Separá el número en bloques de tres cifras. Las unidades van en X, los miles en Z y los millones dan la altura.', 'Split the number into three-digit blocks. Units give X, thousands give Z and millions give height.');
  }
}

// The key lives over the sky. Its questions use the same conversation as the selected point.
export function installKey(hud, getState) {
  const key=document.createElement('details');
  key.className='wn-map-key';
  key.innerHTML='<summary><i class="wn-ball"></i><span></span><i class="wn-square"></i><span></span><b></b></summary><div class="wn-key-body"><p></p><div class="wn-key-topics"></div><div class="wn-key-letters"></div><button type="button" class="wn-key-ask" data-assistant="help"></button></div>';
  const [prime,gap]=key.querySelectorAll('summary span');
  const title=key.querySelector('summary b');
  const text=key.querySelector('p');
  const topics=key.querySelector('.wn-key-topics');
  const letters=key.querySelector('.wn-key-letters');
  const ask=key.querySelector('.wn-key-ask');
  let selected='dots';
  const labels={
    es:['Círculos','Cuadrados','Líneas','Colores','Tiempo','22 letras','Pisos','Formas','¿Es exacto?','9 hojas','Recta'],
    en:['Circles','Squares','Lines','Colors','Time','22 letters','Floors','Forms','Is it exact?','9 sheets','Line']
  };
  function render(){
    const lang=document.documentElement.lang==='en'?'en':'es', en=lang==='en', state=getState();
    prime.textContent=en?'Prime':'Primo';
    gap.textContent=en?'Composite':'Compuesto';
    title.textContent=key.open?(en?'Close ×':'Cerrar ×'):(en?'How to read it':'Cómo leerlo');
    if(!key.open)return;
    topics.replaceChildren();
    Object.keys(keyQuestions).forEach((id,i)=>{
      const option=document.createElement('button');
      option.type='button';
      option.textContent=labels[lang][i];
      option.setAttribute('aria-pressed',String(id===selected));
      option.onclick=()=>{selected=id;render();topics.children[i].focus({preventScroll:true});};
      topics.append(option);
    });
    text.textContent=explainKey(selected,lang,state);
    letters.hidden=!['columns','floor','shapes'].includes(selected);
    if(!letters.hidden){
      const m=toMinimalGematria(state.number);
      letters.replaceChildren(...ALEFBET_KEYS.map(k=>{
        const label=document.createElement('span');
        const col=m?.activeCols.find(v=>v.char===k.char);
        label.classList.toggle('used',!!col);
        label.textContent=k.char+' '+k.val+(col?.isTav?' ×'+col.countFormatted:'');
        return label;
      }));
    }
    ask.textContent=en?'Ask about this in chat →':'Preguntar sobre esto →';
    ask.dataset.question=keyQuestions[selected][Number(en)];
  }
  key.querySelector('.wn-key-body').prepend(topics);
  key.addEventListener('toggle',render);
  ask.addEventListener('click',()=>{key.open=false;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && key.open){key.open=false;key.querySelector('summary').focus();}});
  window.addEventListener('whynot:context',render);
  window.addEventListener('whynot:focus-figure',()=>{key.open=false;});
  hud.append(key);
  render();
  return key;
}
