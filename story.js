const COPY = {
  es: {
    voice: "Voz local no disponible. Podés seguir leyendo cada paso.",
    repeat: "Repetir audio",
    stop: "Detener voz",
    close: "Cerrar recorrido",
    next: "Continuar",
    line: "Volver a la recta",
    plane: "Mostrar el plano",
    cube: "Abrir el cubo de 7 primos",
    play: "Elegí un juego",
    ask: "Preguntá al asistente",
    steps: [
      {
        title: "Buscá el 97",
        text: "Los puntos de la recta están ordenados de menor a mayor. Si mirás el 97, ¿de cuál de estos números está más cerca?",
        choices: ["0", "50", "100"],
        correct: 2,
        hint: "Compará cuántos pasos hay del 97 a cada opción."
      },
      {
        title: "Elegí un cruce",
        text: "En el plano, las decenas van de izquierda a derecha y las unidades, de abajo arriba. ¿En qué cruce pondrías el 97?",
        choices: ["7 decenas y 9 unidades", "9 decenas y 7 unidades", "9 decenas y 9 unidades"],
        correct: 1,
        hint: "Fijate qué cifra indica los grupos de diez y cuál indica lo que sobra."
      },
      {
        title: "Ahí está el 97",
        text: "Mirá dónde quedó el 97. Nueve decenas son noventa, y con siete unidades llegás a noventa y siete. Cambió la regla para ubicarlo y el número sigue siendo el mismo."
      },
      {
        title: "De un plano a un cubo",
        text: "En el observatorio también podés mover letras hebreas entre grupos de cifras. Con tres movimientos que se pueden hacer por separado salen ocho números, uno por esquina de un cubo. Siete son primos."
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
    voice: "A local voice is unavailable. You can still read each step.",
    repeat: "Replay audio",
    stop: "Stop voice",
    close: "Close tour",
    next: "Continue",
    line: "Back to the number line",
    plane: "Show the grid",
    cube: "Open the cube of 7 primes",
    play: "Pick a game",
    ask: "Ask the assistant",
    steps: [
      {
        title: "Find 97",
        text: "The dots on the number line go from smallest to largest. Which of these numbers is closest to 97?",
        choices: ["0", "50", "100"],
        correct: 2,
        hint: "Compare how many steps it takes to get from 97 to each choice."
      },
      {
        title: "Pick a spot on the grid",
        text: "On the grid, tens go from left to right and ones go from bottom to top. Where would you put 97?",
        choices: ["7 tens and 9 ones", "9 tens and 7 ones", "9 tens and 9 ones"],
        correct: 1,
        hint: "Look at which digit counts the groups of ten and which counts the ones left over."
      },
      {
        title: "There’s 97",
        text: "Look at where 97 landed. Nine tens make ninety, and adding seven ones gives ninety-seven. It’s the same number, placed by a different rule."
      },
      {
        title: "From a grid to a cube",
        text: "In the observatory, you can also move Hebrew letters between groups of digits. Three moves you can make independently give eight numbers, one at each corner of a cube. Seven of them are prime."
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

function currentLanguage() {
  return /^en(?:-|$)/i.test(document.documentElement.lang) ? "en" : "es";
}

function plot97(unfolded) {
  window.dispatchEvent(new CustomEvent("whynot:plot", { detail: { number: 97, unfolded } }));
}

export function installStory(root) {
  const opener = root.querySelector("[data-listen-tour]");
  const mount = root.querySelector("#tourMount");
  const figure = root.querySelector(".mh-lab-figure");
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

  function sayStep() {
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
    const text = copy.steps[index];
    const reading = new window.SpeechSynthesisUtterance(`${text.title}. ${text.text}`);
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
    };
    utterance = reading;
    stop.disabled = false;
    synthesis.speak(reading);
  }

  function stepActions(step, copy) {
    if (step.choices) {
      return `<div class="wn-story-choices" role="group" aria-labelledby="wn-story-text">
        ${step.choices.map((choice, i) => `<button type="button" data-story-choice="${i}">${choice}</button>`).join("")}
      </div>`;
    }
    if (index === 2) {
      return `<div class="wn-story-actions">
        <button type="button" data-story-next>${copy.next}</button>
        <button type="button" data-story-view="line">${copy.line}</button>
        <button type="button" data-story-view="plane">${copy.plane}</button>
      </div>`;
    }
    if (index === 3) {
      return `<div class="wn-story-actions">
        <button type="button" data-story-next>${copy.next}</button>
        <a href="${featureLink("broken_cube_47")}">${copy.cube}</a>
      </div>`;
    }
    return `<div class="wn-story-actions">
      <button type="button" data-assistant="juego">${copy.play}</button>
      <button type="button" data-assistant>${copy.ask}</button>
    </div>`;
  }

  function renderStep() {
    const copy = COPY[language];
    const step = copy.steps[index];
    mount.innerHTML = `
      <section class="wn-home-story" aria-labelledby="wn-story-title">
        <h2 id="wn-story-title" tabindex="-1">${step.title}</h2>
        <p id="wn-story-text">${step.text}</p>
        ${stepActions(step, copy)}
        <p class="wn-story-hint" role="status"></p>
        <div class="wn-story-tools">
          <button type="button" data-story-repeat>${copy.repeat}</button>
          <button type="button" data-story-stop${readSteps ? "" : " disabled"}>${copy.stop}</button>
          <button type="button" data-story-close>${copy.close}</button>
        </div>
        <p class="wn-story-voice" role="status"></p>
      </section>`;
  }

  function showStep(nextIndex) {
    stopSpeech();
    index = nextIndex;
    renderStep();
    mount.querySelector("#wn-story-title").focus({ preventScroll: true });
    figure.scrollIntoView({ block: "start" });
    if (readSteps) sayStep();
  }

  function closeTour() {
    pauseNarration();
    mount.hidden = true;
    opener.setAttribute("aria-expanded", "false");
    opener.focus();
  }

  opener.addEventListener("click", () => {
    if (!mount.hidden) {
      closeTour();
      return;
    }
    readSteps = true;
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
      sayStep();
    } else if (button.hasAttribute("data-story-next")) {
      showStep(index + 1);
    } else if (button.hasAttribute("data-story-view")) {
      plot97(button.dataset.storyView === "plane");
      figure.scrollIntoView({ block: "start" });
    } else if (button.hasAttribute("data-story-choice")) {
      const step = COPY[language].steps[index];
      if (Number(button.dataset.storyChoice) !== step.correct) {
        mount.querySelector(".wn-story-hint").textContent = step.hint;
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
  renderResults();
}
