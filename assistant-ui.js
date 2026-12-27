import { addSceneCard } from './scene-question.js';
import { directAction, localReply, replyLanguage, sceneActions, sourceFor, suggestions } from './assistant-content.mjs';
import { isAssistantQuestionInScope, assistantScopeReply } from './assistant-scope.mjs';
import { mountGame, renderVisual } from './assistant-games.js';

const MESSAGE_LIMIT = 600;
const HISTORY_LIMIT = 6;
const HISTORY_MESSAGE_LIMIT = 900;
const GAME_IDS = ['recta', 'cuarteto', 'cubo'];
const VISUAL_IDS = [
  'ver_recta', 'ver_plano', 'ver_cubo',
  'eje_a', 'eje_b', 'eje_c', 'eje_d', 'ejes_cero',
  'mostrar_16', 'mostrar_25', 'mostrar_26', 'mostrar_cuartetos',
  'proponer',
];
const COPY = {
  es: {
    launcher: 'Preguntá',
    resume: 'Volver al chat',
    title: 'Asistente whyNot',
    minimize: 'Minimizar el chat',
    close: 'Cerrar y borrar la conversación',
    ask: 'Preguntá',
    play: 'Jugá',
    reset: 'Reiniciar',
    resetFeedback: 'Conversación reiniciada.',
    connection: {
      checking: ['Comprobando la conexión…', 'Si DeepSeek no está disponible, podés seguir con la guía local.'],
      remote: ['DeepSeek directo', 'Las consultas a DeepSeek incluyen tu mensaje, el historial reciente y el contexto del reto o de la página.'],
      jev: ['Jev vía DigitalOcean + DeepSeek', 'Jev vía DigitalOcean recibe tu mensaje y la sección para clasificar la consulta. DeepSeek recibe tu mensaje, el historial reciente y el contexto del reto o la página para responder.'],
      local: ['Guía local', 'Las respuestas de la guía se preparan en este dispositivo.'],
    },
    localName: 'Guía local',
    intro: '¿Qué querés explorar?',
    greeting: 'Preguntame por las matemáticas de whyNot o pedime un reto para jugar acá mismo.',
    suggestions: 'Ideas para empezar',
    games: 'Elegí un reto',
    research: 'Proponer una investigación',
    researchPrompt: 'Quiero proponer una investigación',
    gameTitles: ['De la recta al plano', 'Cuatro primos', 'El vértice oculto'],
    user: 'Vos',
    conversation: 'Conversación',
    input: 'Tu pregunta',
    placeholder: 'Escribí tu pregunta…',
    playPlaceholder: 'Tu respuesta o duda…',
    send: 'Enviar',
    sources: 'Fuentes',
    pending: 'DeepSeek está preparando la respuesta…',
    failed: 'DeepSeek no pudo responder ahora.',
    busy: 'DeepSeek está ocupado. Podés reintentar o usar la guía local.',
    limited: 'Se alcanzó el límite de consultas a DeepSeek.',
    retry: 'Reintentar',
    useLocal: 'Responder con la guía local',
    localFailed: 'La guía local no pudo responder. Podés probar con otra pregunta.',
    listen: 'Escuchar',
    stopVoice: 'Detener lectura',
    readAll: 'Leer respuestas',
    voiceFailed: 'La lectura en voz alta no está disponible en este dispositivo para este idioma.',
    dictation: 'Dictar pregunta',
    stopDictation: 'Detener dictado',
    dictationNote: 'El navegador puede procesar tu voz fuera del dispositivo.',
    dictating: 'Escuchando…',
    dictationDenied: 'El micrófono quedó bloqueado. Podés escribir la pregunta.',
    dictationFailed: 'No se pudo dictar la pregunta. Podés escribirla.',
  },
  en: {
    launcher: 'Ask',
    resume: 'Back to chat',
    title: 'whyNot assistant',
    minimize: 'Minimize chat',
    close: 'Close and clear the conversation',
    ask: 'Ask',
    play: 'Play',
    reset: 'Restart',
    resetFeedback: 'Conversation restarted.',
    connection: {
      checking: ['Checking the connection…', 'If DeepSeek is unavailable, you can keep going with the local guide.'],
      remote: ['Direct to DeepSeek', 'Queries to DeepSeek include your message, recent chat history and context from the challenge or page.'],
      jev: ['Jev via DigitalOcean + DeepSeek', 'Jev via DigitalOcean receives your message and page topic to classify the query. DeepSeek receives your message, recent chat history and context from the challenge or page to reply.'],
      local: ['Local guide', 'The guide prepares replies on this device.'],
    },
    localName: 'Local guide',
    intro: 'What do you want to explore?',
    greeting: 'Ask me about the math behind whyNot or pick a challenge to play right here.',
    suggestions: 'Ideas to get started',
    games: 'Pick a challenge',
    research: 'Suggest a research idea',
    researchPrompt: 'I want to suggest research',
    gameTitles: ['From line to grid', 'Four primes', 'Hidden vertex'],
    user: 'You',
    conversation: 'Conversation',
    input: 'Your question',
    placeholder: 'Write your question…',
    playPlaceholder: 'Answer or ask…',
    send: 'Send',
    sources: 'Sources',
    pending: 'DeepSeek is preparing a reply…',
    failed: 'DeepSeek could not reply right now.',
    busy: 'DeepSeek is busy. You can retry or use the local guide.',
    limited: 'The DeepSeek request limit has been reached.',
    retry: 'Retry',
    useLocal: 'Answer with the local guide',
    localFailed: 'The local guide could not reply. Try another question.',
    listen: 'Listen',
    stopVoice: 'Stop reading',
    readAll: 'Read replies',
    voiceFailed: 'Read aloud is unavailable on this device for this language.',
    dictation: 'Dictate a question',
    stopDictation: 'Stop dictation',
    dictationNote: 'Your browser may process your voice off this device.',
    dictating: 'Listening…',
    dictationDenied: 'The microphone was blocked. You can type your question.',
    dictationFailed: 'Dictation failed. You can type your question.',
  },
};

const ICONS = {
  chat: '<path d="M20.5 11a7.5 7.5 0 0 1-7.5 7.5H4l2.1-3.2A7.5 7.5 0 1 1 20.5 11Z"/><path d="M10 11h6"/>',
  mark: '<path d="M6 6h12v12H6zM12 3v18M3 12h18"/><circle cx="15" cy="9" r="1.6" fill="currentColor" stroke="none"/>',
  minimize: '<path d="M6 15h12"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m7 9 5 5 5-5"/>',
  play: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01m7 7h.01m-3.5-3.5h.01" stroke-width="2.8"/>',
  recta: '<path d="M4 19h16M5 19V4m7 15v-2m5 2v-2M5 7h2M5 12h2"/><circle cx="14" cy="10" r="2"/>',
  cuarteto: '<rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><rect x="14" y="14" width="6" height="6" rx="1.2"/>',
  cubo: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  research: '<path d="M9 3h6m-5 0v6l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 14h8"/>',
  reset: '<path d="M4 10a8 8 0 1 1 .7 6M4 5v5h5"/>',
  send: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  voice: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1"/>',
};

let installed = false;

function icon(name) {
  return `<svg class="wn-assistant-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
}

function create(tag, className, content) {
  const element = document.createElement(tag);
  element.className = `wn-assistant-${className}`;
  if (content !== undefined) element.textContent = content;
  return element;
}

function button(className, content) {
  const element = create('button', className, content);
  element.type = 'button';
  return element;
}

function readLanguage() {
  return document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'es';
}

function limitText(value, limit) {
  const text = value.slice(0, limit);
  // Avoid cutting a Unicode surrogate pair in the history or game context.
  return text.replace(/[\uD800-\uDBFF]$/, '');
}

export function installAssistant({ topic = 'home', scene = null, base = new URL('./', import.meta.url) } = {}) {
  if (installed || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  installed = true;

  const root = new URL(base, document.baseURI);
  const endpoint = new URL('/api/assistant', root);
  const dialog = create('dialog', 'dialog');
  dialog.id = 'whynot-assistant';
  dialog.setAttribute('aria-labelledby', 'whynot-assistant-title');
  dialog.setAttribute('aria-describedby', 'whynot-assistant-mode-label');

  dialog.innerHTML = `
    <header class="wn-assistant-header">
      <div class="wn-assistant-title">
        <span class="wn-assistant-mark">${icon('mark')}</span>
        <h2 id="whynot-assistant-title"></h2>
      </div>
      <div class="wn-assistant-window-actions">
        <button type="button" class="wn-assistant-minimize">${icon('minimize')}</button>
        <button type="button" class="wn-assistant-close">${icon('close')}</button>
      </div>
      <details class="wn-assistant-connection">
        <summary id="whynot-assistant-mode" class="wn-assistant-mode">
          <span id="whynot-assistant-mode-label" role="status"></span>${icon('chevron')}
        </summary>
        <p class="wn-assistant-data-flow"></p>
      </details>
    </header>
    <div class="wn-assistant-toolbar">
      <div class="wn-assistant-switch">
        <button type="button" data-view="ask" class="wn-assistant-view" autofocus>${icon('chat')}<span></span></button>
        <button type="button" data-view="play" class="wn-assistant-view">${icon('play')}<span></span></button>
      </div>
      <div class="wn-assistant-toolbar-actions">
        <button type="button" class="wn-assistant-read-all" aria-pressed="false">${icon('voice')}<span></span></button>
        <button type="button" class="wn-assistant-stop-voice" hidden>${icon('stop')}</button>
        <button type="button" class="wn-assistant-reset">${icon('reset')}<span></span></button>
      </div>
    </div>
    <div class="wn-assistant-scroll">
      <section class="wn-assistant-intro">
        <div class="wn-assistant-welcome">
          <h3></h3>
          <div class="wn-assistant-greeting"></div>
        </div>
        <h4></h4>
        <div class="wn-assistant-suggestions"></div>
        <button type="button" class="wn-assistant-research">${icon('research')}<span></span></button>
      </section>
      <section class="wn-assistant-chooser" hidden>
        <h3></h3>
        <div class="wn-assistant-choices"></div>
      </section>
      <div class="wn-assistant-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <p class="wn-assistant-voice-feedback" role="status"></p>
      <div class="wn-assistant-feedback" data-state="">
        <span class="wn-assistant-typing" aria-hidden="true"><i></i><i></i><i></i></span>
        <p role="status"></p>
        <div class="wn-assistant-recovery" hidden></div>
      </div>
    </div>
    <form class="wn-assistant-form">
      <label for="whynot-assistant-message" class="wn-assistant-sr-only"></label>
      <div class="wn-assistant-compose">
        <textarea id="whynot-assistant-message" rows="1" maxlength="${MESSAGE_LIMIT}" enterkeyhint="send"
          aria-describedby="whynot-assistant-count"></textarea>
        <button type="button" class="wn-assistant-mic" aria-pressed="false" aria-describedby="whynot-assistant-mic-note" hidden>${icon('mic')}${icon('stop')}</button>
        <button type="submit" class="wn-assistant-send"><span></span>${icon('send')}</button>
      </div>
      <div class="wn-assistant-form-note">
        <span id="whynot-assistant-mic-note" class="wn-assistant-mic-note" hidden></span>
        <span id="whynot-assistant-count" class="wn-assistant-count" hidden></span>
      </div>
      <p class="wn-assistant-mic-status" role="status"></p>
    </form>`;

  const title = dialog.querySelector('h2');
  const minimize = dialog.querySelector('.wn-assistant-minimize');
  const close = dialog.querySelector('.wn-assistant-close');
  const connectionDetails = dialog.querySelector('.wn-assistant-connection');
  const mode = dialog.querySelector('.wn-assistant-mode');
  const modeLabel = mode.querySelector('span');
  const dataFlow = dialog.querySelector('.wn-assistant-data-flow');
  const ask = dialog.querySelector('[data-view="ask"]');
  const play = dialog.querySelector('[data-view="play"]');
  const reset = dialog.querySelector('.wn-assistant-reset');
  const readAll = dialog.querySelector('.wn-assistant-read-all');
  const stopVoice = dialog.querySelector('.wn-assistant-stop-voice');
  const scroll = dialog.querySelector('.wn-assistant-scroll');
  const intro = dialog.querySelector('.wn-assistant-intro');
  const greeting = dialog.querySelector('.wn-assistant-greeting');
  const suggested = dialog.querySelector('.wn-assistant-suggestions');
  const research = dialog.querySelector('.wn-assistant-research');
  const chooser = dialog.querySelector('.wn-assistant-chooser');
  const choices = dialog.querySelector('.wn-assistant-choices');
  const game = create('section', 'game');
  game.tabIndex = -1;
  const log = dialog.querySelector('.wn-assistant-log');
  const feedback = dialog.querySelector('.wn-assistant-feedback p');
  const voiceFeedback = dialog.querySelector('.wn-assistant-voice-feedback');
  const recovery = dialog.querySelector('.wn-assistant-recovery');
  const form = dialog.querySelector('form');
  const input = form.querySelector('textarea');
  const send = form.querySelector('.wn-assistant-send');
  const mic = form.querySelector('.wn-assistant-mic');
  const micNote = form.querySelector('.wn-assistant-mic-note');
  const micStatus = form.querySelector('.wn-assistant-mic-status');
  const count = form.querySelector('.wn-assistant-count');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canDictate = typeof Recognition === 'function';
  const resume = button('launcher');
  resume.dataset.assistant = 'resume';
  resume.hidden = true;
  resume.innerHTML = `${icon('chat')}<span></span>`;

  let session;
  let launcher;
  let opener;
  let speech;
  let recognition;
  let voiceNotice;

  function configureTrigger(trigger) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
  }

  const triggers = Array.from(document.querySelectorAll('[data-assistant]'));
  triggers.forEach(configureTrigger);
  if (!triggers.some((trigger) => !['juego', ...GAME_IDS].includes(trigger.dataset.assistant))) {
    launcher = button('launcher');
    launcher.innerHTML = `${icon('chat')}<span></span>`;
    launcher.dataset.assistant = '';
    launcher.querySelector('span').textContent = COPY[readLanguage()].launcher;
    configureTrigger(launcher);
    document.body.append(launcher);
  }
  configureTrigger(resume);
  document.body.append(resume);
  document.body.append(dialog);
  window.speechSynthesis?.getVoices?.();
  new MutationObserver(() => {
    if (launcher) launcher.querySelector('span').textContent = COPY[readLanguage()].launcher;
    if (session && readLanguage() !== session.lang) {
      stopReading();
      stopDictation();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function fitViewport() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    dialog.style.setProperty('--wn-viewport-height', `${viewport.height}px`);
    dialog.style.setProperty('--wn-viewport-top', `${viewport.offsetTop}px`);
    dialog.classList.toggle('wn-assistant-compact', viewport.height < 475);
    if (dialog.open) resizeComposer();
  }

  function resizeComposer() {
    input.style.blockSize = 'auto';
    input.style.blockSize = `${input.scrollHeight}px`;
  }

  function updateComposer() {
    input.disabled = session.mode === 'checking';
    send.disabled = input.disabled || Boolean(session.request) || !input.value.trim();
    count.hidden = input.value.length < MESSAGE_LIMIT - 100;
    count.textContent = count.hidden ? '' : `${input.value.length} / ${MESSAGE_LIMIT}`;
    count.classList.toggle('wn-assistant-at-limit', input.value.length >= MESSAGE_LIMIT);
    mic.disabled = input.disabled;
    research.disabled = input.disabled || Boolean(session.request);
    suggested.querySelectorAll('button').forEach((choice) => {
      choice.disabled = input.disabled || Boolean(session.request);
    });
    if (dialog.open) resizeComposer();
  }

  function showMode() {
    mode.dataset.mode = session.mode;
    const key = session.mode === 'remote' && session.jev ? 'jev' : session.mode;
    const [label, description] = session.copy.connection[key];
    modeLabel.textContent = label;
    dataFlow.textContent = description;
    updateComposer();
  }

  function updateView() {
    const playing = session.view === 'play';
    ask.setAttribute('aria-pressed', String(!playing));
    play.setAttribute('aria-pressed', String(playing));
    intro.hidden = playing || log.childElementCount > 0;
    chooser.hidden = !playing;
    input.placeholder = session.gameId ? session.copy.playPlaceholder : session.copy.placeholder;
  }

  function toBottom() {
    scroll.scrollTop = scroll.scrollHeight;
  }

  function showView(view) {
    session.view = view;
    updateView();
    if (view === 'play' || !log.childElementCount) scroll.scrollTop = 0;
    else toBottom();
  }

  function showFeedback(text = '', state = '') {
    feedback.parentElement.dataset.state = state;
    feedback.textContent = text;
    recovery.hidden = true;
    recovery.replaceChildren();
  }

  function voiceLocale(lang = session.responseLang) {
    return lang === 'en' ? 'en-US' : 'es-AR';
  }

  function finishReading() {
    if (speech) {
      window.clearTimeout(speech.timer);
      setListenLabel(speech.control, false);
    }
    speech = null;
    stopVoice.hidden = true;
    dialog.classList.remove('wn-assistant-speaking');
  }

  function stopReading() {
    const active = speech;
    finishReading();
    if (active) active.synthesis.cancel();
  }

  function setListenLabel(control, speaking) {
    if (!control) return;
    const label = speaking ? session.copy.stopVoice : session.copy.listen;
    control.dataset.speaking = String(speaking);
    control.title = label;
    control.querySelector('span').textContent = label;
  }

  function startReading(text, control, lang = control?.closest('[lang]')?.lang || session.responseLang) {
    if (!dialog.open || session.minimized || recognition) return;
    if (control && speech?.control === control) {
      stopReading();
      return;
    }
    stopReading();
    if (voiceNotice) voiceNotice.textContent = '';
    const notice = control?.closest('.wn-assistant-message').querySelector('.wn-assistant-voice-feedback') || voiceFeedback;
    voiceNotice = notice;
    try {
      const synthesis = window.speechSynthesis;
      const voices = synthesis.getVoices().filter((voice) => voice.localService);
      const locale = voiceLocale(lang);
      const voice = voices.find((item) => item.lang.toLowerCase() === locale.toLowerCase())
        || voices.find((item) => item.lang.toLowerCase().startsWith(lang));
      if (!voice) throw new Error('voice_unavailable');
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.voice = voice;
      const timer = window.setTimeout(() => {
        if (speech?.utterance !== utterance) return;
        stopReading();
        notice.textContent = session.copy.voiceFailed;
      }, 7000);
      speech = { utterance, control, synthesis, timer };
      setListenLabel(control, true);
      stopVoice.hidden = false;
      dialog.classList.add('wn-assistant-speaking');
      utterance.onstart = () => window.clearTimeout(timer);
      utterance.onend = () => {
        if (speech?.utterance === utterance) finishReading();
      };
      utterance.onerror = () => {
        if (speech?.utterance !== utterance) return;
        finishReading();
        notice.textContent = session.copy.voiceFailed;
      };
      window.dispatchEvent(new Event('whynot:assistant-speak'));
      synthesis.cancel();
      synthesis.speak(utterance);
    } catch {
      finishReading();
      notice.textContent = session.copy.voiceFailed;
    }
  }

  function setMicLabel(listening) {
    const label = listening ? session.copy.stopDictation : session.copy.dictation;
    mic.setAttribute('aria-label', label);
    mic.setAttribute('aria-pressed', String(listening));
    mic.title = label;
  }

  function stopDictation() {
    const active = recognition;
    recognition = null;
    try {
      active?.abort();
    } catch {
      // A browser can end recognition before processing the cancellation.
    }
    if (session) setMicLabel(false);
    micStatus.textContent = '';
  }

  function dictate() {
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        stopDictation();
      }
      return;
    }
    const active = session;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const oldValue = input.value;
    stopReading();
    try {
      const listener = new Recognition();
      recognition = listener;
      listener.lang = voiceLocale();
      listener.continuous = false;
      listener.interimResults = false;
      listener.onresult = (event) => {
        if (recognition !== listener || session !== active) return;
        const spoken = Array.from(event.results).slice(event.resultIndex)
          .filter((result) => result.isFinal).map((result) => result[0].transcript.trim()).join(' ');
        if (!spoken) return;
        const left = oldValue.slice(0, start);
        const right = oldValue.slice(end);
        const before = left && !/\s$/.test(left) ? `${left} ` : left;
        const after = right && !/^\s/.test(right) ? ` ${right}` : right;
        const currentValue = input.value;
        input.value = limitText(currentValue === oldValue
          ? `${before}${spoken}${after}`
          : `${currentValue} ${spoken}`.trim(), MESSAGE_LIMIT);
        const cursor = currentValue === oldValue ? before.length + spoken.length : input.value.length;
        input.setSelectionRange(cursor, cursor);
        updateComposer();
      };
      listener.onerror = (event) => {
        if (recognition !== listener || session !== active) return;
        micStatus.textContent = ['not-allowed', 'service-not-allowed'].includes(event.error)
          ? active.copy.dictationDenied : active.copy.dictationFailed;
      };
      listener.onend = () => {
        if (recognition !== listener || session !== active) return;
        recognition = null;
        setMicLabel(false);
        if (micStatus.textContent === active.copy.dictating) micStatus.textContent = '';
      };
      setMicLabel(true);
      micStatus.textContent = active.copy.dictating;
      listener.start();
    } catch {
      stopDictation();
      micStatus.textContent = active.copy.dictationFailed;
    }
  }

  function addMessage(role, content, name, parent = log) {
    const row = create('div', 'message');
    row.lang = session.responseLang;
    row.dataset.role = role;
    const heading = create('div', 'message-heading');
    const label = create('span', 'speaker', name);
    const body = create('p', 'message-text', content);
    body.dir = 'auto';
    heading.append(label);
    row.append(heading, body);
    if (role === 'assistant') {
      const listen = button('listen');
      listen.innerHTML = `${icon('voice')}${icon('stop')}<span class="wn-assistant-sr-only"></span>`;
      setListenLabel(listen, false);
      listen.addEventListener('click', () => startReading(content, listen));
      const notice = create('p', 'voice-feedback');
      notice.setAttribute('role', 'status');
      heading.append(listen);
      row.append(notice);
    }
    parent.append(row);
    updateView();
    return row;
  }

  function startGame(id, { message = '', focus = true, lang = session.lang } = {}) {
    if (!GAME_IDS.includes(id)) return;
    if (session.gameId !== id || message || game.lang !== lang) {
      const active = session;
      const host = create('div', 'game-content');
      let initializing = true;
      active.sceneQuiz = null;
      active.gameId = id;
      game.lang = lang;
      active.activity = '';
      game.setAttribute('aria-label', COPY[lang].gameTitles[GAME_IDS.indexOf(id)]);
      game.replaceChildren(host);
      for (const choice of choices.children) {
        choice.setAttribute('aria-pressed', String(choice.dataset.game === id));
      }
      log.append(game);
      active.gameControls = mountGame(host, {
        lang,
        id,
        message,
        onActivity(activity) {
          if (session === active && host.parentNode === game && typeof activity === 'string') {
            active.activity = limitText(activity, MESSAGE_LIMIT);
          }
        },
        onAsk(message) {
          if (session === active && host.parentNode === game && typeof message === 'string') {
            if (!sendMessage(message, { gameQuestion: true })) {
              input.value = limitText(message, MESSAGE_LIMIT);
              updateComposer();
              input.focus();
            }
          }
        },
        onSpeak(text) {
          if (session === active && !active.minimized && host.parentNode === game && typeof text === 'string') {
            startReading(text, null, lang);
          }
        },
        autoRead() {
          return session === active && !active.minimized && active.autoRead && (!initializing || focus);
        },
      });
      initializing = false;
    }
    updateView();
    if (focus) {
      game.focus({ preventScroll: true });
      game.scrollIntoView({ block: 'nearest' });
    }
  }

  function appendSources(row, ids) {
    const links = create('ul', 'source-list');
    for (const id of new Set(ids)) {
      if (typeof id !== 'string') continue;
      const source = sourceFor(row.lang, id);
      if (!source) continue;
      let url;
      try {
        url = new URL(source.href, root);
      } catch {
        continue;
      }
      if (!['http:', 'https:'].includes(url.protocol)) continue;
      const link = create('a', 'source', source.title);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const item = document.createElement('li');
      item.append(link);
      links.append(item);
      if (links.childElementCount === 1) session.lastSource = id;
    }
    if (!links.childElementCount) return;
    const label = create('p', 'source-label', COPY[row.lang].sources);
    row.append(label, links);
  }

  function finishReply(attempt, reply, name) {
    let answer = reply?.answer;
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('invalid_response');
    stopReading();
    const lang = attempt.payload?.lang || session.lang;
    session.responseLang = lang;
    const result = scene && reply.action && scene.run(reply.action,lang);
    if(result){
      session.sceneQuiz=null;
      session.gameControls=null;
      session.gameId=null;
      session.activity='';
      session.featureId=scene.current()?.id;
      const part=result.quiz ? result.quiz.look+' '+result.quiz.question : result.text;
      const title=result.title ? result.title+'. ' : '';
      answer = name==='DeepSeek' && !result.quiz ? answer+'\n\n'+part : title+part;
    }
    const row = addMessage('assistant', answer, name === 'DeepSeek' ? name : COPY[lang].localName);
    if (Array.isArray(reply.sources)) appendSources(row, reply.sources);
    if (result) {
      const active=session;
      addSceneCard(row,result,{
        lang,
        setQuiz: quiz=>{ active.sceneQuiz=quiz; },
        onActivity: text=>{ if(active.sceneQuiz?.row===row)active.activity=limitText(text,320); },
        read: text=>{ if(active===session && active.autoRead)startReading(text,null,lang); },
        show: info=>{
          if (info.id && scene.current()?.id!==info.id)window.dispatchEvent(new CustomEvent('whynot:select',{detail:{id:info.id}}));
          window.dispatchEvent(new Event('whynot:focus-figure'));
          viewPage(info.target);
        },
        action: action=>{ if(active===session && !session.request)sceneTurn(action,lang); }
      });
    } else if (GAME_IDS.includes(reply.action)) {
      session.sceneQuiz=null;
      startGame(reply.action, { message: attempt.message, focus: false, lang });
    } else if (VISUAL_IDS.includes(reply.action)) {
      const visual = create('div', 'visual');
      visual.lang = lang;
      log.append(visual);
      const activity = renderVisual(visual, {
        id: reply.action,
        lang,
        message: attempt.message,
        previousActivity: session.activity,
        onViewPage: viewPage,
        onActivity: text => { if (session && visual.isConnected) session.activity = limitText(text, MESSAGE_LIMIT); },
      });
      if (typeof activity === 'string' && activity) session.activity = limitText(activity, MESSAGE_LIMIT);
    }
    // Never forward an unrelated question on the next turn.
    session.redirected = Boolean(reply.local && !reply.action && !reply.sources?.length);
    if (!session.redirected) session.history.push(
      { role: 'user', content: limitText(attempt.message, HISTORY_MESSAGE_LIMIT) },
      { role: 'assistant', content: limitText(answer, HISTORY_MESSAGE_LIMIT) },
    );
    session.history = session.history.slice(-HISTORY_LIMIT);
    showFeedback();
    if (result || GAME_IDS.includes(reply.action) || VISUAL_IDS.includes(reply.action)) {
      // Mover solo el historial. El encabezado y el compositor quedan fijos.
      scroll.scrollTop += row.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 12;
    } else {
      toBottom();
    }
    if (session.autoRead && !session.minimized && !recognition) {
      startReading(answer, row.querySelector('.wn-assistant-listen'));
    }
  }

  function sceneTurn(action,lang=session.lang) {
    const text=action==='scene_quiz' ? (lang==='es'?'Haceme una pregunta':'Quiz me') : (lang==='es'?'Explicame la figura':'Explain the figure');
    finishReply({message:text,payload:{lang}},{answer:text,action},COPY[lang].localName);
  }

  function answerLocally(attempt) {
    try {
      const lab = document.body.dataset.labContext;
      const reply = lab ? {answer:lab} : scene && scene.current()
        ? {answer:attempt.message,action:'scene_explain'}
        : localReply(attempt.payload.lang, topic, attempt.message, session.lastSource);
      finishReply(attempt, reply, session.copy.localName);
    } catch {
      showFeedback(session.copy.localFailed);
      toBottom();
    }
  }

  function showFailure(attempt, error) {
    const copy = session.copy;
    const failure = error === 'rate_limited' ? copy.limited
      : error === 'upstream_busy' ? copy.busy : copy.failed;
    showFeedback(failure);
    if (error !== 'unavailable') {
      const retry = button('retry', copy.retry);
      retry.addEventListener('click', () => askDeepSeek(attempt));
      recovery.append(retry);
    }
    const local = button('retry', copy.useLocal);
    local.addEventListener('click', () => {
      session.mode = 'local';
      showMode();
      input.focus({ preventScroll: true });
      answerLocally(attempt);
    });
    recovery.append(local);
    recovery.hidden = false;
    toBottom();
  }

  async function askDeepSeek(attempt) {
    const active = session;
    if (active.request) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 35000);
    active.request = controller;
    if (recovery.contains(document.activeElement)) input.focus({ preventScroll: true });
    showFeedback(active.copy.pending, 'pending');
    updateComposer();
    toBottom();
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attempt.payload),
        signal: controller.signal,
      });
      const reply = await response.json();
      if (session !== active) return;
      if (!response.ok) throw new Error(reply?.error || 'request_failed');
      finishReply(attempt, reply, reply.local ? session.copy.localName : 'DeepSeek');
    } catch (error) {
      if (session === active) showFailure(attempt, error.message);
    } finally {
      window.clearTimeout(timeout);
      if (session === active) {
        active.request = null;
        updateComposer();
      }
    }
  }

  function sendMessage(value, { gameQuestion = false } = {}) {
    const message = value.trim();
    if (!message || message.length > MESSAGE_LIMIT || session.mode === 'checking' || session.request) {
      return false;
    }
    stopReading();
    stopDictation();
    if (intro.contains(document.activeElement)) ask.focus({ preventScroll: true });
    input.value = '';
    updateComposer();
    const lang = replyLanguage(message,session.responseLang);
    session.responseLang = lang;
    addMessage('user', message, COPY[lang].user);
    if (!gameQuestion && session.sceneQuiz?.tryAnswer(message)) {
      log.append(session.sceneQuiz.row);
      toBottom();
      return true;
    }
    if (!gameQuestion && session.gameControls?.tryAnswer?.(message)) {
      showFeedback();
      log.append(game);
      toBottom();
      return true;
    }
    if (session.view !== 'ask') showView('ask');
    const payload = { message, lang, topic, history: session.history };
    const lab = document.body.dataset.labContext;
    if (!lab && scene?.current()) payload.featureId=scene.current().id;
    const page = limitText(lab || document.body.dataset.assistantState?.trim() || '', lab ? 450 : 260);
    const gameContext = limitText(session.activity, MESSAGE_LIMIT - (page ? page.length + 1 : 0));
    const activity = [gameContext, page].filter(Boolean).join('\n');
    if (activity) payload.activity = activity;
    const attempt = { message, payload };
    const accept = session.redirected && /^(s[ií]|dale|bueno|ok|yes|sure|let.s go)[.!]?$/i.test(message);
    const requested = !lab && scene?.requestedAction(message);
    const direct = accept ? directAction(lang, topic, 'jugamos con un cuarteto')
      : !isAssistantQuestionInScope(message, { topic }) ? assistantScopeReply(lang)
      : requested && (sceneActions.includes(requested) || VISUAL_IDS.includes(requested)) ? {answer:message,action:requested}
      : directAction(lang, topic, message, session.lastSource);
    if (direct) finishReply(attempt, direct, session.copy.localName);
    else if (session.mode === 'remote') void askDeepSeek(attempt);
    else answerLocally(attempt);
    return true;
  }

  async function checkAvailability(active) {
    const controller = new AbortController();
    active.lookup = controller;
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    let available = false;
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: controller.signal });
      const info = response.ok ? await response.json() : null;
      available = info?.available === true;
      active.jev = info?.jev === true;
    } catch {
      // The guide remains usable on static copies and when the service is unreachable.
    } finally {
      window.clearTimeout(timeout);
    }
    if (session !== active) return;
    active.lookup = null;
    active.mode = available ? 'remote' : 'local';
    showMode();
  }

  function clearSession() {
    const active = session;
    stopReading();
    stopDictation();
    session = null;
    active?.lookup?.abort();
    active?.request?.abort();
    log.replaceChildren();
    game.replaceChildren();
    game.removeAttribute('aria-label');
    greeting.replaceChildren();
    voiceFeedback.textContent = '';
    voiceNotice = null;
    input.value = '';
    showFeedback();
  }

  function startSession(lang, view, connection = 'checking') {
    const jev = session?.jev;
    clearSession();
    const copy = COPY[lang];
    session = {
      lang, responseLang: lang, copy, view, mode: connection, history: [], activity: '', gameId: null,
      lastSource: null, autoRead: false, minimized: false, jev,
    };
    dialog.lang = lang;
    title.textContent = copy.title;
    minimize.setAttribute('aria-label', copy.minimize);
    minimize.title = copy.minimize;
    close.setAttribute('aria-label', copy.close);
    close.title = copy.close;
    connectionDetails.open = false;
    reset.querySelector('span').textContent = copy.reset;
    reset.title = copy.reset;
    ask.querySelector('span').textContent = copy.ask;
    play.querySelector('span').textContent = copy.play;
    const lab=document.body.dataset.labContext;
    const selection=!lab && scene?.information(lang);
    session.featureId=scene?.current()?.id;
    intro.querySelector('h3').textContent = selection?.title || copy.intro;
    intro.querySelector('h4').textContent = copy.suggestions;
    chooser.querySelector('h3').textContent = copy.games;
    research.querySelector('span').textContent = copy.research;
    log.setAttribute('aria-label', copy.conversation);
    form.querySelector('label').textContent = copy.input;
    send.querySelector('span').textContent = copy.send;
    readAll.hidden = !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function';
    readAll.querySelector('span').textContent = copy.readAll;
    readAll.title = copy.readAll;
    readAll.setAttribute('aria-pressed', 'false');
    stopVoice.setAttribute('aria-label', copy.stopVoice);
    stopVoice.title = copy.stopVoice;
    mic.hidden = !canDictate;
    micNote.hidden = !canDictate;
    micNote.textContent = copy.dictationNote;
    setMicLabel(false);
    resume.querySelector('span').textContent = copy.resume;
    const welcome=lab || (selection ? [selection.meaning,selection.distinctive,selection.ask].filter(Boolean).join(' ') : copy.greeting);
    addMessage('assistant', welcome, 'whyNot', greeting);

    const suggestionButtons = [];
    const prompts=lab ? (lang==='en'?['What does this mean?','What should I look for?']:['¿Qué significa esto?','¿Qué tengo que mirar?']) : suggestions(lang,topic);
    for (const text of prompts) {
      const suggestion = button('suggestion');
      suggestion.append(create('span', 'suggestion-label', text));
      suggestion.insertAdjacentHTML('beforeend', icon('arrow'));
      suggestion.addEventListener('click', () => sendMessage(text));
      suggestionButtons.push(suggestion);
    }
    suggested.replaceChildren(...suggestionButtons);
    choices.replaceChildren(...GAME_IDS.map((id, index) => {
      const choice = button('choice');
      choice.innerHTML = icon(id);
      choice.append(create('span', 'choice-label', copy.gameTitles[index]));
      choice.dataset.game = id;
      choice.setAttribute('aria-pressed', 'false');
      choice.addEventListener('click', () => startGame(id));
      return choice;
    }));
    showMode();
    showView(view);
    if (connection === 'checking') void checkAvailability(session);
  }

  function detachViewport() {
    window.visualViewport?.removeEventListener('resize', fitViewport);
    window.visualViewport?.removeEventListener('scroll', fitViewport);
  }

  function minimizeAssistant() {
    session.minimized = true;
    stopReading();
    stopDictation();
    detachViewport();
    resume.hidden = false;
    dialog.close();
  }

  function viewPage(target) {
    if (!dialog.open || !(target instanceof HTMLElement) || !target.isConnected) return;
    minimizeAssistant();
    target.scrollIntoView({ block: 'center' });
    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
    if (document.activeElement !== target) resume.focus({ preventScroll: true });
  }

  function finishClose() {
    clearSession();
    detachViewport();
    resume.hidden = true;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }

  function closeAssistant() {
    dialog.close();
    finishClose();
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target instanceof Element && event.target.closest('[data-assistant]');
    if (!trigger || dialog.open || event.defaultPrevented) return;
    event.preventDefault();
    configureTrigger(trigger);
    const target = trigger.dataset.assistant;
    const playing = target === 'juego' || GAME_IDS.includes(target);
    const resuming = session?.minimized && session.lang === readLanguage();
    if (resuming) {
      session.minimized = false;
      if (playing) showView('play');
    } else {
      if (trigger !== resume) opener = trigger;
      startSession(readLanguage(), playing ? 'play' : 'ask');
    }
    resume.hidden = true;
    fitViewport();
    window.visualViewport?.addEventListener('resize', fitViewport);
    window.visualViewport?.addEventListener('scroll', fitViewport);
    window.dispatchEvent(new Event('whynot:assistant-open'));
    dialog.showModal();
    resizeComposer();
    if(target==='constelacion' && scene){
      showView('ask');
      sceneTurn('scene_quiz');
    } else if (resuming && scene && session.featureId!==scene.current()?.id) {
      session.history=[];
      sceneTurn('scene_explain');
    } else if (resuming && scene && session.picked) {
      session.picked=false;
      sceneTurn('scene_selected');
    } else if (target === 'idea') {
      showView('ask');
      const message = session.copy.researchPrompt;
      finishReply({message}, directAction(session.lang, topic, message), session.copy.localName);
      log.querySelector('.wn-assistant-visual:last-child textarea')?.focus({preventScroll:true});
    }
    else if (GAME_IDS.includes(target)) startGame(target);
    else (session.view === 'play' ? play : ask).focus({ preventScroll: true });
  });

  minimize.addEventListener('click', () => {
    minimizeAssistant();
    resume.focus({ preventScroll: true });
  });
  window.addEventListener('whynot:point', () => {
    if(scene && session?.minimized)session.picked=true;
  });
  window.addEventListener('whynot:ask-point', event => {
    if(!scene || dialog.open)return;
    if(session)session.picked=false;
    document.querySelector('.wn-observatory-panel [data-assistant=""]')?.click();
    if(session && dialog.open)sceneTurn(event.detail?.picked?'scene_selected':'scene_distinct');
  });
  close.addEventListener('click', closeAssistant);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeAssistant();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open && session && !session.minimized) finishClose();
  });
  ask.addEventListener('click', () => {
    showView('ask');
    input.focus({ preventScroll: true });
  });
  play.addEventListener('click', () => showView('play'));
  readAll.addEventListener('click', () => {
    session.autoRead = !session.autoRead;
    readAll.setAttribute('aria-pressed', String(session.autoRead));
    if (!session.autoRead) {
      stopReading();
      return;
    }
    const rows = log.querySelectorAll('[data-role="assistant"]');
    const row = rows[rows.length - 1] || greeting.firstElementChild;
    startReading(row.querySelector('.wn-assistant-message-text').textContent, row.querySelector('.wn-assistant-listen'));
  });
  stopVoice.addEventListener('click', () => {
    stopReading();
    readAll.focus({ preventScroll: true });
  });
  mic.addEventListener('click', dictate);
  research.addEventListener('click', () => sendMessage(session.copy.researchPrompt));
  reset.addEventListener('click', () => {
    startSession(session.lang, 'ask', session.mode);
    showFeedback(session.copy.resetFeedback);
    ask.focus({ preventScroll: true });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const shouldFocus = document.activeElement === send;
    if (sendMessage(input.value) && shouldFocus) input.focus({ preventScroll: true });
  });
  input.addEventListener('input', updateComposer);
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!send.disabled) form.requestSubmit();
  });
}
