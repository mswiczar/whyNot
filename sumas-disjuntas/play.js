import { ALEFBET_KEYS } from "../gematria.js";

const alphabet = new Map(ALEFBET_KEYS.map(({ val, char }) => [val, char]));
const total = values => values.reduce((a, b) => a + b, 0);

// A different order, or a different valid decomposition, is equally good.
export function solves({ value, left }, chosen) {
  return chosen.length === left.length && total(chosen) === value &&
    chosen.every(v => alphabet.has(v) && !left.includes(v));
}

const messages = {
  es: {
    first: "Armá la otra suma",
    lead: "Solo estos siete primos admiten un par de sumas sin letras en común usando la menor cantidad posible de fichas.",
    pick: "Elegí un primo", given: "Suma de partida", yours: "Tu suma", keys: "Letras para tu suma",
    instruction: "Tocá las fichas para igualar la primera suma. Las letras de arriba están bloqueadas. En tu suma podés repetir.",
    goal: (n, slots) => `Llegá a ${n} con ${slots} fichas.`,
    left: (n, slots) => `Te falta sumar ${n} con ${slots === 1 ? "una ficha" : slots + " fichas"}.`,
    miss: n => n > 0 ? `Te falta sumar ${n}. Probá cambiar una ficha.` : n < 0 ? `Te pasaste por ${-n}. Deshacé una ficha.` : "Llegaste al total, pero faltan fichas. Probá de nuevo.",
    win: n => `¡Lo lograste! Las dos suman ${n} sin compartir letras.`,
    revealed: "Esta es una solución. Probá armarla vos o elegí otro primo.",
    undo: "Deshacer", reset: "Borrar", show: "Ver solución", next: "Otro primo",
    second: "El misterio del 1.200",
    question: "Buscá dos formas de sumar 1.200 sin compartir letras. ¿Con cuántas letras por suma es imposible?",
    size: k => `${k} letras`, choose: "Elegí la cantidad de letras por suma",
    clue: "Pista", hint: "Si las dos sumas usan tav (400), ya comparten una letra. Una de ellas tiene que arreglárselas sin tav.",
    hit: "¡Con 5! Hay 11 sumas posibles y ninguna pareja disjunta.",
    wrong: k => `Con ${k} sí se puede. Mirá este ejemplo y probá otra vez.`,
    option: "Únicas dos sumas sin tav", pair: "Una pareja posible",
    reason: "Las dos opciones sin tav usan 200 y 300. Si la otra suma evita esos valores, con dos fichas de 400 llega como máximo a 1.100. Con tres ya suma 1.200 y todavía faltan dos fichas.",
    result: "El 1.200 es el único número en el que las parejas desaparecen y vuelven. Hay una pareja con 4 letras, ninguna con 5 y 41 con 6. Desde 6 hasta 600 letras siempre hay alguna.",
    replay: "Volver a jugar", add: "Sumar", starting: "Con 3 letras hay una sola suma. ¿Qué pasa si agregás fichas sin cambiar el total?",
    hide: "Ocultar pista"
  },
  en: {
    first: "Build the other sum",
    lead: "Only these seven primes have a pair of shortest sums that share no letters.",
    pick: "Choose a prime", given: "Starting sum", yours: "Your sum", keys: "Letters for your sum",
    instruction: "Tap tiles to match the first sum. The letters above are locked. You can repeat letters in your sum.",
    goal: (n, slots) => `Make ${n} with ${slots} tiles.`,
    left: (n, slots) => `Add ${n} with ${slots === 1 ? "one tile" : slots + " tiles"}.`,
    miss: n => n > 0 ? `Still ${n} short. Try changing a tile.` : n < 0 ? `Over by ${-n}. Undo a tile.` : "You reached the target but have tiles left. Try again.",
    win: n => `You got it! Both sums make ${n} without sharing letters.`,
    revealed: "Here’s one solution. Try building it yourself or pick another prime.",
    undo: "Undo", reset: "Clear", show: "Show solution", next: "Another prime",
    second: "The mystery of 1,200",
    question: "Which number of letters per sum makes it impossible to write 1,200 twice without sharing any letters?",
    size: k => `${k} letters`, choose: "Choose the number of letters per sum",
    clue: "Hint", hint: "If both sums use tav (400), they already share a letter. One sum must work without tav.",
    hit: "Five! There are 11 possible sums and no disjoint pair.",
    wrong: k => `It works with ${k}. Look at this example and try again.`,
    option: "The only two sums without tav", pair: "One possible pair",
    reason: "Both options without tav use 200 and 300. If the other sum avoids those values, two 400s give at most 1,100. Three 400s already give 1,200 with two tiles still to add.",
    result: "Only 1,200 loses its pairs and then gets them back. There’s one pair with 4 letters, none with 5 and 41 with 6. Every length from 6 through 600 has a pair.",
    replay: "Play again", add: "Add", starting: "With 3 letters there’s just one sum. What happens if you add tiles but keep the total the same?",
    hide: "Hide hint"
  }
};

function tile(value, shared = false) {
  return value
    ? `<span class="ds-tile${shared ? " ds-shared" : ""}"><bdi lang="he" dir="rtl">${alphabet.get(value)}</bdi><span>${value}</span></span>`
    : '<span class="ds-tile ds-empty" aria-hidden="true">?</span>';
}

function line(values, size, shared = []) {
  return `<div class="ds-row">${Array.from({length: size}, (_, i) =>
    tile(values[i], shared.includes(values[i]))).join('<span class="ds-plus">+</span>')}</div>`;
}

export function installSums(root, primes, lengths) {
  let problem = primes.find(p => p.value === 613);
  let chosen = [];
  let revealed = false;
  let guess = null;
  let hint = false;
  let copy;
  const get = s => root.querySelector(s);

  function render() {
    copy = messages[document.documentElement.lang] || messages.es;
    root.innerHTML = `
      <section class="ds-panel" aria-labelledby="ds-first">
        <h3 id="ds-first"><span>01</span>${copy.first}</h3>
        <p>${copy.lead}</p>
        <div class="ds-primes" role="group" aria-label="${copy.pick}">
          ${primes.map(p => `<button type="button" data-prime="${p.value}">${p.value}</button>`).join("")}
        </div>
        <div class="ds-board">
          <div class="ds-sum ds-a"><span>${copy.given}</span><strong></strong></div>
          <div class="ds-sum ds-b"><span>${copy.yours}</span><strong></strong></div>
        </div>
        <p>${copy.instruction}</p>
        <div class="ds-keys" role="group" aria-label="${copy.keys}">
          ${Array.from(alphabet, ([v, char]) => `<button type="button" data-add="${v}" aria-label="${copy.add} ${v}, ${char}">${tile(v)}</button>`).join("")}
        </div>
        <p class="ds-status" role="status"></p>
        <div class="ds-tools">
          <button type="button" data-do="undo">${copy.undo}</button>
          <button type="button" data-do="clear">${copy.reset}</button>
          <button type="button" data-do="answer"></button>
        </div>
      </section>
      <section class="ds-panel" aria-labelledby="ds-second">
        <h3 id="ds-second"><span>02</span>${copy.second}</h3>
        <p>${copy.question}</p>
        <div class="ds-guesses" role="group" aria-label="${copy.choose}">
          ${lengths.map(l => `<button type="button" data-guess="${l.value}">${copy.size(l.value)}</button>`).join("")}
        </div>
        <p class="ds-status ds-feedback" role="status"></p>
        <div class="ds-proof"></div>
        <button type="button" data-do="clue"></button>
      </section>`;
    updateProblem();
    updateGap();
  }

  function updateProblem() {
    const { left, value } = problem;
    const sum = total(chosen), slots = left.length - chosen.length;
    const done = solves(problem, chosen);
    for (const b of root.querySelectorAll('[data-prime]')) b.setAttribute("aria-pressed", Number(b.dataset.prime) === value);
    for (const b of root.querySelectorAll('[data-add]')) {
      const v = Number(b.dataset.add);
      b.disabled = left.includes(v) || v > value;
      b.setAttribute('aria-disabled', b.disabled || slots === 0);
    }
    for (const [side, row, amount] of [["a",left,value],["b",chosen,sum]]) {
      const panel = get(`.ds-${side}`);
      panel.querySelector("strong").textContent = amount;
      panel.querySelector(".ds-row")?.remove();
      panel.insertAdjacentHTML("beforeend", line(row, left.length));
    }
    const status = get(".ds-status");
    status.dataset.win = String(done);
    if (revealed) status.textContent = copy.revealed;
    else if (done) status.textContent = copy.win(value);
    else if (!chosen.length) status.textContent = copy.goal(value, slots);
    else if (slots && sum < value) status.textContent = copy.left(value-sum, slots);
    else status.textContent = copy.miss(value-sum);
    get('[data-do="answer"]').textContent = done ? copy.next : copy.show;
    get('[data-do="undo"]').disabled = get('[data-do="clear"]').disabled = !chosen.length;
  }

  function updateGap() {
    for (const b of root.querySelectorAll('[data-guess]')) b.setAttribute("aria-pressed", Number(b.dataset.guess) === guess?.value);
    const status = get(".ds-feedback");
    const win = guess?.count === 0;
    status.dataset.win = String(win);
    status.textContent = !guess ? "" : win ? copy.hit : copy.wrong(guess.value);
    const extra = get(".ds-proof");
    const clue = get('[data-do="clue"]');
    clue.textContent = guess ? copy.replay : hint ? copy.hide : copy.clue;
    if (guess) clue.removeAttribute("aria-expanded");
    else clue.setAttribute("aria-expanded", String(hint));
    extra.innerHTML = "";
    if (!guess) {
      extra.innerHTML = `<div class="ds-board ds-a">${line([400,400,400],3)}<p>${copy.starting}</p></div>
        ${hint ? `<p>${copy.hint}</p>` : ""}`;
      return;
    }
    const {left, right} = guess;
    const shared = left.filter(v => right.includes(v));
    extra.innerHTML = `
      <div class="ds-board">
        <strong>${win ? copy.option : copy.pair}</strong>
        <div class="ds-a">${line(left,left.length,shared)}</div>
        <div class="ds-b">${line(right,right.length,shared)}</div>
      </div>
      ${win ? `<p>${copy.reason}</p><p>${copy.result}</p>` : ""}`;
  }

  root.addEventListener("click", event => {
    const b = event.target.closest("button");
    if (!b || b.disabled) return;
    const action = b.dataset.do;
    if (b.dataset.guess || action === "clue") {
      if (b.dataset.guess) guess = lengths.find(g => g.value === Number(b.dataset.guess));
      else {
        hint = guess ? false : !hint;
        guess = null;
      }
      updateGap();
      return;
    }
    const done = solves(problem, chosen);
    if (b.dataset.prime && Number(b.dataset.prime) === problem.value) return;
    if (b.dataset.add && chosen.length === problem.left.length) return;
    revealed = false;
    if (b.dataset.prime) {
      problem = primes.find(p => p.value === Number(b.dataset.prime));
      chosen = [];
    } else if (b.dataset.add) chosen.push(Number(b.dataset.add));
    else if (action === "undo") chosen.pop();
    else if (action === "clear") chosen = [];
    else if (action === "answer" && done) {
      problem = primes[(primes.indexOf(problem)+1) % primes.length];
      chosen = [];
    } else if (action === "answer") {
      chosen = [...problem.right];
      revealed = true;
    }
    updateProblem();
  });
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes:true, attributeFilter:["lang"] });
  if (location.hash === "#sumas") root.closest("section").scrollIntoView();
}
