const COPY = {
  es: {
    title: "whyNot · Los primos, fuera de la recta",
    language: "Idioma",
    field: "Matemática recreativa",
    curious: "¿Qué otra pregunta sobre números te gustaría investigar?",
    propose: "Dejar una pregunta",
    listen: "Escuchar y jugar",
    headlineFirst: "Los primos,",
    headlineLast: "fuera de la recta",
    intro: "En la recta, el 97 queda entre el 96 y el 98. ¿Qué ves si usás el 9 y el 7 como coordenadas? A eso le llamamos desaplanar la recta.",
    observatory: "Abrir el observatorio",
    assistant: "Preguntá o jugá",
    count: "25 primos menores que 100",
    line: "Recta numérica",
    unfolded: "Decenas y unidades",
    lineDescription: "Los 25 primos menores que 100 están ordenados por su valor.",
    unfoldedDescription: "Los mismos 25 primos se ubican por sus cifras.",
    lineCaption: "se ubica en la recta por su valor.",
    unfoldedCaption: (tens, ones) => `queda en el cruce de ${tens} ${tens === 1 ? "decena" : "decenas"} y ${ones} ${ones === 1 ? "unidad" : "unidades"}.`,
    isPrime: "Es primo",
    isNotPrime: "No es primo",
    hollowMarker: "El círculo hueco marca el número destacado.",
    followHelp: "Tocá un punto o elegí un número.",
    numberLabel: "Número",
    highlight: "Marcar",
    reset: "Volver al 97",
    unfold: "Desaplanar la recta",
    flatten: "Volver a la recta",
    tens: "Decenas",
    ones: "Unidades",
    value: "Valor del número",
    aboutTitle: "¿Qué es la matemática recreativa?",
    aboutText: "Es jugar con ideas matemáticas para descubrir patrones. Acá jugamos con números primos, que son enteros mayores que 1 y solo se dividen exactamente por 1 y por sí mismos.",
    waysTitle: "Tres maneras de ver los primos",
    waysIntro: "Seguí al 97 en las distintas vistas del observatorio.",
    cubeTitle: "Cubo de cifras",
    cubeText: "Con hasta tres cifras, las centenas agregan una tercera dirección. El 97 queda en 0 centenas, 9 decenas y 7 unidades.",
    sheetsTitle: "9 hojas",
    sheetsText: "Sumá las cifras hasta quedarte con una sola. En 97, 9 + 7 da 16 y 1 + 6 da 7. Cae en la hoja 7.",
    columnsTitle: "22 columnas",
    columnsText: "En guematría, cada letra hebrea tiene un valor. Para escribir 97 alcanza con dos letras, {tsadi} (90) y {zayin} (7), así que va al piso 2.",
    examplesTitle: "Probá un ejemplo",
    numberTitle: "Seguí al primo 97",
    numberText: "Explorá cómo se escribe en letras hebreas y qué números están relacionados.",
    sumsJump: "Jugá con las 22 letras",
    sumsTitle: "Dos sumas sin letras en común",
    sumsIntro: "En guematría, cada letra hebrea vale un número. El desafío es llegar al mismo total con dos sumas de igual largo que no compartan ninguna letra.",
    sumsRead: "Leer las dos demostraciones",
    exampleTitle: "Un cubo con siete primos",
    exampleText: "Tres intercambios de letras dan ocho números, uno por esquina. Siete son primos.",
    gamesTitle: "Elegí un juego",
    gamesText: "Probá un desafío de números con el asistente.",
    papers: "Publicaciones",
    hypercube: "Hipercubo 4D",
    square: "Cuadrados mágicos",
    arbitrary: "Dimensión arbitraria",
    disjoint: "Sumas disjuntas",
    primeHistory: "Verificar primos con FLINT",
    jumpTitle: "Cómo verificamos un primo de 5.000 cifras",
    jumpText: "403, 803 y 1.203 comparten la columna guímel. Al verificar los primos grandes que ya encontramos, FLINT hizo las mismas cuentas de Pocklington unas 21 veces más rápido."
  },
  en: {
    title: "whyNot · Primes beyond the number line",
    language: "Language",
    field: "Recreational mathematics",
    curious: "What else about numbers would you like to investigate?",
    propose: "Suggest a question",
    listen: "Listen and play",
    headlineFirst: "Primes beyond",
    headlineLast: "the number line",
    intro: "On the number line, 97 sits between 96 and 98. What happens if you use 9 and 7 as coordinates? We call this unfolding the number line.",
    observatory: "Open the observatory",
    assistant: "Ask or play",
    count: "25 primes below 100",
    line: "Number line",
    unfolded: "Tens and ones",
    lineDescription: "The 25 primes below 100 are arranged by value.",
    unfoldedDescription: "The same 25 primes are placed by their digits.",
    lineCaption: "is placed by its value on the number line.",
    unfoldedCaption: (tens, ones) => `sits where ${tens} ${tens === 1 ? "ten" : "tens"} and ${ones} ${ones === 1 ? "one" : "ones"} meet.`,
    isPrime: "Prime",
    isNotPrime: "Not prime",
    hollowMarker: "The hollow circle marks the highlighted number.",
    followHelp: "Tap a point or choose a number.",
    numberLabel: "Number",
    highlight: "Highlight",
    reset: "Reset to 97",
    unfold: "Unfold the number line",
    flatten: "Back to the number line",
    tens: "Tens",
    ones: "Ones",
    value: "Number value",
    aboutTitle: "What is recreational mathematics?",
    aboutText: "It means playing with mathematical ideas to discover patterns. Here, we play with prime numbers, which are whole numbers greater than 1 that divide evenly only by 1 and themselves.",
    waysTitle: "Three ways to look at primes",
    waysIntro: "Follow 97 through the observatory’s different views.",
    cubeTitle: "Digit cube",
    cubeText: "For numbers up to three digits, the hundreds add a third direction. The number 97 sits at 0 hundreds, 9 tens and 7 ones.",
    sheetsTitle: "9 sheets",
    sheetsText: "Add the digits until you get a single digit. For 97, 9 + 7 gives 16 and 1 + 6 gives 7. It lands on sheet 7.",
    columnsTitle: "22 columns",
    columnsText: "In gematria, Hebrew letters have numerical values. It takes two letters to write 97, {tsadi} (90) and {zayin} (7), so it sits on floor 2.",
    examplesTitle: "Try an example",
    numberTitle: "Follow the prime 97",
    numberText: "Explore how it’s written in Hebrew letters and see which numbers are related.",
    sumsJump: "Play with the 22 letters",
    sumsTitle: "Two sums that share no letters",
    sumsIntro: "In gematria, each Hebrew letter has a numerical value. Can you reach the same total in two sums with the same number of letters, without sharing any letters between them?",
    sumsRead: "Read both proofs",
    exampleTitle: "A cube with seven primes",
    exampleText: "Three letter swaps give eight numbers, one at each corner. Seven of them are prime.",
    gamesTitle: "Pick a game",
    gamesText: "Try a number challenge with the assistant.",
    papers: "Publications",
    hypercube: "4D hypercube",
    square: "Magic squares",
    arbitrary: "Arbitrary dimension",
    disjoint: "Disjoint sums",
    primeHistory: "Checking prime certificates with FLINT",
    jumpTitle: "How we verify a 5,000-digit prime",
    jumpText: "403, 803 and 1,203 share the gimel column. For primes we had already found, FLINT ran the same Pocklington checks about 21 times faster."
  }
};

const LANGUAGE_KEY = "whynot.home.language";
const DEFAULT_NUMBER = 97;
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

const HOME = `
  <div class="mh-shell">
    <header class="mh-bar">
      <div class="mh-brand"><span class="mh-mark" aria-hidden="true">א׳</span>whyNot</div>
      <div class="mh-bar-actions">
        <button type="button" class="mh-tour" data-listen-tour data-mh-text="listen" aria-controls="tourMount"></button>
        <div class="mh-languages" role="group">
          <button type="button" data-mh-lang="es" lang="es" aria-label="Español">ES</button>
          <button type="button" data-mh-lang="en" lang="en" aria-label="English">EN</button>
        </div>
      </div>
    </header>
    <div id="tourMount"></div>

    <div class="mh-hero">
      <div class="mh-intro">
        <span class="mh-field" data-mh-text="field"></span>
        <h1><span data-mh-text="headlineFirst"></span> <span data-mh-text="headlineLast"></span></h1>
        <p data-mh-text="intro"></p>
      </div>

      <div class="mh-lab">
        <figure class="mh-lab-figure" aria-labelledby="mh-view-title">
          <header class="mh-lab-header">
            <h2 id="mh-view-title"></h2>
            <span class="mh-count" data-mh-text="count"></span>
          </header>
          <canvas id="mh-prime-plot" class="mh-plot" role="img"></canvas>
          <figcaption class="mh-caption" aria-live="polite" aria-atomic="true">
            <strong class="mh-highlighted"></strong> <span class="mh-position"></span>
            <span class="mh-kind"></span>
          </figcaption>
        </figure>
        <button type="button" class="mh-unfold" aria-controls="mh-prime-plot">
          <span></span><span class="mh-arrow" aria-hidden="true"></span>
        </button>
        <form class="mh-follow" aria-controls="mh-prime-plot">
          <p data-mh-text="followHelp"></p>
          <div class="mh-follow-fields">
            <label><span data-mh-text="numberLabel"></span><input type="number" name="number" min="0" max="99" step="1" inputmode="numeric" required></label>
            <button type="submit" data-mh-text="highlight"></button>
            <button type="button" class="mh-reset" data-mh-text="reset"></button>
          </div>
        </form>
      </div>

      <div class="mh-enter">
        <a class="mh-open" href="./?demo=1"><span data-mh-text="observatory"></span><span class="mh-arrow" aria-hidden="true">→</span></a>
        <button type="button" class="mh-assistant" data-assistant data-mh-text="assistant"></button>
        <a class="mh-jump" href="#sumas"><span data-mh-text="sumsJump"></span><span aria-hidden="true">↓</span></a>
      </div>
    </div>

    <section class="mh-about" aria-labelledby="mh-about-title">
      <h2 id="mh-about-title" data-mh-text="aboutTitle"></h2>
      <p data-mh-text="aboutText"></p>
    </section>

    <section class="mh-section mh-sums" id="sumas" aria-labelledby="mh-sums-title">
      <h2 id="mh-sums-title" data-mh-text="sumsTitle"></h2>
      <p data-mh-text="sumsIntro"></p>
      <div id="mh-sums-game"></div>
      <a class="mh-sums-read" data-mh-paper="sumas-disjuntas"><span data-mh-text="sumsRead"></span> <span aria-hidden="true">→</span></a>
    </section>

    <section class="mh-section" aria-labelledby="mh-ways-title">
      <h2 id="mh-ways-title" data-mh-text="waysTitle"></h2>
      <p data-mh-text="waysIntro"></p>
      <ul class="mh-ways">
        <li><h3 data-mh-text="cubeTitle"></h3><div class="mh-formula">97 → (0, 9, 7)</div><p data-mh-text="cubeText"></p></li>
        <li><h3 data-mh-text="sheetsTitle"></h3><div class="mh-formula">97 → 16 → 7</div><p data-mh-text="sheetsText"></p></li>
        <li><h3 data-mh-text="columnsTitle"></h3><div class="mh-formula"><bdi lang="he" dir="rtl">צז</bdi> = 90 + 7</div><p data-mh-text="columnsText"></p></li>
      </ul>
    </section>

    <section class="mh-section" aria-labelledby="mh-examples-title">
      <h2 id="mh-examples-title" data-mh-text="examplesTitle"></h2>
      <div class="mh-examples">
        <a href="./?q=97">
          <strong><span data-mh-text="numberTitle"></span><span aria-hidden="true">→</span></strong>
          <span data-mh-text="numberText"></span>
        </a>
        <a href="./?feat=broken_cube_47">
          <strong><span data-mh-text="exampleTitle"></span><span aria-hidden="true">→</span></strong>
          <span data-mh-text="exampleText"></span>
        </a>
        <a data-mh-paper="investigacion/guimel/historia-160">
          <strong><span data-mh-text="jumpTitle"></span><span aria-hidden="true">→</span></strong>
          <span data-mh-text="jumpText"></span>
        </a>
        <button type="button" data-assistant="juego">
          <strong><span data-mh-text="gamesTitle"></span><span aria-hidden="true">→</span></strong>
          <span data-mh-text="gamesText"></span>
        </button>
      </div>
    </section>

    <section class="mh-research">
      <strong data-mh-text="curious"></strong>
      <button type="button" data-assistant="idea" data-mh-text="propose"></button>
    </section>
    <footer class="mh-footer">
      <nav aria-labelledby="mh-papers-title">
        <h2 id="mh-papers-title" data-mh-text="papers"></h2>
        <div>
          <a data-mh-paper="hipercubo" data-mh-text="hypercube"></a>
          <a data-mh-paper="cuadrado-magico" data-mh-text="square"></a>
          <a data-mh-paper="dimension-arbitraria" data-mh-text="arbitrary"></a>
          <a data-mh-paper="sumas-disjuntas" data-mh-text="disjoint"></a>
          <a data-mh-paper="investigacion/guimel/historia-160" data-mh-text="primeHistory"></a>
        </div>
      </nav>
    </footer>
  </div>`;

export function initialLanguage() {
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (requested === "es" || requested === "en") return requested;
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === "es" || saved === "en") return saved;
  } catch {
    // The language switch still works when browser storage is unavailable.
  }
  return /^en(?:-|$)/i.test(navigator.language) ? "en" : "es";
}

function setCopy(node, copy) {
  const chunks = copy.split(/(\{tsadi\}|\{zayin\})/);
  const hebrew = { "{tsadi}": "צ", "{zayin}": "ז" };
  node.replaceChildren(...chunks.map((chunk) => {
    if (!hebrew[chunk]) return chunk;
    const letter = document.createElement("bdi");
    letter.lang = "he";
    letter.dir = "rtl";
    letter.textContent = hebrew[chunk];
    return letter;
  }));
}

function plotGeometry(canvas, progress) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const left = width < 340 ? 31 : 40;
  const right = width - 24;
  const top = 34;
  const bottom = height - 43;
  const lineY = Math.round((top + bottom) / 2);
  const lineX = (value) => left + (right - left) * value / 100;
  const tensX = (tens) => left + (right - left) * tens / 9;
  const onesY = (ones) => bottom - (bottom - top) * ones / 9;
  const position = (number) => ({
    x: lineX(number) * (1 - progress) + tensX(Math.floor(number / 10)) * progress,
    y: lineY * (1 - progress) + onesY(number % 10) * progress
  });
  return { width, height, left, right, top, bottom, lineY, lineX, tensX, onesY, position };
}

function drawPlot(canvas, context, progress, copy, selected) {
  const { width, height, left, right, top, bottom, lineY, lineX, tensX, onesY, position } = plotGeometry(canvas, progress);
  if (!context || !width || !height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  function line(x1, y1, x2, y2, color) {
    context.strokeStyle = color;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  }

  function label(value, x, y, align = "center") {
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function dot(x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  context.lineWidth = 1;
  context.textBaseline = "middle";
  context.font = width >= 410 ? "500 13px system-ui, sans-serif" : "500 11px system-ui, sans-serif";
  context.fillStyle = "#b8c5db";

  if (progress < 1) {
    context.globalAlpha = 1 - progress;
    line(left, lineY, right, lineY, "#6484aa");
    for (let value = 0; value <= 100; value += 25) {
      const x = lineX(value);
      line(x, lineY + 3, x, lineY + 8, "#6484aa");
      label(value, x, lineY + 18);
    }
    label(copy.value, (left + right) / 2, lineY + 35);
  }

  if (progress > 0) {
    context.globalAlpha = progress;
    for (let digit = 0; digit <= 9; digit++) {
      const x = tensX(digit);
      const y = onesY(digit);
      line(x, top, x, bottom, "#233958");
      line(left, y, right, y, "#233958");
      context.fillStyle = digit === Math.floor(selected / 10) ? "#ffdb88" : "#b8c5db";
      label(digit, x, bottom + 13);
      context.fillStyle = digit === selected % 10 ? "#ffdb88" : "#b8c5db";
      if (digit === selected % 10 || (digit % 3 === 0 && (height >= 210 || Math.abs(digit - selected % 10) > 1))) {
        label(digit, left - 10, y, "right");
      }
    }
    line(left, bottom, right, bottom, "#7891af");
    line(left, top, left, bottom, "#7891af");
    context.save();
    context.setLineDash([3, 4]);
    const xMark = tensX(Math.floor(selected / 10)), yMark = onesY(selected % 10);
    line(left, yMark, xMark, yMark, "#f9cf7899");
    line(xMark, bottom, xMark, yMark, "#f9cf7899");
    context.restore();
    context.fillStyle = "#b8c5db";
    label(copy.ones, left, top - 17, "left");
    label(copy.tens, (left + right) / 2, bottom + 30);
  }

  context.globalAlpha = 1;
  for (const prime of PRIMES) {
    const { x, y } = position(prime);
    const size = (width > 405 ? 2.5 : 1.85) + progress * 0.9;
    dot(x, y, size * 2.1, "#79caff12");
    dot(x, y, size, "#88c8f1");
  }

  const { x, y } = position(selected);
  if (PRIMES.includes(selected)) {
    dot(x, y, 8, "#f6ce7829");
    dot(x, y, 4, "#ffdb88");
  } else {
    context.strokeStyle = "#ffdb88";
    context.lineWidth = 1.75;
    context.beginPath();
    context.arc(x, y, 5, 0, Math.PI * 2);
    context.stroke();
  }
  context.fillStyle = "#ffdb88";
  context.font = "700 14px system-ui, sans-serif";
  const labelY = y < top + 6 && x < left + 95 ? y + 15 : y - 15;
  label(selected, x, labelY);
}

export function installMobileHome(root) {
  root.innerHTML = HOME;

  const languageButtons = root.querySelectorAll("[data-mh-lang]");
  const textNodes = root.querySelectorAll("[data-mh-text]");
  const publicationLinks = root.querySelectorAll("[data-mh-paper]");
  const languageGroup = root.querySelector(".mh-languages");
  const labTitle = root.querySelector("#mh-view-title");
  const highlighted = root.querySelector(".mh-highlighted");
  const positionCaption = root.querySelector(".mh-position");
  const numberKind = root.querySelector(".mh-kind");
  const followForm = root.querySelector(".mh-follow");
  const numberInput = followForm.elements.number;
  const reset = root.querySelector(".mh-reset");
  const toggle = root.querySelector(".mh-unfold");
  const [toggleText, toggleArrow] = toggle.children;
  const canvas = root.querySelector("#mh-prime-plot");
  const context = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let language = initialLanguage();
  let selected = DEFAULT_NUMBER;
  let unfolded = false;
  let progress = 0;
  let frame = 0;

  function paint() {
    drawPlot(canvas, context, progress, COPY[language], selected);
  }

  function updateViewCopy() {
    const copy = COPY[language];
    const isPrime = PRIMES.includes(selected);
    const caption = unfolded ? copy.unfoldedCaption(Math.floor(selected / 10), selected % 10) : copy.lineCaption;
    const description = unfolded ? copy.unfoldedDescription : copy.lineDescription;
    labTitle.textContent = unfolded ? copy.unfolded : copy.line;
    highlighted.textContent = String(selected);
    positionCaption.textContent = caption;
    numberKind.textContent = isPrime ? copy.isPrime : copy.isNotPrime;
    numberKind.dataset.prime = String(isPrime);
    toggleText.textContent = unfolded ? copy.flatten : copy.unfold;
    toggleArrow.textContent = unfolded ? "↙" : "↗";
    const chartLabel = `${description} ${selected} ${caption} ${numberKind.textContent}.`;
    canvas.setAttribute("aria-label", isPrime ? chartLabel : `${chartLabel} ${copy.hollowMarker}`);
    document.body.dataset.assistantState = `home, n=${selected}, vista=${unfolded ? "plano" : "recta"}, primo=${isPrime ? "sí" : "no"}`;
  }

  function updateLanguage(nextLanguage) {
    language = nextLanguage;
    const copy = COPY[language];
    document.documentElement.lang = language;
    document.title = copy.title;
    languageGroup.setAttribute("aria-label", copy.language);
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.mhLang === language));
    }
    for (const node of textNodes) setCopy(node, copy[node.dataset.mhText]);
    for (const link of publicationLinks) {
      link.href = `./${link.dataset.mhPaper}/${language === "en" ? "en/" : ""}`;
    }
    for (const link of root.querySelectorAll('a[href*="?demo="], a[href*="?feat="], a[href*="?q="]')) {
      const url = new URL(link.href);
      url.searchParams.set('lang', language);
      link.href = url.href;
    }
    updateViewCopy();
    paint();
  }

  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      updateLanguage(button.dataset.mhLang);
      try {
        localStorage.setItem(LANGUAGE_KEY, language);
      } catch {
        // The current page still uses the chosen language.
      }
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", language);
        history.replaceState(history.state, "", url);
      }
    });
  }

  function selectNumber(number, nextUnfolded = unfolded) {
    if (!Number.isInteger(number) || number < 0 || number > 99) return;
    const changedView = unfolded !== nextUnfolded;
    selected = number;
    unfolded = nextUnfolded;
    numberInput.value = String(selected);
    updateViewCopy();
    if (!changedView) {
      paint();
      return;
    }

    cancelAnimationFrame(frame);
    const end = Number(unfolded);
    if (reduceMotion.matches) {
      progress = end;
      paint();
      return;
    }

    const start = progress;
    const startTime = performance.now();
    function animate(now) {
      const time = Math.min(1, (now - startTime) / 460);
      const eased = time * time * (3 - 2 * time);
      progress = start + (end - start) * eased;
      paint();
      if (time < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  toggle.addEventListener("click", () => selectNumber(selected, !unfolded));
  followForm.addEventListener("submit", (event) => {
    event.preventDefault();
    selectNumber(numberInput.valueAsNumber);
  });
  reset.addEventListener("click", () => selectNumber(DEFAULT_NUMBER));
  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - canvas.clientLeft;
    const y = event.clientY - rect.top - canvas.clientTop;
    const { position } = plotGeometry(canvas, progress);
    let closest = selected;
    let minDistance = 15 ** 2;
    for (const prime of PRIMES) {
      const dot = position(prime);
      const distance = (x - dot.x) ** 2 + (y - dot.y) ** 2;
      if (distance < minDistance) {
        closest = prime;
        minDistance = distance;
      }
    }
    if (closest !== selected) selectNumber(closest);
  });
  window.addEventListener("whynot:plot", (event) => {
    const { number, unfolded: nextUnfolded } = event.detail ?? {};
    if (typeof nextUnfolded === "boolean") selectNumber(number, nextUnfolded);
  });

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(paint).observe(canvas);
  } else {
    window.addEventListener("resize", paint);
  }
  numberInput.value = String(selected);
  updateLanguage(language);
}
