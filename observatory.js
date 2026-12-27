import { guides, asksForCommonProperty } from './constellation-guide.mjs';
import { installObservatoryPanel } from './observatory-panel.js';
import { installLabHelp } from './lab-help.js';
import { installResearchLanguage } from './demo-research-en.js';
import { englishFactors } from './demo-catalog-en.js';

export let scene;
const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!.,;:]/g,' ').replace(/\s+/g,' ').trim();
const tr = lang => (es,en) => lang === 'en' ? en : es;
const views = ['line','cube','nine','columns'];
const exampleIds = {
  mostrar_16:'hypercube_4d_823251199', mostrar_25:'penteract_5d_12d_25_32',
  mostrar_26:'penteract_5d_26_32', mostrar_cuartetos:'sixteen_primes_3letters',
  ver_cubo:'broken_cube_47'
};

function requestedAction(message) {
  if(asksForCommonProperty(message))return 'scene_explain';
  const s = clean(message);
  if(/^(?:no |do not |do not$)/.test(s))return null;
  if(/que tiene de (raro|distinto|especial)|llama la atencion|what.*(unusual|different|special|stand out)|what stands out|que tienen en comun/.test(s))return 'scene_distinct';
  if(/^(?:why |por que )/.test(s))return null;
  if(/(?:este (?:punto|numero|vertice|cuadradito)|this (?:point|number|vertex|dot)|marcado|selected point)/.test(s))return 'scene_selected';
  if(/(?:ver|mostrar|show|volver|return|back).*(?:figura original|a la figura|original shape|the figure)/.test(s))return 'scene_figure';
  if(/(?:por cifras|by digits|por sus cifras|digit view|como cifras)/.test(s))return 'scene_cube';
  if (/^(no |don't |do not |why |por que )/.test(s)) return null;
  if (/preguntame|(?:haceme|hazme|dame|ask me|give me).*(?:pregunta|reto|question|challenge)|desafiame|quiz me|challenge me|^ask me$/.test(s)) return 'scene_quiz';
  if (/^(?:que significa|que estoy viendo|que veo|que representa|explicame|explica|que es|como leo|what does|what am i|what is|what do i|explain|help me understand).*(?:constelacion|constellation|figura|dibujo|drawing|shape|looking at|vista|this|todo|esto|viendo|pantalla|screen|aqui|aca)/.test(s)) return 'scene_explain';
  if (/^(?:otra constelacion|siguiente constelacion|next constellation|another constellation|cambia de constelacion)$/.test(s)) return 'scene_next';
  if (/(?:anterior constelacion|constelacion anterior|previous constellation)/.test(s)) return 'scene_prev';
  if (s==='mostrame otro'||/(?:siguiente punto|otro punto|next point|another point|next vertex|otro vertice|siguiente vertice|otro numero|next number)/.test(s)) return 'scene_point';
  if (/compuesto|composite|hueco|missing|faltan|falla/.test(s) && /donde|where|mostra|show|marca|senala|highlight|ver |find/.test(s)) return 'scene_gap';
  if (/^pausa|^pause|^detene|^stop|^congela/.test(s)) return 'scene_pause';
  if (/^reanuda|^resume|^continua el tiempo|^play time/.test(s)) return 'scene_play';
  if (/^(?:mostra|cambia|llevame|lleva|ver |ir a|vamos|abr[ií]|volv|desaplana|aplana|show|take me|switch|go |return|open|unfold|flatten|put|move)/.test(s)) {
    if (/desaplana|unfold|cubo de cifras|digit cube/.test(s)) return 'scene_cube';
    if (/hojas|sheets/.test(s)) return 'scene_nine';
    if (/column|piso|floor/.test(s)) return 'scene_columns';
    if (/recta|number line|flatten/.test(s) && !/\d/.test(s)) return 'scene_line';
    if (/25\s*(?:\/|de|of)\s*32/.test(s)) return 'mostrar_25';
    if (/26\s*(?:\/|de|of)\s*32/.test(s)) return 'mostrar_26';
    if (/16\s*(?:\/|de|of)\s*16/.test(s)) return 'mostrar_16';
    if (/otra constelacion|siguiente constelacion|next constellation|another constellation/.test(s))return 'scene_next';
  }
  return null;
}

export function installObservatory(app) {
  const body=document.body;
  body.dataset.article='observatory';
  const catalog=app.discoveries.featured;
  const canvas=document.getElementById('cosmosCanvas');
  const hasRig=()=>app.planetarium.rigNodes.length>0;
  const current=()=>hasRig()?catalog.find(f=>f.id===app.visibleFeatureId):null;
  const view=()=>app.planetarium.unflattenTarget<0.25?'line':views[1+app.planetarium.topologyTarget];
  let pendingFrame=0;
  function reframe(){
    cancelAnimationFrame(pendingFrame);
    pendingFrame=requestAnimationFrame(()=>{
      if(!hasRig())return;
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const left=rect('.hud-left'), right=rect('.hud-right');
      const bottom=[rect('#timelineBar'),rect('#guidedCard'),box.getBoundingClientRect()]
        .filter(r=>r.height).map(r=>r.top);
      const narrow=window.innerWidth<=820;
      app.planetarium.frameRig({
        left:narrow?0:left.right, right:narrow||!right.width?window.innerWidth:right.left,
        top:rect('.hud-topbar').bottom, bottom:Math.min(window.innerHeight,...bottom)
      });
    });
  }
  const label=language=>({
    line:tr(language)('Recta numérica','Number line'),
    cube:tr(language)('Cubo de cifras','Digit cube'),
    nine:tr(language)('Nueve hojas','Nine sheets'),
    columns:tr(language)('22 columnas','22 columns')
  })[view()];
  function timeline() {
    const node=hasRig()?app.activeSequence[app.seqCursor]:null;
    body.dataset.assistantState=[
      'vista='+(current()?app.planetarium.rigView:view()), 'digits='+app.activeDigits, 'time='+(app.timePlaying?'on':'off'),
      node?'n='+node.number+' · '+(node.isPrime?'prime':'composite')+' · '+node.gematria:'',
      node?.factors||''
    ].filter(Boolean).join(' · ').slice(0,250);
  }
  function sync(){
    body.dataset.featureId=current()?.id||'';
    timeline();
    window.dispatchEvent(new Event('whynot:scene'));
    caption();
    reframe();
  }
  function leaveTour(){
    if(app.guidedActive)document.getElementById('btnExitGuide').click();
  }
  function setTime(play){
    if(app.timePlaying!==play)document.getElementById('btnPlayTime').click();
    timeline();
  }
  function select(id){
    const item=catalog.find(f=>f.id===id);
    if(!item)return;
    leaveTour();
    if(item.layout!=='vertical_22_floor')app.setTopologyUI(0);
    app.selectFeaturedConstellation(item);
    sync();
  }
  function information(language){
    const item=current();
    const guide=guides[item?.id]?.[language];
    if(guide)return guide;
    const t=tr(language);
    const meaning={
      line:t('Cada punto es un primo. La distancia horizontal indica cuánto cambia su valor.','Each dot is prime. Horizontal distance shows the difference in value.'),
      cube:t('Separar cifras o bloques da coordenadas a los mismos números. Arrastrá la escena para ver la profundidad.','Digits or groups of digits give the same numbers coordinates. Drag the scene to see depth.'),
      nine:t('Cada hoja agrupa los números que dan la misma cifra al sumar sus dígitos repetidamente. En 97, el 9 y el 7 dan 16 y luego 7.','Each sheet groups numbers whose repeated digit sum gives the same digit. In 97 the digits add to 16, then 7.'),
      columns:t('Cada columna corresponde a una letra hebrea. La altura cuenta cuántas letras hacen falta, como mínimo, para sumar el número.','Each column corresponds to a Hebrew letter. Height is the minimum number of letters needed to add up to that number.')
    }[view()];
    return {title:label(language),meaning,look:t('Elegí una constelación o pedime que te muestre el cubo de siete primos.','Choose a constellation or ask to see the cube with seven primes.')};
  }
  function showRepresentation(mode,language,translateOnly=false){
    if(!current()||!['digits','line','nine','figure'].includes(mode))return '';
    if(!translateOnly)app.planetarium.showRigView(mode);
    const t=tr(language);
    const text={
      figure:t('Las conexiones muestran la regla de esta constelación.', 'Connections show this constellation’s rule.'),
      digits:t('Los tres ejes muestran las últimas tres cifras. Si coinciden, los puntos se superponen.', 'The axes show the last three digits. Matching endings overlap.'),
      nine:t('El ángulo agrupa por suma repetida de cifras. El radio sigue el orden de menor a mayor.', 'Angle groups numbers by repeated digit sum. Radius increases with rank.'),
      line:t('La distancia indica la diferencia de valor. Los números cercanos pueden verse como un solo punto.', 'Distance shows the difference in value. Close numbers can appear as one dot.')
    }[mode];
    timeline();
    window.dispatchEvent(new CustomEvent('whynot:representation-changed',{detail:{view:mode,text}}));
    if(!translateOnly || (!box.hidden && box.dataset.picked!=='true'))caption(mode==='figure'?'':text);
    reframe();
    return text;
  }
  function pointInfo(language){
    const t=tr(language);
    const n=hasRig() && app.activeSequence[app.seqCursor];
    if(!n)return information(language).meaning;
    const num=BigInt(n.number).toLocaleString(language==='en'?'en-US':'es-AR');
    const kind=n.isPrime?t('primo','prime'):t('compuesto','composite');
    const factor=n.factors?' · '+(language==='en'?englishFactors(n.factors):n.factors):'';
    const digits=String(n.number).padStart(3,'0').slice(-3);
    const root=1+Number((BigInt(n.number)-1n)%9n);
    return num+' · '+kind+factor+'. '+n.gematria+' · '+t('Últimas cifras','Last digits')+' '+[...digits].join(' · ')+
      t('. Hoja ','. Sheet ')+root+'.';
  }
  function pointRelation(language){
    const t=tr(language);
    const f=current(), node=app.activeSequence[app.seqCursor];
    if(!node)return information(language).look;
    const n=BigInt(node.number);
    const fmt=v=>BigInt(v).toLocaleString(language==='en'?'en-US':'es-AR');
    if(f?.layout==='magic_square_3x3'){
      const i=f.primes.findIndex(v=>BigInt(v)===n);
      const start=i-i%3;
      const row=f.primes.slice(start,start+3).map(BigInt);
      return t('Su fila suma ','Its row adds up to ')+row.map(fmt).join(' + ')+' = '+fmt(row.reduce((a,b)=>a+b,0n))+'.';
    }
    if(f?.layout==='mirror_pairs') {
      const mirror=BigInt(f.centerVal||1050)*2n-n;
      return t('Su reflejo es ','Its reflection is ')+fmt(mirror)+'. '+fmt(n)+' + '+fmt(mirror)+' = '+fmt(n+mirror)+'.';
    }
    if(f?.layout==='quartet_grid'){
      const others=f.primes.filter(x=>BigInt(x)/10n===n/10n&&BigInt(x)!==n);
      return t('Los otros tres primos de esta fila son ','The other three primes in this row are ')+others.map(fmt).join(' · ')+'.';
    }
    if(!node.isPrime){
      const count=app.activeSequence.filter(p=>!p.isPrime).length;
      if(count===1)return t('Es el único punto compuesto de la figura. Las demás esquinas sí son primas.',
        'This is the only composite point in this figure. All the other corners are prime.');
      return t('Es uno de los '+count+' compuestos. Buscá las otras esquinas rojas.', 'One of '+count+' composites. Look for the other red corners.');
    }
    if(f?.layout==='hypercube_5d'||f?.layout==='hypercube_4d'){
      const partner=app.activeSequence[app.seqCursor^1];
      if(partner)return t('Al cambiar el primer eje llegás a ','Switching the first axis takes you to ')+fmt(partner.number)+'.';
    }
    const digits=String(n).split('').map(Number);
    return digits.join(' + ')+' = '+digits.reduce((a,b)=>a+b,0)+'. '+(information(language).ask||'');
  }
  const box=document.createElement('aside');
  box.className='wn-observation';
  box.innerHTML='<button type="button" class="wn-observation-dismiss">×</button><strong></strong><p></p><button type="button" class="wn-observation-ask"></button>';
  document.getElementById('hudGrid').append(box);
  const dismiss=box.querySelector('.wn-observation-dismiss');
  const askPoint=box.querySelector('.wn-observation-ask');
  dismiss.onclick=()=>{box.hidden=true;};
  function caption(detail='',picked=false){
    box.dataset.picked=String(picked);
    const language=document.documentElement.lang;
    const t=tr(language);
    const info=information(language);
    box.hidden=(!current()&&!picked)||app.guidedActive;
    box.querySelector('strong').textContent=picked?pointInfo(language):info.title;
    box.querySelector('p').textContent=detail||info.distinctive||info.meaning;
    dismiss.setAttribute('aria-label',t('Cerrar explicación','Dismiss explanation'));
    askPoint.textContent=picked?t('Preguntar por este punto','Ask about this point'):t('¿Qué más puedo ver?','What else can I see?');
    askPoint.onclick=()=>window.dispatchEvent(new CustomEvent('whynot:ask-point',{detail:{picked}}));
  }
  function run(action,language){
    const t=tr(language);
    let text='';
    if(Object.hasOwn(exampleIds,action))select(exampleIds[action]);
    else if(action==='scene_selected'){
      setTime(false);
      const question=information(language).ask;
      text=[...new Set([pointInfo(language),pointRelation(language),question].filter(Boolean))].join(' ');
    }else if(action==='scene_distinct'){
      const info=information(language);
      text=(info.distinctive||info.meaning)+' '+(info.ask||info.look);
    }else if(current() && ['scene_line','scene_cube','scene_nine','scene_figure'].includes(action)){
      text=showRepresentation(action==='scene_cube'?'digits':action.slice(6),language);
    }
    else if(action==='scene_next'||action==='scene_prev'){
      const index=catalog.findIndex(x=>x.id===current()?.id);
      const pos=index<0?(action==='scene_prev'?catalog.length-1:0):(index+(action==='scene_next'?1:-1)+catalog.length)%catalog.length;
      select(catalog[pos].id);
    }else if(views.some(v=>action==='scene_'+v)){
      leaveTour();
      document.getElementById('btnResetView').click();
      const idx=views.indexOf(action.slice(6));
      app.setTopologyUI(Math.max(0,idx-1));
      app.setUnflattenUI(idx===0?0:1);
      app.planetarium.resetCameraOverview();
      sync();
    }else if(action==='scene_quiz'){
      if(!current())select('broken_cube_47');
      setTime(false);
    }else if(action==='scene_point'||action==='scene_gap'){
      if(!hasRig())select('broken_cube_47');
      const seq=app.activeSequence;
      const delta=Array.from({length:seq.length},(_,i)=>i+1).find(d=>
        action==='scene_point'||!seq[(app.seqCursor+d)%seq.length].isPrime);
      if(!delta) return {text:t('Esta figura no contiene ningún compuesto.','This figure has no composite numbers.')};
      setTime(false);
      app.stepPermutation(delta,false);
      text=pointInfo(language);
      caption(pointRelation(language),true);
    }else if(action==='scene_pause'||action==='scene_play'){
      setTime(action==='scene_play');
      text=app.timePlaying?t('Movimiento reanudado.','Motion resumed.'):t('Movimiento en pausa.','Motion paused.');
    }else if(action!=='scene_explain')return null;
    const guide=information(language);
    return { title:guide.title, text:text||[guide.meaning,guide.distinctive,guide.look,guide.ask].filter(Boolean).join(' '), target:canvas,
      quiz:action==='scene_quiz'?guide:null, id:current()?.id };
  }
  app.onSceneChange=sync;
  app.onTimelineChange=timeline;
  app.onPointPicked=number=>{
    const i=hasRig()?app.activeSequence.findIndex(n=>String(n.number)===String(number)):-1;
    leaveTour();
    setTime(false);
    if(i>=0){
      const feature=current();
      if(feature)app.inspectValue(number,null,feature.insight,false,feature);
      else app.stepPermutation(i-app.seqCursor,false);
    }else{
      app.inspectValue(number,null,null,true);
    }
    timeline();
    window.dispatchEvent(new Event('whynot:focus-figure'));
    caption(pointRelation(document.documentElement.lang),true);
    window.dispatchEvent(new Event('whynot:point'));
    return true;
  };
  window.addEventListener('whynot:representation',e=>showRepresentation(e.detail?.view,document.documentElement.lang,e.detail?.translateOnly));
  document.getElementById('btnPlayTime').addEventListener('click',timeline);
  window.addEventListener('whynot:select',e=>select(e.detail?.id));
  window.addEventListener('whynot:assistant-open',timeline);
  scene={run,information,requestedAction,current};
  sync();
  installObservatoryPanel(app);
  new MutationObserver(()=>{
    if(box.dataset.picked==='true' && !box.hidden)caption(pointRelation(document.documentElement.lang),true);
    reframe();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  installLabHelp(app);
  installResearchLanguage(app);
  const resize=new ResizeObserver(reframe);
  for(const part of [box,...document.querySelectorAll('.hud-topbar,#guidedCard,#timelineBar,.hud-left,.hud-right')])resize.observe(part);
  window.addEventListener('resize',reframe);
  reframe();
}
