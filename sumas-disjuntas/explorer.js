(() => {
  const explorer = document.getElementById("disjoint-explorer");
  const game = document.getElementById("mh-sums-game");
  if (!explorer && !game) return;

  const primes = [
    { value: 11, left: [10, 1], right: [9, 2] },
    { value: 13, left: [10, 3], right: [9, 4] },
    { value: 17, left: [10, 7], right: [9, 8] },
    { value: 113, left: [100, 9, 4], right: [90, 20, 3] },
    { value: 613, left: [400, 200, 10, 3], right: [300, 300, 9, 4] },
    { value: 617, left: [400, 200, 10, 7], right: [300, 300, 9, 8] },
    { value: 911, left: [400, 400, 100, 10, 1], right: [300, 300, 300, 9, 2] }
  ];

  const lengths = [
    { value: 4, count: 1, left: [300, 300, 300, 300], right: [400, 400, 200, 200] },
    { value: 5, count: 0, left: [300, 300, 300, 200, 100], right: [300, 300, 200, 200, 200] },
    { value: 6, count: 41, left: [200, 200, 200, 200, 200, 200], right: [400, 400, 300, 90, 9, 1] }
  ];

  // The paper also runs from disk as a classic script. Only the home page
  // needs the game, which uses the same witnesses as the two explorations.
  if (game) {
    import("./play.js?v=3.3.18").then(({ installSums }) => installSums(game, primes, lengths));
    return;
  }

  const letters = {
    1: "א", 2: "ב", 3: "ג", 4: "ד", 7: "ז", 8: "ח", 9: "ט", 10: "י",
    20: "כ", 90: "צ", 100: "ק", 200: "ר", 300: "ש", 400: "ת"
  };

  const english = document.documentElement.lang.toLowerCase().startsWith("en");
  const { format } = new Intl.NumberFormat(english ? "en-US" : "es-AR");
  const copy = english ? {
    primeHeading: "The seven primes",
    primeLegend: "Choose a prime",
    primeResult: (number, length) => `${number} · ${length} letters in each shortest sum`,
    lengthHeading: `The gap at ${format(1200)}`,
    lengthLegend: "Letters per sum",
    lengthChoice: (length) => `${length} letters`,
    pairCount: (count) => count === 1 ? "1 disjoint pair" : `${count} disjoint pairs`,
    lengthResult: (count) => count === 1 ? "The only disjoint pair" : `One of the ${count} disjoint pairs`,
    gapResult: "The only two sums without tav",
    firstSum: "Sum A",
    secondSum: "Sum B",
    firstCandidate: "Option A",
    secondCandidate: "Option B",
    gapReason: `One sum must leave out tav (400). These are the only two five-letter options without it, and both use 200 and 300. A partner must therefore leave out 200 and 300. With at most two tav it reaches at most ${format(1100)}. Three tav already total ${format(1200)}, before the last two letters.`
  } : {
    primeHeading: "Los siete primos",
    primeLegend: "Elegí un primo",
    primeResult: (number, length) => `${number} · ${length} letras en cada suma mínima`,
    lengthHeading: `La interrupción de ${format(1200)}`,
    lengthLegend: "Letras por suma",
    lengthChoice: (length) => `${length} letras`,
    pairCount: (count) => count === 1 ? "1 pareja disjunta" : `${count} parejas disjuntas`,
    lengthResult: (count) => count === 1 ? "La única pareja disjunta" : `Una de las ${count} parejas disjuntas`,
    gapResult: "Las dos únicas sumas sin tav",
    firstSum: "Suma A",
    secondSum: "Suma B",
    firstCandidate: "Opción A",
    secondCandidate: "Opción B",
    gapReason: `Una suma tiene que prescindir de tav (400). Estas son las únicas dos opciones de cinco letras sin tav y las dos usan 200 y 300. Su pareja tendría que evitar 200 y 300. Con hasta dos tav llega como máximo a ${format(1100)}. Con tres tav ya suma ${format(1200)} antes de agregar las dos últimas letras.`
  };

  function choice(name, item, label, detail, selected) {
    return `
      <label class="disjoint-choice">
        <input type="radio" name="${name}" value="${item.value}" ${selected ? "checked" : ""}>
        <span class="disjoint-choice-label">
          <strong>${label}</strong>
          ${detail ? `<span>${detail}</span>` : ""}
        </span>
      </label>`;
  }

  function card(values, title, side) {
    return `
      <div class="disjoint-card" data-side="${side}">
        <div class="disjoint-card-label">${title}</div>
        <ul class="disjoint-tiles" role="list">
          ${values.map(value => `
            <li class="disjoint-tile" data-shared="${side === "gap" && (value === 200 || value === 300)}">
              <bdi class="disjoint-glyph" lang="he" dir="rtl">${letters[value]}</bdi>
              <span>${format(value)}</span>
            </li>`).join("")}
        </ul>
      </div>`;
  }

  explorer.innerHTML = `
    <section class="disjoint-panel" aria-labelledby="disjoint-prime-heading">
      <h3 id="disjoint-prime-heading">${copy.primeHeading}</h3>
      <fieldset class="disjoint-controls">
        <legend>${copy.primeLegend}</legend>
        <div class="disjoint-choices">
          ${primes.map((item, index) => choice("disjoint-prime", item, format(item.value), "", index === 0)).join("")}
        </div>
      </fieldset>
      <p class="disjoint-result" id="disjoint-prime-status" role="status"></p>
      <div class="disjoint-cards" id="disjoint-prime-cards"></div>
    </section>
    <section class="disjoint-panel" aria-labelledby="disjoint-gap-heading">
      <h3 id="disjoint-gap-heading">${copy.lengthHeading}</h3>
      <fieldset class="disjoint-controls">
        <legend>${copy.lengthLegend}</legend>
        <div class="disjoint-choices disjoint-lengths">
          ${lengths.map(item => choice("disjoint-length", item, copy.lengthChoice(item.value), copy.pairCount(item.count), item.value === 5)).join("")}
        </div>
      </fieldset>
      <p class="disjoint-result" id="disjoint-length-status" role="status"></p>
      <div class="disjoint-cards" id="disjoint-length-cards"></div>
      <p class="disjoint-reason" hidden>${copy.gapReason}</p>
    </section>`;

  const primeStatus = explorer.querySelector("#disjoint-prime-status");
  const primeCards = explorer.querySelector("#disjoint-prime-cards");
  const lengthStatus = explorer.querySelector("#disjoint-length-status");
  const lengthCards = explorer.querySelector("#disjoint-length-cards");
  const reason = explorer.querySelector(".disjoint-reason");

  function showPrime({ value, left, right }) {
    primeStatus.textContent = copy.primeResult(format(value), left.length);
    primeCards.innerHTML = card(left, copy.firstSum, "a") + card(right, copy.secondSum, "b");
  }

  function showLength({ count, left, right }) {
    const gap = count === 0;
    lengthStatus.textContent = gap ? copy.gapResult : copy.lengthResult(count);
    lengthStatus.dataset.gap = String(gap);
    lengthCards.innerHTML = gap
      ? card(left, copy.firstCandidate, "gap") + card(right, copy.secondCandidate, "gap")
      : card(left, copy.firstSum, "a") + card(right, copy.secondSum, "b");
    reason.hidden = !gap;
  }

  explorer.addEventListener("change", ({ target }) => {
    const value = Number(target.value);
    if (target.name === "disjoint-prime") showPrime(primes.find(item => item.value === value));
    if (target.name === "disjoint-length") showLength(lengths.find(item => item.value === value));
  });

  showPrime(primes[0]);
  showLength(lengths[1]);
})();
