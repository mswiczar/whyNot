import { keyQuestions } from './scene-key.js';
// Descriptions for the laboratory dialogs. Only the published examples and
// the rendered result of a floor selection contribute to the chat context.
function researchHelp(dialog, app, en, format) {
  const tab = dialog.querySelector('[role="tab"][aria-selected="true"]')?.id;
  const research = app.discoveries.research;
  switch (tab) {
    case 'tab-16p':
      return en
        ? 'Each row gives four primes ending in 1, 3, 7 and 9. Compare the first numbers in each row. The gaps are 120, 120 and then 210.'
        : 'Cada fila reúne cuatro primos terminados en 1, 3, 7 y 9. Compará los primeros números de cada fila. Los saltos son 120, 120 y después 210.';
    case 'tab-12p': {
      const index = dialog.querySelector('[data-case12-idx].is-selected')?.dataset.case12Idx ?? 0;
      const example = research.twelvePrimes.cases[index];
      const prefix = format(example.prefix400);
      const bases = example.bases.map(base => base.val).join(', ');
      return en
        ? `In case ${example.caseNum}, add each row’s base (${bases}) to ${prefix}. Then add 1, 3, 7 or 9. All 12 numbers are prime, so each row is a complete quartet.`
        : `En el caso ${example.caseNum}, sumá a ${prefix} la base de cada fila (${bases}). Después sumá 1, 3, 7 o 9. Los 12 números son primos y cada fila forma un cuarteto completo.`;
    }
    case 'tab-alef':
      return en
        ? '929 and 1,729 have the same five possible groups of three final letters. Yet 929 is prime and 1,729 equals 7 × 13 × 19.'
        : '929 y 1.729 admiten los mismos cinco grupos de tres letras finales. Sin embargo, 929 es primo y 1.729 es igual a 7 × 13 × 19.';
    case 'tab-4d':
      return en
        ? 'Four switches give 16 combinations. Each is a prime made from the same 10 Hebrew letters. Compare the two numbers in a row to see what switch D changes.'
        : 'Cuatro interruptores dan 16 combinaciones. Cada una forma un primo con las mismas 10 letras hebreas. Compará los dos números de una fila para ver qué cambia con el eje D.';
    case 'tab-8032': {
      const center = format(research.quartet8032.center);
      return en
        ? `In quartet 8,032, two primes sit 2 units from ${center} and two sit 4 units away. The two pairs have the same sum.`
        : `En el cuarteto 8.032, dos primos están a 2 unidades de ${center} y otros dos a 4. Ambos pares dan la misma suma.`;
    }
    default:
      return en
        ? 'Five switches give 32 vertices. In the first row, 26 of the 32 numbers are prime. The next row fits 25 primes into just four blocks of digits.'
        : 'Cinco interruptores dan 32 vértices. En la primera fila, 26 de los 32 números son primos. La segunda fila logra 25 primos con solo cuatro bloques de cifras.';
  }
}

function floorHelp(dialog, en, format) {
  // The input can hold an unsubmitted edit. Use the last computed summary,
  // preserving the precision of large floor numbers.
  const [heading, total, , count] = dialog.querySelectorAll('#v22FloorSummary strong');
  const digits = heading?.textContent.match(/[\d.,]+/)?.[0].replace(/[.,]/g, '');
  if (!digits || !count) return en
    ? 'The 22 columns show which Hebrew letters appear in the primes on this floor.'
    : 'Las 22 columnas muestran qué letras hebreas aparecen en los primos de este piso.';
  const floor = format(BigInt(digits));
  const numbers = Number(total.textContent);
  const primes = Number.parseInt(count.textContent, 10);
  const description = en
    ? `Floor ${floor} groups numbers whose shortest spelling uses ${floor} Hebrew ${digits === '1' ? 'letter' : 'letters'}. The ${numbers} numbers include ${primes} ${primes === 1 ? 'prime' : 'primes'}. Each of the 22 columns counts primes that use that letter.`
    : `En el piso ${floor}, cada número necesita al menos ${floor} ${digits === '1' ? 'letra hebrea' : 'letras hebreas'}. Entre los ${numbers} enteros hay ${primes} ${primes === 1 ? 'primo' : 'primos'}. Cada una de las 22 columnas cuenta los primos que usan esa letra.`;
  const shape = dialog.querySelector('[data-v22-shape].is-selected')?.dataset.v22Shape;
  if (!shape || shape === 'all') return description;
  const names = en
    ? ['Seeds', 'Form I', 'Form II', 'Form III', 'Form IV', 'Unique spelling']
    : ['Semillas', 'Forma I', 'Forma II', 'Forma III', 'Forma IV', 'Combinación única'];
  const name = names[shape === 'unique' ? 5 : shape];
  const shown = dialog.querySelectorAll('[data-v22-jump]').length;
  return description + (en
    ? ` The “${name}” filter shows ${shown} of the ${primes} primes.`
    : ` El filtro «${name}» muestra ${shown} de los ${primes} primos.`);
}

export function descriptionFor(dialog, app, en) {
  const { format } = new Intl.NumberFormat(en ? 'en-US' : 'es-AR');
  if (dialog.id === 'researchModal') return researchHelp(dialog, app, en, format);
  if (dialog.id === 'vertical22Modal') return floorHelp(dialog, en, format);
  const tower = app.discoveries.tower;
  const total = format(tower.reduce((sum, row) => sum + row.count, 0));
  const largest = format(tower.find(row => row.digits === 9).max_cluster);
  return en
    ? `The table groups ${total} primes by digit count. In the 9-digit row alone, ${largest} primes use the same digits in different orders.`
    : `La tabla agrupa ${total} primos por cantidad de cifras. Solo en la fila de 9 cifras, ${largest} primos tienen las mismas cifras en distinto orden.`;
}

export function installLabHelp(app) {
  const dialogs = document.querySelectorAll('#researchModal, #vertical22Modal, #towerModal');
  if (!dialogs.length || document.querySelector('.lab-help')) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('./lab-help.css', import.meta.url).href;
  document.head.append(css);

  const update = () => {
    const dialog = Array.from(dialogs).find(item => item.open);
    if (!dialog) {
      delete document.body.dataset.labContext;
      return;
    }
    const en = /^en\b/i.test(document.documentElement.lang);
    const text = descriptionFor(dialog, app, en);
    const panel = dialog.querySelector('.lab-help');
    const summary = panel.querySelector('p');
    if (summary.textContent !== text) summary.textContent = text;
    const button = panel.querySelector('[data-assistant="lab"]');
    const label = en ? 'Ask about this' : 'Preguntar sobre esto';
    if (button.textContent !== label) button.textContent = label;
    for(const b of panel.querySelectorAll('[data-help-key]')){
      const question=keyQuestions[b.dataset.helpKey][Number(en)];
      if(b.dataset.question!==question)b.textContent=b.dataset.question=question;
    }
    document.body.dataset.labContext = text.slice(0, 450);
  };

  const observer = new MutationObserver(update);
  for (const dialog of dialogs) {
    const note = document.createElement('div');
    note.className = 'lab-help';
    const text = document.createElement('p');
    text.setAttribute('aria-live', 'polite');
    const ask = document.createElement('button');
    ask.type = 'button';
    ask.dataset.assistant = 'lab';
    ask.setAttribute('aria-haspopup', 'dialog');
    // Keep the parent modal open. The shared delegated listener opens the
    // assistant above it and restores focus to this button on close.
    ask.addEventListener('click', update);
    const links=document.createElement('div');
    links.className='lab-questions';
    links.append(ask);
    const topics=dialog.id==='vertical22Modal'?['columns','floor','shapes']:dialog.id==='towerModal'?['samples']:[];
    for(const topic of topics){
      const b=document.createElement('button');
      b.type='button';
      b.dataset.assistant='help';
      b.dataset.helpKey=topic;
      links.append(b);
    }
    note.append(text, links);
    (dialog.querySelector('.research-tablist') ?? dialog.querySelector('.modal-header')).after(note);
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    const tabs = dialog.querySelector('.research-tablist');
    if (tabs) observer.observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    const result = dialog.querySelector('#researchPanel12Body, #v22FloorSummary');
    if (result) observer.observe(result, { childList: true });
  }
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  update();
}
