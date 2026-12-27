import { sourceFor, axes, ceilings, finalPrimes } from './assistant-content.mjs';

const $ = (tag, parent, text, cls) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
};
function button(parent, text, click) {
  const btn = $('button',parent,text);
  btn.type = 'button';
  btn.addEventListener('click', click);
  return btn;
}
const language = lang => (es, en) => lang === 'en' ? en : es;
const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const isPrime = n => {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i=2; i*i<=n; i++) if (n%i === 0) return false;
  return true;
};
const smallPrimes = Array.from({length:100}, (_,n) => n).filter(isPrime);

function dotPlot(host, n, grid, t, mystery=false) {
  const canvas = $('canvas', host);
  const w = 316, h = grid ? 174 : 84, scale = 2;
  canvas.width = w*scale;
  canvas.height = h*scale;
  canvas.setAttribute('role','img');
  const tens = Math.floor(n/10), ones = n%10;
  const alt = grid ? t(tens+' decenas y '+ones+' unidades',tens+' tens and '+ones+' ones') :
    t(n+' en la recta de 0 a 100',n+' on the line from 0 to 100');
  canvas.setAttribute('aria-label',alt);
  const c = canvas.getContext('2d');
  if (!c) { $('span',host,alt); return; }
  c.scale(scale,scale);
  c.textAlign='center';
  c.font='12px system-ui';
  c.fillStyle='#bed2e3';
  const x = m => grid ? 32 + Math.floor(m/10)*29 : 18+m*2.8;
  const y = m => grid ? 134 - (m%10)*12 : 43;
  c.strokeStyle='#36536c';
  c.beginPath();
  if (grid) {
    for(let j=0;j<10;j++){
      const px=x(j*10), py=y(j);
      c.moveTo(px,26); c.lineTo(px,134);
      c.moveTo(32,py); c.lineTo(293,py);
      c.fillText(j,px,150); c.fillText(j,16,py+4);
    }
    c.fillText(t('Decenas','Tens'),162,169);
    c.fillText(t('Unidades','Ones'),61,14);
  } else {
    c.moveTo(18,43); c.lineTo(298,43);
    for (const j of [0,25,50,75,100]) c.fillText(j,x(j),65);
  }
  c.stroke();
  for (const v of [...smallPrimes,n]) {
    c.beginPath();
    c.arc(x(v),y(v),v===n?5:2.4,0,Math.PI*2);
    c.fillStyle=v===n?'#ffdb88':'#8edcff';
    c.fill();
  }
  c.fillStyle='#ffdb88'; c.font='bold 14px system-ui';
  if (!grid || mystery) c.fillText(mystery?'?':n,x(n),y(n)-10);
}

function face(host, nums) {
  const row = $('div', host, undefined, 'wn-math-face');
  for (const v of nums) $('span',row,v);
  return row;
}

// A cube is a three-axis section of the higher dimensional examples.
// Keeping the low three bits in their actual order preserves all twelve edges.
export function cubeSections(feature) {
  const vertices = feature.vertices5d ?? [...feature.primes.map(val=>({val,isPrime:true})),
    ...feature.missing.map(({number,factors})=>({val:number,isPrime:false,factors}))]
    .sort((a,b)=>Number(a.val)-Number(b.val));
  if (![8,16,32].includes(vertices.length)) throw new Error('Unknown example');
  return Array.from({length:vertices.length/8}, (_,i)=>vertices.slice(i*8,i*8+8));
}

let catalog;
async function showCube(host, href, lang, onActivity) {
  const t=language(lang);
  const card=$('div',host,t('Buscando los vértices…','Loading the vertices…'),'wn-cube-card');
  let sections;
  try {
    catalog ??= fetch(new URL('./data/discoveries.json',import.meta.url)).then(r=>{
      if (!r.ok) throw new Error('Missing catalog');
      return r.json();
    });
    const id=new URL(href,import.meta.url).searchParams.get('feat');
    const feature=(await catalog).featured.find(f=>f.id===id);
    sections=cubeSections(feature);
  } catch {
    catalog=null;
    card.textContent=t('Abrí el observatorio para ver los números.','Open the observatory to see the numbers.');
    return;
  }
  if (!card.isConnected) return;
  card.replaceChildren();
  const total=sections.length;
  const indexLabel=$('div',card,undefined,'wn-cube-tabs');
  const chart=$('div',card,undefined,'wn-cube-chart');
  chart.setAttribute('role','group');
  chart.setAttribute('aria-label', t('Explorá ocho vértices', 'Explore eight vertices'));
  const output=$('div',card,undefined,'wn-cube-number');
  output.setAttribute('role','status');
  const help=$('p',card,t('Tocá un punto. Los dorados son primos y los huecos son compuestos.',
    'Tap a dot. Gold dots are prime and hollow dots are composite.'));
  help.className='wn-cube-help';
  const fmt = n => BigInt(n).toLocaleString(lang==='es'?'es-AR':'en-US');
  const vertex = i => [20+42*(i&1)+18*((i>>2)&1),34+56*((i>>1)&1)-24*((i>>2)&1)];
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('viewBox','0 0 100 100');
  lines.setAttribute('preserveAspectRatio','none');
  lines.setAttribute('aria-hidden','true');
  for(let a=0;a<8;a++) for(const bit of [1,2,4]){
    if(a&bit)continue;
    const [x,y]=vertex(a), [u,v]=vertex(a|bit);
    const line=document.createElementNS(lines.namespaceURI,'line');
    for(const [key,value] of Object.entries({x1:x,y1:y,x2:u,y2:v}))line.setAttribute(key,value);
    line.setAttribute('vector-effect','non-scaling-stroke');
    if((a|bit)===6 || a===6) line.setAttribute('stroke-dasharray','4 4');
    lines.append(line);
  }
  chart.append(lines);
  let layer=0;
  const tabs=total===1?[]:sections.map((_,i)=>button(indexLabel,
    (t('Cubo ','Cube '))+(i+1),()=>draw(i,true)));
  const points=sections[0].map((_,i)=>{
    const [x,y]=vertex(i);
    const node=button(chart,'',()=>choose(i,true));
    node.style.left=x+'%';
    node.style.top=y+'%';
    return node;
  });
  function choose(i, notify){
    const v=sections[layer][i];
    points.forEach((node,j)=>node.setAttribute('aria-pressed',String(j===i)));
    output.replaceChildren();
    $('strong',output,fmt(v.val));
    const kind=v.isPrime?t('Primo','Prime'):t('Compuesto','Composite');
    $('span',output,kind + (v.factors?' · '+v.factors:''));
    if(notify) onActivity?.(t('Cubo ','Cube ')+(layer+1)+' · '+fmt(v.val)+' · '+kind);
  }
  function draw(i, notify=false){
    layer=i;
    tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(j===i)));
    points.forEach((node,j)=>{
      const v=sections[layer][j];
      node.classList.toggle('is-composite',!v.isPrime);
      node.setAttribute('aria-label',fmt(v.val)+' · '+(v.isPrime?t('primo','prime'):t('compuesto','composite')));
    });
    choose(0,notify);
  }
  draw(0);
}

function moveHome(number, unfolded) {
  const target = document.querySelector('#mobileHome .mh-lab');
  if (target) window.dispatchEvent(new CustomEvent('whynot:plot',{detail:{number,unfolded}}));
  return target;
}

function readNumber(message, previousActivity) {
  const value = message.match(/\b\d+\b/)?.[0];
  if (value && Number(value) > 99) return null;
  const state = document.body.dataset.assistantState || previousActivity || '';
  return Number(value ?? state.match(/\bn=(\d{1,2})\b/)?.[1] ?? 97);
}

export function question(id, round, lang, first=97) {
  const t = language(lang);
  if (id==='recta') {
    const n = [first,37,53,19,71,43,89][round%7];
    const a = Math.floor(n/10), b=n%10;
    const swap = a===b ? (n+11)%100 : 10*b+a;
    const extra = [n+1,n-1,n+2].find(v=>v>=0 && v<100 && v!==swap);
    return {n, options:[n,swap,extra], solution:n,
      ask:t('¿Qué número está marcado en el plano?','Which number is marked on the grid?'),
      hint:t('Leé primero las decenas en horizontal y después las unidades en vertical.','Read the tens across first, then the ones upwards.'),
      clue:t(a+' decenas y '+b+' unidades',a+' tens and '+b+' ones'),
      why: a+' × 10 + '+b+' = '+n+'.'};
  }
  if (id==='cuarteto') {
    const bases = [[10,20,30],[100,110,120],[190,200,210],[820,830,840],[1480,1490,1500]][round%5];
    const options = bases.map(x=>x+1);
    return {options,solution:options[0],
      ask:t('¿Qué número inicia un grupo de cuatro primos?', 'Which number starts a group of four primes?'),
      hint:t('Sumá 2, 6 y 8 al inicio. Si uno de los cuatro es múltiplo de 3, descartá el grupo.', 'Add 2, 6 and 8 to the start. If any of the four is divisible by 3, rule that group out.'),
      clue:t('Cuatro finales en una misma decena','Four endings in one block of ten'),
      why:[0,2,6,8].map(i=>options[0]+i).join(' · ')+t(' son cuatro primos.',' are all prime.')};
  }
  const [start,shift] = [[11,90],[101,90],[11,180],[191,630],[101,720]][round%5];
  const front=[start,start+2,start+6,start+8], answer=front[3]+shift;
  return {front,shift, options:[answer,answer-1,answer+2], solution:answer,
    ask:t('¿Qué vértice completa la segunda cara?','Which vertex completes the second face?'),
    hint:t('Cada vértice de abajo suma lo mismo al de arriba. Compará los dos primeros.', 'Every bottom vertex adds the same amount to the one above. Compare the first pair.'),
    clue:front[0]+' → '+(front[0]+shift),
    why:front[3]+' + '+shift+' = '+answer+t('. Las ocho esquinas son primas.','. All eight corners are prime.')};
}

export function mountGame(host,{lang,id,message='',onActivity,onSpeak,autoRead,onAsk}) {
  const t = language(lang);
  const first = readNumber(message,'') ?? 97;
  let round=0, solved=false, q, answers, feedback, spoken, attempts, activeButtons, tiles;
  host.classList.add('wn-math');
  const say = text => { spoken=text; if(autoRead()) onSpeak(text); };
  function update(note) {
    onActivity([id,q.ask,q.clue,answers.join(', '),q.hint,'intentos / attempts '+attempts,note].join(' | '));
  }
  function begin() {
    host.replaceChildren();
    attempts=0; solved=false;
    q=question(id,round,lang,first);
    answers=q.options.slice();
    for (let i=answers.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [answers[i],answers[j]]=[answers[j],answers[i]];
    }
    const title=$('div',host,undefined,'wn-math-actions');
    $('strong',title,t('Reto ','Challenge ')+(round+1));
    button(title,t('Escuchar','Listen'),()=>onSpeak(spoken));
    $('p',host,q.ask);
    if (id==='recta') dotPlot(host,q.n,true,t,true);
    if (id==='cuarteto') tiles=face(host,['…1','…3','…7','…9']);
    if (id==='cubo') {
      face(host,q.front);
      tiles=face(host,[...q.front.slice(0,3).map(v=>v+q.shift),'?']);
    }
    const wrap=$('div',host,undefined,'wn-math-options');
    activeButtons=answers.map((v,i)=>button(wrap,'ABC'[i]+' · '+v,()=>choose(i)));
    feedback=$('p',host,'','wn-math-status');
    feedback.setAttribute('role','status');
    const row=$('div',host,undefined,'wn-math-actions');
    button(row,t('Pista','Hint'),()=>hint());
    button(row,t('Preguntar por el reto','Ask about this'),()=>onAsk(t('¿Qué regla puedo usar para resolver este reto?', 'What rule can I use to solve this challenge?')));
    button(row,t('Otro reto','Next round'),()=>{round++;begin();host.scrollIntoView({block:'nearest'});});
    update('nuevo / new');
    const extra = id==='cubo'?q.front.join(', ')+'. '+q.front.slice(0,3).map(v=>v+q.shift).join(', '):q.clue;
    say(q.ask+' '+extra+'. '+answers.map((v,i)=>'ABC'[i]+', '+v).join('. '));
  }
  function hint(){
    feedback.textContent=solved?q.why:q.hint;
    update(feedback.textContent);
    say(feedback.textContent);
  }
  function choose(i){
    if(solved) return;
    attempts++;
    const value=answers[i];
    solved=value===q.solution;
    let text;
    if(solved){
      activeButtons.forEach(btn=>{btn.disabled=true;});
      activeButtons[i].classList.add('wn-math-correct');
      text=t('¡Acertaste! ','Correct! ')+q.why;
      if(id==='recta') moveHome(q.n,true);
      if(id==='cubo') tiles.lastElementChild.textContent=value;
      if(tiles) tiles.classList.add('solved');
    }else{
      activeButtons[i].disabled=true;
      if(id==='cuarteto'){
        const bad=[0,2,6,8].map(v=>v+value).find(v=>v%3===0);
        text=t('Ese grupo incluye un compuesto. ','That group contains a composite. ')+bad+' = 3 × '+(bad/3)+'.';
      }else text=t('Probá otra vez. ','Try again. ')+q.hint;
    }
    if(id==='cuarteto'){
      [0,2,6,8].forEach((step,j)=>{
        const n=value+step;
        tiles.children[j].textContent=n;
        tiles.children[j].classList.toggle('miss',n%3===0);
      });
    }
    feedback.textContent=text;
    update(value+' → '+text);
    say(text);
  }
  begin();
  return {tryAnswer(text){
    const s=clean(text).replace(/[.!?]+$/,'');
    if (/^(otra|otro|otro reto|siguiente|next|next round|another)$/.test(s)) {round++;begin();return true;}
    if (/^(pista|una pista|dame una pista|hint|give me a hint|a hint)$/.test(s)) {hint();return true;}
    if(solved) return false;
    const item=s.match(/^(?:(?:la|el|es|opcion|the|answer|option|i think|creo que es)\s+)*([abc]|\d+)$/);
    if(!item) return false;
    const i=/^[abc]$/.test(item[1])?'abc'.indexOf(item[1]):answers.indexOf(Number(item[1]));
    if(i<0){feedback.textContent=t('Elegí A, B o C.','Choose A, B or C.');return true;}
    choose(i);return true;
  }};
}

export function describeAxes() {
  const buttons=[...'ABCD'].map(a=>document.getElementById('toggleAxis'+a));
  if (!buttons.every(Boolean)) return '';
  const state=buttons.map((b,i)=>'ABCD'[i]+'='+Number(b.getAttribute('aria-pressed')==='true')).join(' ');
  const q=document.querySelector('[data-mobile-q][aria-pressed=true]')?.dataset.mobileQ || '1';
  const num=document.getElementById('readoutNumber').textContent;
  const result=document.getElementById('readoutBadge').textContent;
  const summary=state+' · q='+q+' · '+num+' · '+result;
  document.body.dataset.assistantState=summary;
  return summary;
}

function research(host,t) {
  const form=$('form',host);
  const label=$('label',form,t('¿Qué te gustaría investigar?', 'What would you like to explore?'));
  const idea=$('textarea',label);
  idea.required=true; idea.minLength=12; idea.maxLength=500;
  idea.placeholder=t('¿Qué pasa si usamos cinco letras al final?', 'What happens if we use five letters at the end?');
  $('p',form,t('De 12 a 500 caracteres. Se envía solo esta idea al equipo de whyNot. Evitá incluir datos personales.', '12 to 500 characters. Only this idea goes to the whyNot team. Leave out personal details.'));
  const status=$('p',form);
  status.setAttribute('role','status');
  const submit=$('button',form,t('Enviar mi idea','Send my idea'));
  submit.type='submit';
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(submit.disabled)return;
    if(idea.value.trim().length<12){status.textContent=t('Contanos un poco más.','Tell us a little more.');return;}
    submit.disabled=true; idea.readOnly=true;
    const timer=new AbortController(), timeout=setTimeout(()=>timer.abort(),12000);
    try{
      const response=await fetch(new URL('api/research-ideas',import.meta.url),{
        method:'POST',headers:{'Content-Type':'application/json'},signal:timer.signal,
        body:JSON.stringify({idea:idea.value.trim(),lang:document.documentElement.lang==='en'?'en':'es',topic:document.body.dataset.article||'home'})
      });
      if(response.status===429)throw new Error('quota');
      if(response.status!==201 || (await response.json()).ok!==true)throw new Error('failed');
      form.replaceChildren();
      $('p',form,t('¡Gracias! Tu pregunta quedó en el buzón de whyNot.', 'Thank you! Your question is in the whyNot inbox.')).setAttribute('role','status');
    }catch(error){
      status.textContent=error.message==='quota'?t('El buzón recibió muchas ideas. Probá mañana.', 'The inbox has reached its limit. Try again tomorrow.'):
        t('No pudimos confirmar el envío. Conservamos el texto acá para que lo copies o vuelvas a intentar.','Delivery could not be confirmed. Your text is still here to copy or retry.');
      submit.disabled=false;idea.readOnly=false;
    }finally{clearTimeout(timeout);}
  });
}

function exploreCeilings(host, t, message, onActivity) {
  const width = Number(message.match(/\b(\d+)\s*(?:letras|letters)\b/i)?.[1]);
  const label = $('label',host);
  const count = $('strong',label);
  const input = $('input',label);
  input.type='range';
  input.min=2; input.max=15; input.step=1; input.value=width>=2 && width<=15 ? width : 5;
  const status=$('div',host,undefined,'wn-math-maxima');
  status.setAttribute('aria-live','polite');
  function show(){
    const L=input.valueAsNumber;
    count.textContent=t('Letras finales','Final letters')+' · '+L;
    const first=L<5 ? '—' : L===5 ? 19 : L===6 ? 17 : 13;
    const max=ceilings[L-2], last=finalPrimes[L-2];
    status.replaceChildren();
    for(const [name,v] of [[t('Meta 3 × (L − 1)','Target 3 × (L − 1)'),3*(L-1)],
      [t('Primer primo que la impide','First prime blocking it'),first],
      [t('Techo de cuartetos','Quartet ceiling'),max],
      [t('Último primo que lo baja','Last prime lowering it'),last]]) {
      $('span',status,name); $('strong',status,v);
    }
    const state = t('Cuartetos','Quartets')+' L='+L+' · '+status.innerText.replace(/\s+/g,' ');
    onActivity?.(state);
    return state;
  }
  input.addEventListener('input',show);
  $('p',host,t('El techo dice cuántos grupos pasan los filtros. Falta comprobar si todos sus números pueden ser primos a la vez.', 'The ceiling counts groups that pass the filters. Whether all their numbers can be prime at once is a separate question.'));
  return show();
}

export function renderVisual(host,{lang,id,message,previousActivity,onViewPage,onActivity}) {
  host.classList.add('wn-math');
  const t=language(lang);
  let target=null;
  let summary='';
  if(id==='proponer'){research(host,t);return '';}
  if(id==='ver_recta'||id==='ver_plano'){
    const n=readNumber(message,previousActivity);
    if(n===null){$('p',host,t('El gráfico admite números del 0 al 99.','This plot shows numbers from 0 to 99.'));return '';}
    const grid=id==='ver_plano';
    target=moveHome(n,grid);
    dotPlot(host,n,grid,t);
    summary='n='+n+' · '+(grid? t(Math.floor(n/10)+' decenas y '+n%10+' unidades',Math.floor(n/10)+' tens and '+n%10+' ones'):t('recta numérica','number line'))+' · '+
      (isPrime(n)?t('primo','prime'):n<2?t('ni primo ni compuesto','neither prime nor composite'):t('compuesto','composite'));
    $('strong',host,summary);
  }else if(axes.includes(id)){
    const controls=document.querySelector('.axis-toggles');
    if(!controls)return '';
    const s=clean(message);
    for(const a of 'abcd'){
      if(id!=='ejes_cero' && id!=='eje_'+a)continue;
      const btn=document.getElementById('toggleAxis'+a.toUpperCase());
      const was=btn.getAttribute('aria-pressed')==='true';
      const off=/apaga|desactiva|turn off|switch off|\boff\b/.test(s);
      const on=/activa|encend|turn on|switch on|\bon\b/.test(s);
      if(id==='ejes_cero' || off ? was : (on ? !was : true)) btn.click();
    }
    summary=describeAxes();
    $('strong',host,summary);
    target=controls.closest('.explorer-card');
  }else{
    const examples={
      ver_cubo:['cube',7,8], mostrar_16:['tesseract',16,16], mostrar_25:['twentyfive',25,32],
      mostrar_26:['twentysix',26,32], mostrar_cuartetos:['clusters',16,16]
    };
    if(!Object.hasOwn(examples,id))return '';
    const [key,count,total]=examples[id];
    const ref=sourceFor(lang,key);
    $('strong',host,id==='mostrar_cuartetos'?t('¿Cuántos cuartetos caben?', 'How many quartets fit?'):ref.title);
    if(id==='mostrar_cuartetos'){
      summary=exploreCeilings(host,t,message,onActivity);
      const details=$('details',host);
      $('summary',details,t('Ejemplo real con tres letras','Actual example with three letters'));
      for(const b of [20,140,260,470])face(details,[1,3,7,9].map(r=>'+'+(b+r)));
      $('p',details,t('Sumá cada casilla al mismo prefijo de 400 × 3.215.009.637.779.', 'Add each cell to the same prefix of 400 × 3,215,009,637,779.'));
    }else{
      summary=count+'/'+total+t(' primos',' primes');
      if(total>8) summary+=t(' · Cada cubo muestra ocho vértices.', ' · Each cube shows eight vertices.');
      $('p',host,summary);
      void showCube(host,ref.href,lang,onActivity);
    }
    const link=$('a',host,t('Abrir en el observatorio','Open in the observatory'));
    link.href=new URL(ref.href,import.meta.url);
    target=document.querySelector('[data-result="'+id+'"]');
  }
  if(target) button(host,t('Ver en la página','View on page'),()=>{
    document.querySelectorAll('[data-result].is-highlighted').forEach(item=>item.classList.remove('is-highlighted'));
    if(target.hasAttribute('data-result')) target.classList.add('is-highlighted');
    onViewPage(target);
  });
  return summary;
}
