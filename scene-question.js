import { guides } from './constellation-guide.mjs';

const quizIds = new Set(Object.keys(guides));
const progressKey = 'whynot:constellation-quiz';
const solvedIds = new Set();
const letters = 'ABC';

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(progressKey));
    if (!Array.isArray(stored)) return;
    for (const id of stored) {
      if (quizIds.has(id)) solvedIds.add(id);
    }
  } catch {
    // Keep tracking progress for this visit if storage is unavailable.
  }
}

function saveAnswer(id) {
  readProgress();
  if (!quizIds.has(id) || solvedIds.has(id)) return false;
  solvedIds.add(id);
  try {
    localStorage.setItem(progressKey, JSON.stringify([...solvedIds]));
  } catch {
    // The in-memory Set stays usable.
  }
  return true;
}

function updateProgress(meter) {
  const label = meter.lang === 'en' ? 'constellations solved' : 'constelaciones resueltas';
  meter.querySelector('span').textContent = `${solvedIds.size}/${quizIds.size} ${label}`;
  meter.querySelector('progress').value = solvedIds.size;
}

function plain(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[.,!?¡¿]/g, '').replace(/\s+/g, ' ').trim();
}

function plainChoice(text) {
  return plain(text).replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-')
    .replace(/\s*([+*\/-])\s*/g, '$1');
}

// Controles para explorar la selección real sin perder el hilo.
export function addSceneCard(row, result, { lang, show, action, setQuiz, onActivity, read }) {
  const t = (es, en) => lang === 'en' ? en : es;
  const group = document.createElement('div');
  group.className = 'wn-scene-actions';
  const button = (parent, title, onClick) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = title;
    element.addEventListener('click', onClick);
    parent.append(element);
    return element;
  };
  const quiz = result.quiz;
  if (quiz) {
    readProgress();
    const box = document.createElement('div');
    box.className = 'wn-scene-quiz';
    if(quiz.choices.every(choice=>String(choice).length<=14))box.classList.add('wn-quick-choices');
    const meter = document.createElement('div');
    meter.className = 'wn-scene-progress';
    meter.lang = lang;
    const bar = document.createElement('progress');
    bar.max = quizIds.size;
    bar.setAttribute('aria-label', t('Constelaciones resueltas', 'Constellations solved'));
    meter.append(document.createElement('span'), bar);
    updateProgress(meter);
    const help = document.createElement('span');
    help.className = 'wn-scene-answer-help';
    help.textContent = t('Elegí una opción o escribí A, B o C.', 'Choose an option or type A, B, or C.');
    box.append(meter, help);

    let solved = false;
    const options = quiz.choices.map((text, index) =>
      button(box, `${letters[index]} · ${text}`, () => choose(index)));
    const answers = quiz.choices.map(plainChoice);
    const feedback = document.createElement('p');
    feedback.className = 'wn-scene-feedback';
    feedback.setAttribute('role', 'status');
    box.append(feedback);
    row.append(box);

    function note(text, kind) {
      feedback.dataset.kind = kind;
      feedback.textContent = text;
      onActivity(quiz.question + ' ' + text);
      read(text);
    }

    const giveHint = () => note(t('Pista: ', 'Hint: ') + quiz.hint, 'hint');
    const hint = button(group, t('Pista', 'Hint'), giveHint);
    if (result.target) button(group, t('Ver en el observatorio', 'See in observatory'), () => show(result));
    const next = button(group, t('Pasar a otro reto', 'Skip to another challenge'), () => {
      readProgress();
      action('scene_next_quiz', { id: result.id, solvedIds: [...solvedIds] });
    });

    function choose(index) {
      if (solved || options[index].disabled) return;
      const moveFocus = document.activeElement === options[index];
      solved = index === quiz.correct;
      options[index].disabled = true;
      options[index].dataset.correct = String(solved);
      if (!solved) {
        if (moveFocus) options.find(option => !option.disabled)?.focus({ preventScroll: true });
        note(t('Esa opción no encaja. ', 'That option doesn’t fit. ') + quiz.hint, 'hint');
        return;
      }

      options.forEach(option => { option.disabled = true; });
      const completed = saveAnswer(result.id) && solvedIds.size === quizIds.size;
      for (const progress of document.querySelectorAll('.wn-scene-progress')) updateProgress(progress);
      hint.hidden = true;
      next.className = 'wn-scene-next-challenge';
      next.textContent = solvedIds.size === quizIds.size
        ? t('Volver a jugar', 'Play again')
        : t('Siguiente reto', 'Next challenge');
      if (moveFocus) next.focus({ preventScroll: true });
      const finish = completed
        ? t(` Completaste las ${quizIds.size} constelaciones.`, ` You solved all ${quizIds.size} constellations.`)
        : '';
      note(t('¡Acertaste! ', 'Correct! ') + quiz.why + finish, 'success');
      feedback.scrollIntoView({block:'nearest'});
      next.scrollIntoView({block:'nearest'});
    }

    setQuiz({ row, tryAnswer(message) {
      const answer = plain(message);
      if (/^(?:hint|pista|a hint|una pista|dame una pista|give me a hint)$/.test(answer)) {
        if (!solved) giveHint();
        return true;
      }
      const option = answer.match(/^(?:(?:opcion|respuesta|option|answer) )?([abc])$/);
      const index = option ? letters.toLowerCase().indexOf(option[1]) : answers.indexOf(plainChoice(message));
      if (index === -1) return false;
      choose(index);
      return true;
    } });
    onActivity(quiz.question + ' ' + quiz.choices.join(', '));
  } else {
    if (result.target) button(group, t('Ver en el observatorio', 'See in observatory'), () => show(result));
    button(group, t('Haceme una pregunta', 'Quiz me'), () => action('scene_quiz'));
    button(group, t('Otra constelación', 'Next constellation'), () => action('scene_next'));
  }
  row.append(group);
}
