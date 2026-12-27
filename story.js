const COPY = {
  es: {
    tour: "La visita del 97",
    progress: (step, total) => `Paso ${step} de ${total}`,
    voice: "Voz local no disponible. Podés seguir leyendo cada paso.",
    repeat: "Repetir audio",
    stop: "Detener voz",
    close: "Cerrar recorrido",
    toCube: "Seguir al cubo",
    toGames: "Seguir a los juegos",
    compare: "Vista de la gráfica",
    line: "Recta",
    plane: "Plano",
    cube: "Explorar el cubo",
    primeCount: "7 de 8 vértices son primos",
    prime: "Primo",
    composite: "Compuesto",
    cubeDescription: primes => `Cubo de ocho vértices. Los primos son ${primes}. El vértice compuesto, 713131, es 47 por 15173.`,
    cubeSummary: "Siete vértices son primos. El único compuesto es 713131, que es 47 por 15173.",
    options: "Opciones",
    tryAgain: "Probá otra vez.",
    play: "Elegí un juego",
    ask: "Preguntá al asistente",
    steps: [
      {
        title: "Buscá el 97",
        text: "Los puntos de la recta están ordenados de menor a mayor. Si mirás el 97, ¿de cuál de estos números está más cerca?",
        choices: ["0", "50", "100"],
        correct: 2,
        hint: "Compará cuántos pasos hay del 97 a cada opción.",
        solved: "¡Exacto! Al 97 le faltan 3 pasos para llegar al 100."
      },
      {
        title: "Elegí un cruce",
        text: "En el plano, las decenas van de izquierda a derecha y las unidades, de abajo arriba. ¿En qué cruce pondrías el 97?",
        choices: ["7 decenas y 9 unidades", "9 decenas y 7 unidades", "9 decenas y 9 unidades"],
        correct: 1,
        hint: "Fijate qué cifra indica los grupos de diez y cuál indica lo que sobra.",
        solved: "¡Bien! Nueve decenas y siete unidades."
      },
      {
        title: "Ahí está el 97",
        text: "El 97 cae en el cruce del 9 horizontal y el 7 vertical. Cambiamos la forma de ubicar el número. Probá las dos vistas."
      },
      {
        title: "De un plano a un cubo",
        text: "En el observatorio, tres intercambios independientes de letras hebreas dan ocho números. Cada arista del cubo representa un intercambio."
      },
      {
        title: "Elegí qué explorar",
        text: "Usamos IA para probar ideas, escribir programas de búsqueda y revisar las cuentas. Los resultados de abajo se pueden volver a calcular. Ahora podés probar un juego o hacerle al asistente tu propia pregunta."
      }
    ],
    resultsTitle: "¿Y si probamos con más movimientos?",
    resultsIntro: "La pregunta empezó en la recta. ¿Qué patrones aparecen al cambiar cómo vemos los números? Probamos mover las mismas letras hebreas entre grupos de cifras. Con ayuda de IA exploramos reglas, escribimos programas para recorrer combinaciones y revisamos los cálculos. Estos son cuatro ejemplos que podés volver a comprobar.",
    results: [
      ["16 de 16 · Un hipercubo lleno", "Cuatro movimientos con las mismas diez letras. Las dieciséis esquinas son primos."],
      ["25 de 32 · Hasta doce cifras", "Con cinco movimientos hay treinta y dos esquinas. En este ejemplo compacto, veinticinco son primos."],
      ["26 de 32 · Con números más largos", "Con números más largos encontramos otro ejemplo de cinco movimientos. Veintiséis esquinas son primos y seis son compuestas."],
      ["Cuatro cuartetos · Dieciséis primos", "La misma regla produce cuatro grupos a la vez. En cada grupo, los números que terminan en 1, 3, 7 y 9 son primos."]
    ]
  },
  en: {
    tour: "The 97 tour",
    progress: (step, total) => `Step ${step} of ${total}`,
    voice: "A local voice is unavailable. You can still read each step.",
    repeat: "Replay audio",
    stop: "Stop voice",
    close: "Close tour",
    toCube: "Continue to the cube",
    toGames: "Continue to the games",
    compare: "Plot view",
    line: "Line",
    plane: "Grid",
    cube: "Explore the cube",
    primeCount: "7 of 8 vertices are prime",
    prime: "Prime",
    composite: "Composite",
    cubeDescription: primes => `Cube with eight vertices. The primes are ${primes}. The composite vertex, 713131, is 47 times 15173.`,
    cubeSummary: "Seven vertices are prime. The only composite is 713131, which is 47 times 15173.",
    options: "Options",
    tryAgain: "Try again.",
    play: "Pick a game",
    ask: "Ask the assistant",
    steps: [
      {
        title: "Find 97",
        text: "The dots on the number line go from smallest to largest. Which of these numbers is closest to 97?",
        choices: ["0", "50", "100"],
        correct: 2,
        hint: "Compare how many steps it takes to get from 97 to each choice.",
        solved: "Exactly! It takes 3 steps to go from 97 to 100."
      },
      {
        title: "Pick a spot on the grid",
        text: "On the grid, tens go from left to right and ones go from bottom to top. Where would you put 97?",
        choices: ["7 tens and 9 ones", "9 tens and 7 ones", "9 tens and 9 ones"],
        correct: 1,
        hint: "Look at which digit counts the groups of ten and which counts the ones left over.",
        solved: "That’s right! Nine tens and seven ones."
      },
      {
        title: "There’s 97",
        text: "97 sits where 9 across meets 7 up. We’ve changed how we place the number. Try both views."
      },
      {
        title: "From a grid to a cube",
        text: "In the observatory, three independent swaps of Hebrew letters give eight numbers. Each edge of the cube represents one swap."
      },
      {
        title: "Choose what to explore",
        text: "We used AI to try out ideas, write search programs, and review the calculations. You can check the results below. Now try a game or ask the assistant a question of your own."
      }
    ],
    resultsTitle: "What if we try more moves?",
    resultsIntro: "We started with a question about the number line. What patterns show up when we look at the same numbers differently? We tried moving the same Hebrew letters between groups of digits. AI helped us explore rules, write programs to try combinations, and review the calculations. Here are four examples you can check for yourself.",
    results: [
      ["16 out of 16 · A full hypercube", "Four moves with the same ten letters. All sixteen corners are prime."],
      ["25 out of 32 · Up to twelve digits", "Five moves give thirty-two corners. In this compact example, twenty-five are prime."],
      ["26 out of 32 · With longer numbers", "Longer numbers gave us another example with five moves. Twenty-six corners are prime and six are composite."],
      ["Four quartets · Sixteen primes", "The same rule gives four groups at once. In each group, the numbers ending in 1, 3, 7, and 9 are all prime."]
    ]
  }
};

const RESULTS = [
  ["mostrar_16", "hypercube_4d_823251199"],
  ["mostrar_25", "penteract_5d_12d_25_32"],
  ["mostrar_26", "penteract_5d_26_32"],
  ["mostrar_cuartetos", "sixteen_primes_3letters"]
];

// Vertices of broken_cube_47 in discoveries.json, in order around each face.
const CUBE_VERTICES = [
  [111733, 58, 60, "left"], [113731, 158, 60, "right"],
  [133711, 158, 130, "right"], [131713, 58, 130, "left"],
  [711133, 102, 21, "left"], [713131, 202, 21, "right"],
  [733111, 202, 91, "right"], [731113, 102, 91, "left"]
];
const CUBE_EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6],
  [6, 7, true], [7, 4, true], [0, 4], [1, 5], [2, 6], [3, 7, true]];
const CUBE_WIDTH = 260;
const CUBE_HEIGHT = 148;

function cubeDiagram(copy) {
  const primes = CUBE_VERTICES.map(([number]) => number).filter(number => number !== 713131);
  const position = (x, y) => `--x:${(x / CUBE_WIDTH) * 100}%;--y:${(y / CUBE_HEIGHT) * 100}%`;
  return `<figure class="wn-story-cube" aria-labelledby="wn-story-cube-caption">
    <figcaption id="wn-story-cube-caption">${copy.primeCount}</figcaption>
    <div class="wn-story-cube-diagram" role="img" aria-label="${copy.cubeDescription(primes.join(", "))}">
      ${CUBE_EDGES.map(([a, b, hidden]) => {
        const [, x, y] = CUBE_VERTICES[a];
        const [, endX, endY] = CUBE_VERTICES[b];
        const length = Math.hypot(endX - x, endY - y) / CUBE_WIDTH * 100;
        const angle = Math.atan2(endY - y, endX - x);
        return `<span aria-hidden="true" class="wn-story-cube-edge${hidden ? " is-behind" : ""}" style="${position(x, y)};--length:${length}%;--angle:${angle}rad"></span>`;
      }).join("")}
      ${CUBE_VERTICES.map(([number, x, y, side]) => `
        <span aria-hidden="true" class="wn-story-cube-vertex${number === 713131 ? " is-composite" : ""}" data-label-side="${side}" style="${position(x, y)}">
          <span class="wn-story-cube-number">${number}</span>
        </span>`).join("")}
    </div>
    <div class="wn-story-cube-legend" aria-hidden="true">
      <span><i></i>${copy.prime}</span>
      <span><i class="is-composite"></i>${copy.composite}</span>
      <span class="wn-story-cube-factor">713131 = 47 × 15173</span>
    </div>
  </figure>`;
}

function currentLanguage() {
  return /^en(?:-|$)/i.test(document.documentElement.lang) ? "en" : "es";
}

export function installStory(root) {
  const opener = root.querySelector("[data-listen-tour]");
  const mount = root.querySelector("#tourMount");
  const figure = root.querySelector(".mh-lab-figure");
  const lab = figure?.parentElement;
  const ways = root.querySelector(".mh-ways")?.closest("section");
  if (!opener || !mount || !figure || !ways || root.querySelector("#logros")) return;

  figure.after(mount);
  mount.hidden = true;
  opener.setAttribute("aria-expanded", "false");
  const results = document.createElement("section");
  results.id = "logros";
  results.className = "mh-section wn-story-results";
  results.setAttribute("aria-labelledby", "wn-story-results-title");
  ways.after(results);

  const synthesis = window.speechSynthesis;
  synthesis?.getVoices();
  let language = currentLanguage();
  let index = 0;
  let readSteps = false;
  let utterance = null;
  let isUnfolded = false;
  let attemptedChoice = null;
  let tourPlot = null;

  function plot97(unfolded) {
    isUnfolded = unfolded;
    tourPlot = new CustomEvent("whynot:plot", { detail: { number: 97, unfolded } });
    window.dispatchEvent(tourPlot);
  }

  function featureLink(feature) {
    return `./?feat=${feature}&amp;lang=${language}`;
  }

  function renderResults() {
    const copy = COPY[language];
    results.innerHTML = `
      <h2 id="wn-story-results-title">${copy.resultsTitle}</h2>
      <p>${copy.resultsIntro}</p>
      <ul class="wn-story-results-list">
        ${RESULTS.map(([key, feature], slot) => `
          <li><a href="${featureLink(feature)}" data-result="${key}">
            <strong>${copy.results[slot][0]}</strong>
            <span>${copy.results[slot][1]}</span>
          </a></li>`).join("")}
      </ul>`;
  }

  function stopSpeech() {
    if (!utterance) return;
    utterance = null;
    synthesis.cancel();
  }

  function pauseNarration() {
    readSteps = false;
    stopSpeech();
    mount.querySelector("[data-story-stop]")?.setAttribute("disabled", "");
  }

  function stepNarration() {
    const copy = COPY[language];
    const step = copy.steps[index];
    return [copy.progress(index + 1, copy.steps.length) + ".", copy.steps[index - 1]?.solved,
      step.title + ".", step.text, step.choices && `${copy.options}. ${step.choices.join(". ")}.`,
      index === 3 && copy.cubeSummary
    ].filter(Boolean).join(" ");
  }

  function speak(message) {
    stopSpeech();
    const status = mount.querySelector(".wn-story-voice");
    const stop = mount.querySelector("[data-story-stop]");
    const copy = COPY[language];
    status.textContent = "";
    const preferred = language === "en" ? "en-US" : "es-AR";
    const local = synthesis?.getVoices().filter(voice => voice.localService) || [];
    const voice = local.find(item => item.lang === preferred)
      || local.find(item => item.lang.split(/[-_]/)[0].toLowerCase() === language);
    if (!voice || typeof window.SpeechSynthesisUtterance !== "function") {
      status.textContent = copy.voice;
      stop.disabled = true;
      return;
    }
    const reading = new window.SpeechSynthesisUtterance(message);
    reading.voice = voice;
    reading.lang = voice.lang;
    reading.rate = 0.96;
    reading.onend = () => {
      if (utterance === reading) utterance = null;
    };
    reading.onerror = () => {
      if (utterance !== reading) return;
      utterance = null;
      status.textContent = copy.voice;
      stop.disabled = true;
    };
    utterance = reading;
    stop.disabled = false;
    synthesis.speak(reading);
  }

  function stepActions(step, copy) {
    if (step.choices) {
      return `<div class="wn-story-choices" data-choice-kind="${index === 0 ? "number" : "position"}" role="group" aria-labelledby="wn-story-text">
        ${step.choices.map((choice, i) => `<button type="button" data-story-choice="${i}"${i === attemptedChoice ? ' data-tried aria-describedby="wn-story-feedback"' : ""}>${choice}</button>`).join("")}
      </div>
      <p id="wn-story-feedback" class="wn-story-hint" role="status">${attemptedChoice === null ? "" : retryMessage()}</p>`;
    }
    const arrow = `<span aria-hidden="true">→</span>`;
    if (index === 2) return `<div class="wn-story-actions">
      <div class="wn-story-views" role="group" aria-label="${copy.compare}">
        <button type="button" data-story-view="line" aria-pressed="${!isUnfolded}">${copy.line}</button>
        <button type="button" data-story-view="plane" aria-pressed="${isUnfolded}">${copy.plane}</button>
      </div>
      <button type="button" data-story-next class="wn-story-primary">${copy.toCube}${arrow}</button>
    </div>`;
    if (index === 3) {
      return `<div class="wn-story-actions">
        <button type="button" data-story-next class="wn-story-primary">${copy.toGames}${arrow}</button>
        <a href="${featureLink("broken_cube_47")}">${copy.cube}<span aria-hidden="true">↗</span></a>
      </div>`;
    }
    return `<div class="wn-story-actions">
      <button type="button" data-assistant="juego" class="wn-story-primary">${copy.play}${arrow}</button>
      <button type="button" data-assistant>${copy.ask}</button>
    </div>`;
  }

  function retryMessage() {
    const copy = COPY[language];
    const step = copy.steps[index];
    return `${step.choices[attemptedChoice]}. ${copy.tryAgain} ${step.hint}`;
  }

  function renderStep() {
    const copy = COPY[language];
    const step = copy.steps[index];
    const previousAnswer = copy.steps[index - 1]?.solved;
    const usesPlot = index === 0 || index === 2;
    // Keep the same canvas and UI state when moving the plot between the tour and the page.
    mount.before(figure);
    mount.innerHTML = `
      <section class="wn-home-story" aria-labelledby="wn-story-title">
        <header class="wn-story-header">
          <div class="wn-story-progress">
            <div class="wn-story-progress-label"><strong>${copy.tour}</strong><span id="wn-story-step">${copy.progress(index + 1, copy.steps.length)}</span></div>
            <div class="wn-story-progress-track" aria-hidden="true">${copy.steps.map((_, i) => `<span${i === index ? ' class="is-current"' : i < index ? ' class="is-done"' : ""}></span>`).join("")}</div>
          </div>
          <button type="button" data-story-close aria-label="${copy.close}" title="${copy.close}"><span aria-hidden="true">×</span></button>
        </header>
        <div class="wn-story-stage">
          ${previousAnswer ? `<p id="wn-story-success" class="wn-story-correct"><span aria-hidden="true">✓</span>${previousAnswer}</p>` : ""}
          <h2 id="wn-story-title" tabindex="-1" aria-describedby="wn-story-step${previousAnswer ? " wn-story-success" : ""}">${step.title}</h2>
          <p id="wn-story-text">${step.text}</p>
          ${usesPlot ? '<div class="wn-story-plot-slot"></div>' : ""}
          ${index === 3 ? cubeDiagram(copy) : ""}
          ${stepActions(step, copy)}
        </div>
        <footer class="wn-story-footer">
          <div class="wn-story-tools">
            <button type="button" data-story-repeat><span aria-hidden="true">↻</span>${copy.repeat}</button>
            <button type="button" data-story-stop${readSteps ? "" : " disabled"}><span aria-hidden="true">■</span>${copy.stop}</button>
          </div>
          <p class="wn-story-voice" role="status"></p>
        </footer>
      </section>`;
    figure.hidden = !usesPlot;
    if (usesPlot) mount.querySelector(".wn-story-plot-slot").append(figure);
  }

  function showStep(nextIndex) {
    stopSpeech();
    index = nextIndex;
    attemptedChoice = null;
    renderStep();
    mount.querySelector("#wn-story-title").focus({ preventScroll: true });
    const bounds = mount.getBoundingClientRect();
    if (bounds.top < 8 || bounds.bottom > window.innerHeight) mount.scrollIntoView({ block: "start" });
    if (readSteps) speak(stepNarration());
  }

  function closeTour(restoreFocus = true) {
    pauseNarration();
    mount.before(figure);
    figure.hidden = false;
    delete lab.dataset.storyActive;
    mount.replaceChildren();
    mount.hidden = true;
    opener.setAttribute("aria-expanded", "false");
    if (restoreFocus) opener.focus();
  }

  opener.addEventListener("click", () => {
    if (!mount.hidden) {
      closeTour();
      return;
    }
    readSteps = true;
    lab.dataset.storyActive = "";
    mount.hidden = false;
    opener.setAttribute("aria-expanded", "true");
    plot97(false);
    showStep(0);
  });

  mount.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-story-close")) {
      closeTour();
    } else if (button.hasAttribute("data-story-stop")) {
      pauseNarration();
      mount.querySelector("[data-story-repeat]").focus({ preventScroll: true });
    } else if (button.hasAttribute("data-story-repeat")) {
      readSteps = true;
      speak(attemptedChoice === null ? stepNarration() : `${stepNarration()} ${retryMessage()}`);
    } else if (button.hasAttribute("data-story-next")) {
      showStep(index + 1);
    } else if (button.hasAttribute("data-story-view")) {
      plot97(button.dataset.storyView === "plane");
      for (const view of mount.querySelectorAll("[data-story-view]")) {
        view.setAttribute("aria-pressed", String(view === button));
      }
      figure.scrollIntoView({ block: "nearest" });
    } else if (button.hasAttribute("data-story-choice")) {
      const step = COPY[language].steps[index];
      const choice = Number(button.dataset.storyChoice);
      if (choice !== step.correct) {
        attemptedChoice = choice;
        for (const tried of mount.querySelectorAll("[data-story-choice][data-tried]")) {
          tried.removeAttribute("data-tried");
          tried.removeAttribute("aria-describedby");
        }
        button.setAttribute("data-tried", "");
        button.setAttribute("aria-describedby", "wn-story-feedback");
        const feedback = retryMessage();
        mount.querySelector(".wn-story-hint").textContent = feedback;
        if (readSteps) speak(feedback);
        return;
      }
      if (index === 1) plot97(true);
      showStep(index + 1);
    }
  });

  mount.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeTour();
  });

  new MutationObserver(() => {
    const nextLanguage = currentLanguage();
    if (nextLanguage === language) return;
    pauseNarration();
    language = nextLanguage;
    renderResults();
    if (!mount.hidden) renderStep();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  window.addEventListener("whynot:assistant-open", pauseNarration);
  window.addEventListener("whynot:assistant-speak", pauseNarration);
  window.addEventListener("whynot:plot", (event) => {
    if (!mount.hidden && event !== tourPlot) closeTour(false);
  });
  renderResults();
}
