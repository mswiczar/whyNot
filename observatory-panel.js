import { guides } from "./constellation-guide.mjs";
import { demoCopy } from "./demo-copy.js";

const LANGUAGE_KEY = "whynot.home.language";

const COPY = {
  es: {
    language: "Idioma del observatorio y del asistente",
    choose: (count) => `Elegí entre ${count} constelaciones`,
    placeholder: "Elegí una figura",
    intro: "Cada constelación muestra una relación entre números. Elegí una para verla en el observatorio y saber en qué fijarte.",
    distinctive: "Qué tiene de raro",
    meaning: "Qué significa",
    look: "Qué mirar",
    invitation: "Para conversar",
    representations: "Los mismos puntos en distintas vistas",
    figure: "Figura",
    digits: "Cifras",
    nine: "9 hojas",
    line: "Recta",
    play: "Jugar",
    controls: "Ver controles",
    scene: "Ver figura",
    read: "Escuchar",
    stop: "Detener",
    voiceError: "No hay una voz en español disponible en este dispositivo."
  },
  en: {
    language: "Observatory and assistant language",
    choose: (count) => `Choose from ${count} constellations`,
    placeholder: "Choose a figure",
    intro: "Each constellation shows a relationship between numbers. Choose one to see it in the observatory and learn what to look for.",
    distinctive: "What makes it unusual",
    meaning: "What it means",
    look: "What to look for",
    invitation: "Start a conversation",
    representations: "The same points in different views",
    figure: "Figure",
    digits: "Digits",
    nine: "9 sheets",
    line: "Number line",
    play: "Play",
    controls: "Show controls",
    scene: "Show figure",
    read: "Listen",
    stop: "Stop",
    voiceError: "This device has no English voice available."
  }
};

export function installObservatoryPanel(app) {
  const hud = document.getElementById("hudGrid");
  if (!hud || hud.querySelector(".wn-observatory-panel")) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./observatory-panel.css", import.meta.url);
  document.head.append(link);

  const panel = document.createElement("section");
  panel.className = "wn-observatory-panel";
  panel.setAttribute("aria-labelledby", "wn-observatory-toggle");
  panel.innerHTML = `
    <header class="wn-observatory-head">
      <div class="wn-observatory-tools">
        <button type="button" id="wn-observatory-toggle" class="wn-observatory-toggle" aria-expanded="false" aria-controls="wn-observatory-drawer">
          <span class="wn-observatory-chevron" aria-hidden="true"></span>
          <span data-demo-copy="panel"></span>
        </button>
        <button type="button" class="wn-observatory-view" aria-controls="wn-observatory-controls"></button>
        <button type="button" class="wn-observatory-play" data-assistant="constelacion" data-copy="play"></button>
        <div class="wn-observatory-language" role="group">
          <button type="button" data-language="es" lang="es" aria-label="Español">ES</button>
          <button type="button" data-language="en" lang="en" aria-label="English">EN</button>
        </div>
      </div>
      <form id="wn-ask-form" class="wn-observatory-ask">
        <label for="wn-ask-input" class="wn-observatory-ask-label" data-demo-copy="askLabel"></label>
        <input id="wn-ask-input" type="text" maxlength="600" autocomplete="off" enterkeyhint="send">
        <button type="submit" class="wn-observatory-quick-ask">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5H4l2.3-3.5A7.5 7.5 0 1 1 20.5 11.5Z"/><path d="M9.5 11.5h6"/></svg>
          <span data-demo-copy="askButton"></span>
        </button>
      </form>
    </header>
    <div id="wn-observatory-drawer" class="wn-observatory-drawer" hidden>
      <div class="wn-observatory-select">
        <label for="wn-observatory-feature"></label>
        <select id="wn-observatory-feature"></select>
        <div class="wn-observatory-representations" hidden>
          <p id="wn-observatory-representation-label" data-copy="representations"></p>
          <div class="wn-observatory-representation-buttons" role="group" aria-labelledby="wn-observatory-representation-label">
            <button type="button" data-view="figure" data-copy="figure" aria-pressed="true"></button>
            <button type="button" data-view="digits" data-copy="digits" aria-pressed="false"></button>
            <button type="button" data-view="nine" data-copy="nine" aria-pressed="false"></button>
            <button type="button" data-view="line" data-copy="line" aria-pressed="false"></button>
          </div>
          <p class="wn-observatory-representation-note" role="status" hidden></p>
        </div>
      </div>
      <div class="wn-observatory-reading" aria-live="polite">
        <p class="wn-observatory-intro" data-copy="intro"></p>
        <div class="wn-observatory-figure" hidden>
          <h2></h2>
          <div class="wn-observatory-notes wn-observatory-highlights">
            <p><strong data-copy="distinctive"></strong><span class="wn-observatory-distinctive"></span></p>
            <p><strong data-copy="invitation"></strong><span class="wn-observatory-invitation"></span></p>
          </div>
          <div class="wn-observatory-notes">
            <p><strong data-copy="meaning"></strong><span class="wn-observatory-meaning"></span></p>
            <p><strong data-copy="look"></strong><span class="wn-observatory-look"></span></p>
          </div>
        </div>
      </div>
      <div class="wn-observatory-actions">
        <button type="button" class="wn-observatory-listen" hidden></button>
      </div>
      <p class="wn-observatory-status" role="status" hidden></p>
    </div>`;

  const controls = document.createElement("div");
  controls.className = "wn-observatory-controls";
  controls.id = "wn-observatory-controls";
  controls.append(hud.querySelector(".hud-left"), hud.querySelector(".hud-right"));
  hud.append(controls, document.getElementById("guidedCard"));
  hud.classList.add("wn-observatory-hud");
  hud.querySelector(".hud-topbar").append(panel);

  const features = app.discoveries.featured.filter(({ id }) => Object.hasOwn(guides, id));
  const toggle = panel.querySelector(".wn-observatory-toggle");
  const view = panel.querySelector(".wn-observatory-view");
  const languageGroup = panel.querySelector(".wn-observatory-language");
  const languageButtons = languageGroup.querySelectorAll("button");
  const drawer = panel.querySelector(".wn-observatory-drawer");
  const select = panel.querySelector("select");
  const selectLabel = drawer.querySelector('label[for="wn-observatory-feature"]');
  const representations = panel.querySelector(".wn-observatory-representations");
  const representationButtons = Array.from(representations.querySelectorAll("button"));
  const representationNote = representations.querySelector(".wn-observatory-representation-note");
  const intro = panel.querySelector(".wn-observatory-intro");
  const figure = panel.querySelector(".wn-observatory-figure");
  const title = figure.querySelector("h2");
  const distinctive = figure.querySelector(".wn-observatory-distinctive");
  const invitation = figure.querySelector(".wn-observatory-invitation");
  const meaning = figure.querySelector(".wn-observatory-meaning");
  const look = figure.querySelector(".wn-observatory-look");
  const listen = panel.querySelector(".wn-observatory-listen");
  const status = panel.querySelector(".wn-observatory-status");
  const synth = window.speechSynthesis;
  const canRead = typeof window.SpeechSynthesisUtterance === "function" && !!synth;
  let utterance;
  let language;
  let featureId;
  let guide;
  let activeRepresentation = "figure";

  function setFigureView(showScene) {
    hud.dataset.observatoryView = showScene ? "scene" : "controls";
    view.textContent = COPY[language][showScene ? "controls" : "scene"];
    view.setAttribute("aria-expanded", String(!showScene));
  }

  function stopReading() {
    if (utterance) {
      utterance = null;
      synth.cancel();
    }
    listen.textContent = COPY[language].read;
  }

  function renderRepresentation(nextView, text = "") {
    activeRepresentation = nextView;
    for (const button of representationButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.view === nextView));
    }
    representationNote.textContent = text;
    representationNote.hidden = !text;
  }

  function requestRepresentation(view, translateOnly=false) {
    window.dispatchEvent(new CustomEvent("whynot:representation", { detail: { view, translateOnly } }));
  }

  function renderScene() {
    stopReading();
    status.hidden = true;
    guide = Object.hasOwn(guides, featureId) ? guides[featureId][language] : undefined;
    select.value = guide ? featureId : "";
    intro.hidden = !!guide;
    figure.hidden = !guide;
    representations.hidden = !guide;
    listen.hidden = !guide || !canRead;
    title.textContent = guide?.title || "";
    distinctive.textContent = guide?.distinctive || "";
    distinctive.parentElement.hidden = !guide?.distinctive;
    invitation.textContent = guide?.ask || "";
    invitation.parentElement.hidden = !guide?.ask;
    meaning.textContent = guide?.meaning || "";
    look.textContent = guide?.look || "";
  }

  function syncScene() {
    const nextFeature = document.body.dataset.featureId || "";
    if (nextFeature === featureId) return;
    featureId = nextFeature;
    setFigureView(Object.hasOwn(guides, featureId));
    renderScene();
    renderRepresentation("figure");
    if (guide) requestRepresentation("figure");
  }

  function updateLanguage(nextLanguage) {
    if (language === nextLanguage) return;
    language = nextLanguage;
    if(document.documentElement.lang !== language)document.documentElement.lang = language;
    const copy = demoCopy[language];
    const panelCopy = COPY[language];
    languageGroup.setAttribute("aria-label", panelCopy.language);
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    }
    for (const node of panel.querySelectorAll("[data-copy]")) {
      node.textContent = panelCopy[node.dataset.copy];
    }
    for (const node of panel.querySelectorAll("[data-demo-copy]")) {
      node.textContent = copy[node.dataset.demoCopy];
    }
    selectLabel.textContent = panelCopy.choose(features.length);
    const placeholder = new Option(panelCopy.placeholder, "");
    placeholder.disabled = true;
    select.replaceChildren(placeholder, ...features.map(({ id }) => new Option(guides[id][language].title, id)));
    setFigureView(hud.dataset.observatoryView === "scene");
    renderScene();
    if (guide) {
      renderRepresentation(activeRepresentation);
      requestRepresentation(activeRepresentation,true);
    }
  }

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
    if (!open) stopReading();
  }

  toggle.addEventListener("click", () => setOpen(drawer.hidden));
  view.addEventListener("click", () => {
    const showScene = hud.dataset.observatoryView !== "scene";
    setFigureView(showScene);
    if (showScene) setOpen(false);
  });
  select.addEventListener("change", () => {
    const chat = hud.querySelector(".wn-docked[open]");
    window.dispatchEvent(new CustomEvent("whynot:select", { detail: { id: select.value } }));
    if (chat) {
      setOpen(false);
      chat.querySelector("textarea").focus({ preventScroll: true });
    }
  });
  for (const button of representationButtons) {
    button.addEventListener("click", () => {
      if (!guide) return;
      stopReading();
      setFigureView(true);
      requestRepresentation(button.dataset.view);
    });
  }
  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      updateLanguage(button.dataset.language);
      try {
        localStorage.setItem(LANGUAGE_KEY, language);
      } catch {
        // The current view can use the selected language without browser storage.
      }
      const url = new URL(location.href);
      url.searchParams.set("lang", language);
      history.replaceState(history.state, "", url);
    });
  }
  new MutationObserver(() => {
    updateLanguage(/^en(?:-|$)/i.test(document.documentElement.lang) ? "en" : "es");
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (canRead) {
    synth.getVoices();
    listen.addEventListener("click", () => {
      status.hidden = true;
      if (utterance) {
        stopReading();
        return;
      }
      if (!guide) return;
      const voice = synth.getVoices().find((candidate) => candidate.localService && candidate.lang.toLowerCase().startsWith(language));
      const unavailable = () => {
        stopReading();
        status.textContent = COPY[language].voiceError;
        status.hidden = false;
      };
      if (!voice) {
        unavailable();
        return;
      }
      const copy = COPY[language];
      const text = [
        `${guide.title}.`,
        guide.distinctive,
        `${copy.meaning}. ${guide.meaning}`,
        `${copy.look}. ${guide.look}`,
        representationNote.textContent,
        guide.ask && `${copy.invitation}. ${guide.ask}`
      ].filter(Boolean).join(" ");
      const reading = new SpeechSynthesisUtterance(text);
      utterance = reading;
      reading.voice = voice;
      reading.lang = voice.lang;
      reading.onend = () => {
        if (utterance === reading) stopReading();
      };
      reading.onerror = () => {
        if (utterance === reading) unavailable();
      };
      listen.textContent = COPY[language].stop;
      synth.speak(reading);
    });
    window.addEventListener("whynot:assistant-open", stopReading);
    window.addEventListener("pagehide", stopReading);
  }

  window.addEventListener("whynot:scene", syncScene);
  window.addEventListener("whynot:representation-changed", ({ detail }) => {
    if (!guide || !representationButtons.some((button) => button.dataset.view === detail?.view)) return;
    renderRepresentation(detail.view, detail.text);
  });
  window.addEventListener("whynot:focus-figure", () => {
    if (drawer.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    setOpen(false);
    setFigureView(true);
  });
  updateLanguage(document.documentElement.lang);
  syncScene();
}
