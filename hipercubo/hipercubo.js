// hipercubo/hipercubo.js — Verificador exacto en vivo de las 16 esquinas, variantes de álef y copiado accesible

const U = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
const T = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
const H = ["", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק"];

function blockToHebrew(x) {
  const h = Math.floor(x / 100);
  const low = x % 100;
  if (low === 15) return H[h] + "טו";
  if (low === 16) return H[h] + "טז";
  return H[h] + T[Math.floor(low / 10)] + U[low % 10];
}

// División entera exacta hasta floor(sqrt(n)) (n <= 10^10 -> sqrt(n) <= 100.000, < 0,2 ms)
function smallestPrimeDivisor(nBig) {
  if (nBig < 2n) return 0n;
  if (nBig % 2n === 0n) return nBig === 2n ? 0n : 2n;
  if (nBig % 3n === 0n) return nBig === 3n ? 0n : 3n;
  for (let d = 5n; d * d <= nBig; d += 6n) {
    if (nBig % d === 0n) return d;
    if (nBig % (d + 2n) === 0n) return d + 2n;
  }
  return 0n;
}

const IS_EN = document.documentElement.lang.toLowerCase().startsWith("en");
const BASE_REL = IS_EN ? "../../" : "../";

function formatNum(nBig) {
  const sep = IS_EN ? "," : ".";
  return nBig.toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

const state = {
  A: 0,
  B: 0,
  C: 0,
  D: 0,
  q: 1 // valor de la letra móvil en D (1 = א .. 9 = ט)
};

function computeCurrentNumber() {
  const base = 823250199n + 1000n * BigInt(state.q);
  const stepA = 5999994n * BigInt(state.A);
  const stepB = 69969960n * BigInt(state.B);
  const stepC = 99800100n * BigInt(state.C);
  const stepD = 999999000n * BigInt(state.q) * BigInt(state.D);
  return base + stepA + stepB + stepC + stepD;
}

function renderExplorer() {
  const nBig = computeCurrentNumber();
  const b3 = Number((nBig / 1000000000n) % 1000n);
  const b2 = Number((nBig / 1000000n) % 1000n);
  const b1 = Number((nBig / 1000n) % 1000n);
  const b0 = Number(nBig % 1000n);
  const blocks = [b3, b2, b1, b0];
  const words = blocks.map(blockToHebrew);
  const blockSum = b3 + b2 + b1 + b0;
  const sortedBag = [...words.join("")].sort().join(" ");

  blocks.forEach((val, idx) => {
    const digEl = document.getElementById(`blkDigits${idx}`);
    const hebEl = document.getElementById(`blkHebrew${idx}`);
    if (digEl) digEl.textContent = String(val).padStart(3, "0");
    if (hebEl) hebEl.textContent = words[idx] || "—";
  });

  document.getElementById("readoutNumber").textContent = formatNum(nBig);
  document.getElementById("readoutSum").textContent = blockSum.toLocaleString(IS_EN ? "en-US" : "es-ES");
  document.getElementById("readoutBag").textContent = sortedBag;

  const div = smallestPrimeDivisor(nBig);
  const badge = document.getElementById("readoutBadge");
  if (div === 0n) {
    badge.className = "status-badge is-prime";
    badge.textContent = IS_EN
      ? "✓ Prime (verified by exact trial division up to √N)"
      : "✓ Primo (verificado por división exacta hasta √N)";
  } else {
    const quot = nBig / div;
    badge.className = "status-badge is-composite";
    badge.textContent = IS_EN
      ? `Composite: ${formatNum(div)} × ${formatNum(quot)}`
      : `Compuesto: ${formatNum(div)} × ${formatNum(quot)}`;
  }

  const obsLink = document.getElementById("btnInspectVertex3D");
  if (obsLink) {
    obsLink.href = `${BASE_REL}?q=${nBig.toString()}&lang=${IS_EN ? "en" : "es"}`;
  }

  for (const axis of ["A", "B", "C", "D"]) {
    const btn = document.getElementById(`toggleAxis${axis}`);
    const pill = document.getElementById(`pillAxis${axis}`);
    if (btn) btn.setAttribute("aria-pressed", String(state[axis] === 1));
    if (pill) pill.textContent = `${axis} = ${state[axis]}`;
  }

  document.querySelectorAll("[data-mobile-q]").forEach((btn) => {
    const active = Number(btn.dataset.mobileQ) === state.q;
    btn.setAttribute("aria-pressed", String(active));
  });

  document.querySelectorAll("[data-vertex-abc-d]").forEach((btn) => {
    const [a, b, c, d] = btn.dataset.vertexAbcD.split(",").map(Number);
    const match = state.q === 1 && state.A === a && state.B === b && state.C === c && state.D === d;
    btn.classList.toggle("is-active", match);
  });
}

function initExplorer() {
  for (const axis of ["A", "B", "C", "D"]) {
    const btn = document.getElementById(`toggleAxis${axis}`);
    if (btn) {
      btn.addEventListener("click", () => {
        state[axis] = state[axis] ? 0 : 1;
        renderExplorer();
      });
    }
  }

  document.querySelectorAll("[data-mobile-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.q = Number(btn.dataset.mobileQ);
      renderExplorer();
    });
  });

  document.querySelectorAll("[data-vertex-abc-d]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [a, b, c, d] = btn.dataset.vertexAbcD.split(",").map(Number);
      state.q = 1;
      state.A = a;
      state.B = b;
      state.C = c;
      state.D = d;
      renderExplorer();
      document.getElementById("explorador-vivo")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  renderExplorer();
}

// Copiado accesible con Invoker Commands + fallback (Modern Web Guidance copy-button)
const copyTimers = new WeakMap();
let lastCopyMessage = "";

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  let message = ok
    ? (IS_EN ? "Copied" : "Copiado")
    : (IS_EN ? "Copy failed" : "Error al copiar");
  if (message === lastCopyMessage) message += "\u00A0";
  lastCopyMessage = message;
  if (tip) tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  if (tip) requestAnimationFrame(() => { tip.textContent = message; });
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    if (tip) tip.textContent = "";
  }, 2000));
}

async function copyTargetText(button, target) {
  const text = target.matches("input, textarea") ? target.value : target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    if (legacyCopy(text)) reportCopy(button, true);
    else reportCopy(button, false);
  }
}

if ("CommandEvent" in window) {
  document.addEventListener("command", (event) => {
    if (event.command && event.command.startsWith("--copy")) {
      copyTargetText(event.source, event.target);
    }
  }, true);
} else {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command^="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute("commandfor"));
    if (target) copyTargetText(button, target);
  });
}

initExplorer();
