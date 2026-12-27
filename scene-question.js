// Controles para explorar la selección real sin perder el hilo.
export function addSceneCard(row, result, {lang, show, action, setQuiz, onActivity, read}) {
  const t=(es,en)=>lang==='en'?en:es;
  const group=document.createElement('div');
  group.className='wn-scene-actions';
  const button=(parent,title,fn)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=title;
    b.addEventListener('click',fn);
    parent.append(b);
    return b;
  };
  const q=result.quiz;
  if(q){
    const box=document.createElement('div');
    box.className='wn-scene-quiz';
    const feedback=document.createElement('p');
    feedback.setAttribute('role','status');
    let solved=false;
    const options=q.choices.map((text,i)=>button(box,'ABC'[i]+' · '+text,()=>choose(i)));
    const note=text=>{
      feedback.textContent=text;
      onActivity(q.question+' '+text);
      read(text);
    };
    function choose(i){
      if(solved) return;
      solved=i===q.correct;
      options[i].disabled=true;
      options[i].dataset.correct=String(solved);
      if(solved) options.forEach(b=>b.disabled=true);
      note(solved?t('¡Acertaste! ','Correct! ')+q.why:q.hint);
    }
    box.append(feedback);
    row.append(box);
    button(group,t('Pista','Hint'),()=>note(solved?q.why:q.hint));
    setQuiz({row,tryAnswer(message){
      if(solved)return false;
      const plain=s=>s.toLowerCase().replace(/[.,!?¡¿]/g,'').trim();
      const s=plain(message);
      if(/^(?:hint|pista|a hint|una pista|dame una pista|give me a hint)$/.test(s)) {note(q.hint);return true;}
      const i=/^[abc]$/.test(s)?'abc'.indexOf(s):q.choices.findIndex(v=>plain(v)===s);
      if(i<0)return false;
      choose(i);
      return true;
    }});
    onActivity(q.question+' '+q.choices.join(', '));
  }
  if(result.target)button(group,t('Ver en el observatorio','See in observatory'),()=>show(result));
  if(!q)button(group,t('Haceme una pregunta','Quiz me'),()=>action('scene_quiz'));
  button(group,t('Otra constelación','Next constellation'),()=>action('scene_next'));
  row.append(group);
}
