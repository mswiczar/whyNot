import { addSceneCard } from './scene-question.js';
import { sourceFor, suggestions } from './assistant-content.mjs';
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
      checking: ['Comprobando la conexión…', 'Las preguntas escritas se envían a DeepSeek.'],
      remote: ['DeepSeek directo', 'Las consultas a DeepSeek incluyen tu mensaje, el historial reciente y el contexto del reto o de la página.'],
      jev: ['Jev vía DigitalOcean + DeepSeek', 'Jev vía DigitalOcean recibe tu mensaje y la sección para clasificar la consulta. DeepSeek recibe tu mensaje, el historial reciente y el contexto del reto o la página para responder.'],
      local: ['Sin conexión con DeepSeek', 'Conservamos tu pregunta. Reconectá para continuar.'],
    },
    localName: 'whyNot',
    reconnect: 'Reconectar con DeepSeek',
    followUp: 'Hacé otra pregunta…',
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
    queued: 'Pregunta en espera de conexión…',
    pending: 'DeepSeek está preparando la respuesta…',
    failed: 'DeepSeek no pudo responder ahora.',
    busy: 'DeepSeek está ocupado. Volvé a intentar en un momento.',
    limited: 'Se alcanzó el límite de consultas a DeepSeek.',
    retry: 'Reintentar',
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
      checking: ['Checking the connection…', 'Written questions are sent to DeepSeek.'],
      remote: ['Direct to DeepSeek', 'Queries to DeepSeek include your message, recent chat history and context from the challenge or page.'],
      jev: ['Jev via DigitalOcean + DeepSeek', 'Jev via DigitalOcean receives your message and page topic to classify the query. DeepSeek receives your message, recent chat history and context from the challenge or page to reply.'],
      local: ['DeepSeek unavailable', 'Your question is still here. Reconnect to continue.'],
    },
    localName: 'whyNot',
    reconnect: 'Reconnect to DeepSeek',
    followUp: 'Ask a follow-up…',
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
    queued: 'Question waiting for a connection…',
    pending: 'DeepSeek is preparing a reply…',
    failed: 'DeepSeek could not reply right now.',
    busy: 'DeepSeek is busy. Please try again in a moment.',
    limited: 'The DeepSeek request limit has been reached.',
    retry: 'Retry',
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
        <button type="button" data-view="ask" class="wn-assistant-view" ${scene ? '' : 'autofocus'}>${icon('chat')}<span></span></button>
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
        <textarea id="whynot-assistant-message" rows="1" maxlength="${MESSAGE_LIMIT}" enterkeyhint="send" ${scene ? 'autofocus' : ''}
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
  const reconnect=button('retry');
  reconnect.hidden=true;
  connectionDetails.after(reconnect);
  reconnect.addEventListener('click',()=>{
    if(!session || session.lookup || session.request)return;
    session.mode='checking';
    showMode();
    void checkAvailability(session);
  });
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
  const sceneForm = scene && document.getElementById('wn-ask-form');
  const sceneInput = sceneForm?.querySelector('#wn-ask-input');
  const sceneSubmit = sceneForm?.querySelector('[type="submit"]');
  const dockHost = scene && document.getElementById('hudGrid');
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
  let runningSceneAction = false;
  let docked = false;

  function configureTrigger(trigger) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
  }

  const triggers = Array.from(document.querySelectorAll('[data-assistant]'));
  triggers.forEach(configureTrigger);
  if (sceneSubmit) configureTrigger(sceneSubmit);
  if (!sceneForm && !triggers.some((trigger) => !['juego', ...GAME_IDS].includes(trigger.dataset.assistant))) {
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
    if (scene) {
      refreshContext();
    } else if (session && readLanguage() !== session.lang) {
      stopReading();
      stopDictation();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function fitViewport() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const height = `${viewport.height}px`;
    const top = `${viewport.offsetTop}px`;
    dialog.style.setProperty('--wn-viewport-height', height);
    dialog.style.setProperty('--wn-viewport-top', top);
    if (docked) {
      dockHost.style.setProperty('--wn-viewport-height', height);
      dockHost.style.setProperty('--wn-viewport-top', top);
    }
    dialog.classList.toggle('wn-assistant-compact', viewport.height < 475);
    if (dialog.open) resizeComposer();
  }

  function resizeComposer() {
    input.style.blockSize = 'auto';
    input.style.blockSize = `${input.scrollHeight}px`;
  }

  function updateComposer() {
    const checking = !scene && session.mode === 'checking';
    const busy = checking || Boolean(session.queued || session.request);
    input.disabled = checking;
    mic.disabled = checking;
    send.disabled = busy || !input.value.trim();
    count.hidden = input.value.length < MESSAGE_LIMIT - 100;
    count.textContent = count.hidden ? '' : `${input.value.length} / ${MESSAGE_LIMIT}`;
    count.classList.toggle('wn-assistant-at-limit', input.value.length >= MESSAGE_LIMIT);
    research.disabled = busy;
    suggested.querySelectorAll('button').forEach((choice) => {
      choice.disabled = busy;
    });
    if (sceneSubmit) sceneSubmit.disabled = Boolean(session.queued);
    if (dialog.open) resizeComposer();
  }

  function showMode() {
    mode.dataset.mode = session.mode;
    const key = session.mode === 'remote' && session.jev ? 'jev' : session.mode;
    const [label, description] = session.copy.connection[key];
    modeLabel.textContent = scene && session.mode==='remote'
      ? (session.lang==='en'?'Chat with DeepSeek':'Chat con DeepSeek') : label;
    reconnect.hidden=session.mode!=='local';
    reconnect.textContent=session.copy.reconnect;
    dataFlow.textContent = description;
    updateComposer();
  }

  function updateView() {
    const playing = session.view === 'play';
    ask.setAttribute('aria-pressed', String(!playing));
    play.setAttribute('aria-pressed', String(playing));
    intro.hidden = playing || hasMessages();
    chooser.hidden = !playing;
    input.placeholder = session.gameId || session.sceneQuiz ? session.copy.playPlaceholder
      : scene && hasMessages() ? COPY[session.responseLang].followUp
      : session.context?.placeholder || session.copy.placeholder;
    if(scene)send.querySelector('span').textContent=COPY[session.responseLang].send;
  }

  function hasMessages() {
    return Array.from(log.children).some((item) => item !== intro && !item.hasAttribute('data-previous-context'));
  }

  function toBottom() {
    scroll.scrollTop = scroll.scrollHeight;
  }

  function showView(view) {
    session.view = view;
    updateView();
    if (view === 'play' || !hasMessages()) scroll.scrollTop = 0;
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

  function setListenLabel(control, speaking, lang = control?.closest('[lang]')?.lang || session.responseLang) {
    if (!control) return;
    const copy = COPY[lang] || session.copy;
    const label = speaking ? copy.stopVoice : copy.listen;
    control.dataset.speaking = String(speaking);
    control.title = label;
    control.setAttribute('aria-label', label);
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
        notice.textContent = COPY[lang].voiceFailed;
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
        notice.textContent = COPY[lang].voiceFailed;
      };
      window.dispatchEvent(new Event('whynot:assistant-speak'));
      synthesis.cancel();
      synthesis.speak(utterance);
    } catch {
      finishReading();
      notice.textContent = COPY[lang].voiceFailed;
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

  function addMessage(role, content, name, parent = log, lang = session.responseLang) {
    const row = create('div', 'message');
    row.lang = lang;
    row.dataset.role = role;
    const heading = create('div', 'message-heading');
    const label = create('span', 'speaker', name);
    const body = create('p', 'message-text', content);
    body.dir = 'auto';
    heading.append(label);
    row.append(heading, body);
    if (role === 'assistant') {
      const listen = button('listen');
      listen.innerHTML = icon('voice') + icon('stop');
      setListenLabel(listen, false, lang);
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

  function startGame(id, { number, focus = true, lang = session.lang } = {}) {
    if (!GAME_IDS.includes(id)) return;
    if (session.gameId !== id || number != null || game.lang !== lang) {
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
        number,
        onActivity(activity) {
          if (session === active && host.parentNode === game && typeof activity === 'string') {
            active.activity = limitText(activity, MESSAGE_LIMIT);
          }
        },
        onAsk(message) {
          if (session === active && host.parentNode === game && typeof message === 'string') {
            if (!submitMessage(message, { gameQuestion: true }) && !input.value.trim()) {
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
    const lang = ['es','en'].includes(reply.lang) ? reply.lang : attempt.payload?.lang || session.lang;
    if (attempt.row && reply.lang) {
      attempt.row.lang=lang;
      attempt.row.querySelector('.wn-assistant-speaker').textContent=COPY[lang].user;
    }
    const currentContext = attempt.context === session.context;
    if (currentContext) session.responseLang = lang;
    const choice=['answer_a','answer_b','answer_c'].indexOf(reply.action);
    if(currentContext && choice!==-1){
      (session.sceneQuiz || session.gameControls)?.choose?.(choice);
    }
    const result = scene && currentContext && session.context?.kind !== 'lab' && reply.action
      && runSceneAction(() => scene.run(reply.action, lang, reply.options));
    if(result){
      session.sceneQuiz=null;
      session.gameControls=null;
      session.gameId=null;
      session.activity='';
      const part=result.quiz ? result.quiz.look+' '+result.quiz.question : result.text;
      const title=result.title ? result.title+'. ' : '';
      if(name!=='DeepSeek')answer=title+part;
    }
    const row = addMessage('assistant', answer, name === 'DeepSeek' ? name : COPY[lang].localName, log, lang);
    if (!currentContext) {
      row.setAttribute('data-previous-context', '');
      showFeedback();
      updateView();
      return;
    }
    if (Array.isArray(reply.sources)) appendSources(row, reply.sources);
    if (result) {
      const active=session;
      addSceneCard(row,result,{
        lang,
        setQuiz: quiz=>{ active.sceneQuiz=quiz; },
        onActivity: text=>{ if(active.sceneQuiz?.row===row)active.activity=limitText(text,320); },
        read: text=>{ if(active===session && active.autoRead)startReading(text,null,lang); },
        show: info=>{
          runSceneAction(() => {
            if (info.id && scene.current()?.id !== info.id) {
              window.dispatchEvent(new CustomEvent('whynot:select', { detail: { id: info.id } }));
            }
            window.dispatchEvent(new Event('whynot:focus-figure'));
          });
          viewPage(info.target);
        },
        action: (action, options) => {
          if (active === session && !session.request && !session.queued) sceneTurn(action, lang, options);
        },
      });
      updateView();
    } else if (GAME_IDS.includes(reply.action)) {
      session.sceneQuiz=null;
      startGame(reply.action, { number: reply.number, focus: false, lang });
    } else if (VISUAL_IDS.includes(reply.action)) {
      const visual = create('div', 'visual');
      visual.lang = lang;
      log.append(visual);
      const activity = renderVisual(visual, {
        id: reply.action,
        lang,
        number: reply.number, letters: reply.letters, enabled: reply.enabled,
        previousActivity: session.activity,
        onViewPage: viewPage,
        onActivity: text => { if (session && visual.isConnected) session.activity = limitText(text, MESSAGE_LIMIT); },
      });
      if (typeof activity === 'string' && activity) session.activity = limitText(activity, MESSAGE_LIMIT);
    }
    if (!reply.declined && name==='DeepSeek') session.history.push(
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

  function sceneTurn(action, lang = session.lang, options) {
    const text = action === 'scene_next_quiz' ? (lang === 'es' ? 'Siguiente reto' : 'Next challenge')
      : action === 'scene_quiz' ? (lang === 'es' ? 'Haceme una pregunta' : 'Quiz me')
      : (lang === 'es' ? 'Explicame la figura' : 'Explain the figure');
    finishReply({ message: text, payload: { lang }, context: session.context },
      { answer: text, action, options }, COPY[lang].localName);
  }

  function showFailure(attempt, error) {
    const copy=session.copy;
    if(error==='unavailable'){
      session.mode='local';
      showMode();
    }
    if(!input.value)input.value=attempt.message;
    showFeedback(error==='rate_limited'?copy.limited:error==='upstream_busy'?copy.busy:copy.failed,'error');
    const retry=button('retry',copy.retry);
    retry.addEventListener('click',()=>{
      if (session.request) return;
      if (input.value===attempt.message) input.value='';
      void askDeepSeek(attempt);
    });
    recovery.append(retry);
    recovery.hidden=false;
    updateComposer();
    toBottom();
  }

  async function readDeepSeekStream(response, onText) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = '';
    try {
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        pending += decoder.decode(value,{stream:true});
        let end;
        while ((end = pending.indexOf('\n')) >= 0) {
          const frame = JSON.parse(pending.slice(0,end));
          pending = pending.slice(end+1);
          if (frame.type === 'text') onText(frame);
          if (frame.type === 'error') throw new Error(frame.error);
          if (frame.type === 'done') return frame.reply;
        }
      }
      throw new Error('incomplete_response');
    } finally {
      void reader.cancel().catch(() => {});
    }
  }

  async function askDeepSeek(attempt) {
    const active = session;
    if (active.request) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 35000);
    active.request = controller;
    active.attempt = attempt;
    let preview;
    if (recovery.contains(document.activeElement)) input.focus({ preventScroll: true });
    showFeedback(active.copy.pending, 'pending');
    updateComposer();
    toBottom();
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify(attempt.payload),
        signal: controller.signal,
      });
      const streaming = response.ok && response.headers.get('content-type')?.startsWith('application/x-ndjson');
      const reply = streaming ? await readDeepSeekStream(response, ({lang,text}) => {
        if (session !== active || attempt.superseded || attempt.context !== active.context) return;
        const nearBottom = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 60;
        if (!preview) {
          preview = addMessage('assistant',text,'DeepSeek',log,lang);
          preview.dataset.streaming = 'true';
          preview.querySelector('.wn-assistant-listen').hidden = true;
          preview.setAttribute('aria-live','off');
          showFeedback();
        } else preview.querySelector('.wn-assistant-message-text').textContent = text;
        if (nearBottom) toBottom();
      }) : await response.json();
      preview?.remove();
      if (session !== active || attempt.superseded || (attempt.context !== active.context && active.minimized)) return;
      if (!response.ok) throw new Error(reply?.error || 'request_failed');
      active.mode='remote';
      showMode();
      finishReply(attempt, reply, 'DeepSeek');
    } catch (error) {
      preview?.remove();
      if (session === active && !attempt.superseded && (attempt.context === active.context || !active.minimized)) {
        showFailure(attempt, error.message);
      }
    } finally {
      window.clearTimeout(timeout);
      if (session === active) {
        active.request = null;
        active.attempt = null;
        updateComposer();
        sendQueuedMessage();
      }
    }
  }

  function submitMessage(value, { gameQuestion = false, fromComposer = false } = {}) {
    const message = value.trim();
    if (!message || message.length > MESSAGE_LIMIT || session.queued || (!scene && session.mode === 'checking')) return false;
    const context = session.context;
    const lab = context?.kind === 'lab';
    const page = limitText((lab ? context.description : document.body.dataset.assistantState?.trim()) || '', lab ? 450 : 260);
    const turn = { message, context, page, featureId: lab ? null : scene?.current()?.id,
      snapshot: scene?.snapshot(session.lang), gameContext:session.activity };
    stopReading();
    stopDictation();
    if (intro.contains(document.activeElement)) input.focus({ preventScroll: true });
    if (fromComposer) input.value = '';
    if (session.mode === 'checking' || session.request) {
      session.queued = turn;
      if (session.mode === 'checking') showFeedback(session.copy.queued);
    } else {
      sendMessage(turn);
    }
    updateComposer();
    return true;
  }

  function sendQueuedMessage() {
    if (!session.queued) return;
    const turn = session.queued;
    session.queued = null;
    sendMessage(turn);
    updateComposer();
  }

  function sendMessage({ message, context, page, featureId, snapshot, gameContext }) {
    const current=context===session.context;
    const lang=session.lang;
    const row=addMessage('user',message,COPY[lang].user,log,lang);
    if (!current)row.setAttribute('data-previous-context','');
    if (session.view!=='ask')showView('ask');
    const payload={message,lang,topic,history:current?session.history.slice():[]};
    if(featureId)payload.featureId=featureId;
    if(snapshot){
      payload.scene={...snapshot};
      if (current && session.previousFeatureId && session.previousFeatureId !== featureId) {
        payload.scene.previousFeatureId = session.previousFeatureId;
      }
      if(current && session.lastPoint && session.lastPointFeature===featureId && snapshot.activeNumber!==session.lastPoint){
        payload.scene.previousNumber=session.lastPoint;
      }
      if(current && snapshot.activeNumber){
        session.lastPoint=snapshot.activeNumber;
        session.lastPointFeature=featureId;
      }
    }
    const gameText=limitText(gameContext||'',MESSAGE_LIMIT-(page?page.length+1:0));
    const activity=[gameText,page].filter(Boolean).join('\n');
    if(activity)payload.activity=activity;
    void askDeepSeek({message,payload,context,row});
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
    sendQueuedMessage();
  }

  function clearSession() {
    const active = session;
    stopReading();
    stopDictation();
    session = null;
    active?.lookup?.abort();
    active?.request?.abort();
    if (intro.parentElement === log) chooser.before(intro);
    log.replaceChildren();
    game.replaceChildren();
    game.removeAttribute('aria-label');
    greeting.replaceChildren();
    voiceFeedback.textContent = '';
    voiceNotice = null;
    input.value = '';
    if (sceneSubmit) sceneSubmit.disabled = false;
    showFeedback();
  }

  function readContext(lang) {
    const lab = document.body.dataset.labContext;
    if (lab) {
      const heading = document.querySelector('dialog[open]:has(.lab-help) .modal-header h2');
      return {
        kind: 'lab', lang, key: `lab:${lang}:${lab}`, title: heading?.textContent.trim() || COPY[lang].title,
        description: lab,
        prompts: lang === 'en' ? ['What does this mean?', 'What should I look for?']
          : ['¿Qué significa esto?', '¿Qué tengo que mirar?'],
      };
    }
    if (!scene) return null;
    const context = scene.context?.(lang) || scene.information(lang);
    return {
      ...context, kind: 'scene', lang, featureId: scene.current()?.id,
      key: `scene:${lang}:${context.key ?? context.title}`,
      description: context.description || context.meaning || COPY[lang].greeting,
    };
  }

  function renderLabels() {
    const { lang, copy } = session;
    dialog.lang = lang;
    minimize.setAttribute('aria-label', copy.minimize);
    minimize.title = copy.minimize;
    close.setAttribute('aria-label', copy.close);
    close.title = copy.close;
    connectionDetails.open = false;
    reset.querySelector('span').textContent = copy.reset;
    reset.title = copy.reset;
    ask.querySelector('span').textContent = copy.ask;
    play.querySelector('span').textContent = copy.play;
    intro.querySelector('h4').textContent = copy.suggestions;
    chooser.querySelector('h3').textContent = copy.games;
    research.querySelector('span').textContent = copy.research;
    log.setAttribute('aria-label', copy.conversation);
    form.querySelector('label').textContent = copy.input;
    send.querySelector('span').textContent = copy.send;
    readAll.hidden = !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function';
    readAll.querySelector('span').textContent = copy.readAll;
    readAll.title = copy.readAll;
    readAll.setAttribute('aria-pressed', String(session.autoRead));
    stopVoice.setAttribute('aria-label', copy.stopVoice);
    stopVoice.title = copy.stopVoice;
    mic.hidden = !canDictate;
    micNote.hidden = !canDictate;
    micNote.textContent = copy.dictationNote;
    setMicLabel(false);
    resume.querySelector('span').textContent = copy.resume;
    choices.replaceChildren(...GAME_IDS.map((id, index) => {
      const choice = button('choice');
      choice.innerHTML = icon(id);
      choice.append(create('span', 'choice-label', copy.gameTitles[index]));
      choice.dataset.game = id;
      choice.setAttribute('aria-pressed', 'false');
      choice.addEventListener('click', () => startGame(id));
      return choice;
    }));
  }

  function renderContext() {
    const { context, copy, lang } = session;
    title.textContent = context?.title || copy.title;
    const heading = intro.querySelector('h3');
    heading.textContent = copy.intro;
    heading.hidden = Boolean(context);
    if (context?.kind === 'scene') log.prepend(intro);
    else if (intro.parentElement === log) chooser.before(intro);
    greeting.replaceChildren();
    addMessage('assistant', context?.description || copy.greeting, 'whyNot', greeting, lang);
    const prompts = context?.prompts || suggestions(lang, topic);
    suggested.replaceChildren(...prompts.map((text) => {
      const suggestion = button('suggestion');
      suggestion.append(create('span', 'suggestion-label', text));
      suggestion.insertAdjacentHTML('beforeend', icon('arrow'));
      suggestion.addEventListener('click', () => submitMessage(text));
      return suggestion;
    }));
  }

  function refreshContext({ keepConversation = false, allowLab = false } = {}) {
    if (!scene || !session || runningSceneAction) return;
    const lang = readLanguage();
    const context = readContext(lang);
    if (context.key === session.context?.key) return;
    if (!allowLab && context.kind === 'lab' && session.context?.kind !== 'lab') return;
    if (lang !== session.lang) {
      stopReading();
      stopDictation();
      Object.assign(session, { lang, responseLang: lang, copy: COPY[lang] });
      renderLabels();
    }
    const nextFeature = context.featureId;
    if (nextFeature && session.context?.featureId && nextFeature !== session.context.featureId) {
      session.previousFeatureId = session.context.featureId;
    }
    if (!keepConversation && session.attempt && session.attempt.payload.featureId !== nextFeature) {
      session.attempt.superseded = true;
      session.request?.abort();
      showFeedback();
    }
    if (!keepConversation && session.queued && session.queued.featureId !== nextFeature) {
      session.queued = null;
    }
    session.context = context;
    if (!keepConversation) {
      stopReading();
      Object.assign(session, {
        activity: '', gameId: null, gameControls: null, sceneQuiz: null,
        lastSource: null, view: 'ask',
      });
      const pending = dialog.open && !session.attempt?.superseded && session.attempt?.row;
      log.replaceChildren(...(intro.parentElement === log ? [intro] : []));
      if (pending) {
        pending.setAttribute('data-previous-context', '');
        log.append(pending);
      }
      game.replaceChildren();
      choices.querySelectorAll('button').forEach((choice) => choice.setAttribute('aria-pressed', 'false'));
      if (!session.request && !session.queued) showFeedback();
    }
    renderContext();
    showMode();
    if (!keepConversation) scroll.scrollTop = 0;
  }

  function runSceneAction(action) {
    runningSceneAction = true;
    try {
      return action();
    } finally {
      runningSceneAction = false;
      refreshContext({ keepConversation: true });
    }
  }

  function startSession(lang, view, connection = 'checking') {
    const jev = session?.jev;
    clearSession();
    session = {
      lang, responseLang: lang, copy: COPY[lang], view, mode: connection, history: [], activity: '', gameId: null,
      lastSource: null, autoRead: false, minimized: false, jev, context: readContext(lang),
    };
    renderLabels();
    renderContext();
    showMode();
    showView(view);
    if (connection === 'checking') void checkAvailability(session);
  }

  function detachViewport() {
    window.visualViewport?.removeEventListener('resize', fitViewport);
    window.visualViewport?.removeEventListener('scroll', fitViewport);
  }

  function setDocked(next) {
    if (next === docked) return;
    docked = next;
    dialog.classList.toggle('wn-docked', docked);
    (docked ? dockHost : document.body).append(dialog);
    if (!docked) {
      dockHost.style.removeProperty('--wn-viewport-height');
      dockHost.style.removeProperty('--wn-viewport-top');
    }
    window.dispatchEvent(new CustomEvent('whynot:dock', { detail: { docked } }));
  }

  function hideDialog() {
    dialog.close();
    setDocked(false);
  }

  function focusOpener(fallback) {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    if (document.activeElement !== opener) fallback?.focus({ preventScroll: true });
  }

  function minimizeAssistant() {
    session.minimized = true;
    stopReading();
    stopDictation();
    detachViewport();
    resume.hidden = false;
    hideDialog();
  }

  function viewPage(target) {
    if (!dialog.open || !(target instanceof HTMLElement) || !target.isConnected) return;
    if (!docked) {
      minimizeAssistant();
      target.scrollIntoView({ block: 'center' });
    }
    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
    if (document.activeElement !== target) (docked ? input : resume).focus({ preventScroll: true });
  }

  function finishClose() {
    setDocked(false);
    clearSession();
    detachViewport();
    resume.hidden = true;
    focusOpener(sceneInput);
    opener = null;
  }

  function closeAssistant() {
    hideDialog();
    finishClose();
  }

  function openAssistant(target, trigger) {
    const playing = target === 'juego' || GAME_IDS.includes(target);
    if (trigger !== resume) opener = trigger;
    if (!session || (!scene && session.lang !== readLanguage())) {
      startSession(readLanguage(), playing ? 'play' : 'ask');
    } else {
      refreshContext({ allowLab: true });
      session.minimized = false;
      if (playing) showView('play');
      else if (target === 'point' || target === 'lab') showView('ask');
    }
    resume.hidden = true;
    const nextDocked = Boolean(dockHost && session.context?.kind !== 'lab');
    if (dialog.open && nextDocked !== docked) dialog.close();
    if (!dialog.open) {
      setDocked(nextDocked);
      window.visualViewport?.addEventListener('resize', fitViewport);
      window.visualViewport?.addEventListener('scroll', fitViewport);
      window.dispatchEvent(new Event('whynot:assistant-open'));
      if (docked) dialog.show();
      else dialog.showModal();
    }
    fitViewport();
    resizeComposer();
    if (target === 'constelacion' && scene) {
      showView('ask');
      if (!session.sceneQuiz && !session.request && !session.queued) sceneTurn('scene_quiz');
      if (session.sceneQuiz) {
        const row=session.sceneQuiz.row;
        row.tabIndex=-1;
        row.focus({preventScroll:true});
        scroll.scrollTop+=row.getBoundingClientRect().top-scroll.getBoundingClientRect().top-6;
        return;
      }
    } else if (target === 'idea') {
      showView('ask');
      const message = session.copy.researchPrompt;
      finishReply({ message, context: session.context }, {answer:message,action:'proponer'}, session.copy.localName);
      log.querySelector('.wn-assistant-visual:last-child textarea')?.focus({preventScroll:true});
      return;
    }
    if (GAME_IDS.includes(target)) startGame(target);
    else if (playing) play.focus({ preventScroll: true });
    else if (scene && target !== 'help') input.focus({ preventScroll: true });
    else (session.view === 'play' ? play : ask).focus({ preventScroll: true });
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target instanceof Element && event.target.closest('[data-assistant]');
    if (!trigger || event.defaultPrevented || (dialog.open && !docked)) return;
    event.preventDefault();
    configureTrigger(trigger);
    const target = trigger.dataset.assistant;
    openAssistant(target, trigger);
    const question = target === 'help' && trigger.dataset.question;
    if (question && !submitMessage(question) && !input.value.trim()) {
      input.value = limitText(question, MESSAGE_LIMIT);
      updateComposer();
    }
  });

  sceneForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (sceneSubmit?.disabled) return;
    openAssistant('form', sceneInput);
    if (sceneInput && submitMessage(sceneInput.value)) sceneInput.value = '';
  });
  minimize.addEventListener('click', () => {
    minimizeAssistant();
    if (scene) focusOpener(resume);
    else resume.focus({ preventScroll: true });
  });
  window.addEventListener('whynot:context', () => refreshContext());
  if (scene) new MutationObserver(() => refreshContext()).observe(document.body, {
    attributes: true, attributeFilter: ['data-lab-context'],
  });
  close.addEventListener('click', closeAssistant);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !docked || !dialog.open || document.querySelector('dialog:modal')) return;
    event.preventDefault();
    closeAssistant();
  });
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
  research.addEventListener('click', () => submitMessage(session.copy.researchPrompt));
  reset.addEventListener('click', () => {
    startSession(session.lang, 'ask', session.mode);
    showFeedback(session.copy.resetFeedback);
    ask.focus({ preventScroll: true });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const shouldFocus = document.activeElement === send;
    if (submitMessage(input.value, { fromComposer: true }) && shouldFocus) input.focus({ preventScroll: true });
  });
  input.addEventListener('input', updateComposer);
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!send.disabled) form.requestSubmit();
  });
}
