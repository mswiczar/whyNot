// gematria.js — Motor matemático y de Guematría para los 78.498 primos (1 a 6 cifras)

export const MAX_N = 1000000;

const U_MAP = { 1: "א", 2: "ב", 3: "ג", 4: "ד", 5: "ה", 6: "ו", 7: "ז", 8: "ח", 9: "ט" };
const T_MAP = { 10: "י", 20: "כ", 30: "ל", 40: "מ", 50: "נ", 60: "ס", 70: "ע", 80: "פ", 90: "צ" };
const H_STD = { 100: "ק", 200: "ר", 300: "ש", 400: "ת", 500: "תק", 600: "תר", 700: "תש", 800: "תת", 900: "תתק" };
const H_SOF = { 100: "ק", 200: "ר", 300: "ש", 400: "ת", 500: "ך", 600: "ם", 700: "ן", 800: "ף", 900: "ץ" };

export const VAL_STD = {
  "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9,
  "י": 10, "כ": 20, "ך": 20, "ל": 30, "מ": 40, "ם": 40, "נ": 50, "ן": 50,
  "ס": 60, "ע": 70, "פ": 80, "ף": 80, "צ": 90, "ץ": 90,
  "ק": 100, "ר": 200, "ש": 300, "ת": 400
};

export const VAL_SOF = {
  ...VAL_STD,
  "ך": 500, "ם": 600, "ן": 700, "ף": 800, "ץ": 900
};

export const ALEFBET_KEYS = [
  { char: "א", val: 1, name: "Álef" },
  { char: "ב", val: 2, name: "Bet" },
  { char: "ג", val: 3, name: "Guímel" },
  { char: "ד", val: 4, name: "Dálet" },
  { char: "ה", val: 5, name: "He" },
  { char: "ו", val: 6, name: "Vav" },
  { char: "ז", val: 7, name: "Zayin" },
  { char: "ח", val: 8, name: "Jet" },
  { char: "ט", val: 9, name: "Tet" },
  { char: "י", val: 10, name: "Yod" },
  { char: "כ", val: 20, name: "Kaf" },
  { char: "ל", val: 30, name: "Lámed" },
  { char: "מ", val: 40, name: "Mem" },
  { char: "נ", val: 50, name: "Nun" },
  { char: "ס", val: 60, name: "Sámej" },
  { char: "ע", val: 70, name: "Ayin" },
  { char: "פ", val: 80, name: "Pe" },
  { char: "צ", val: 90, name: "Tsadi" },
  { char: "ק", val: 100, name: "Kof" },
  { char: "ר", val: 200, name: "Resh" },
  { char: "ש", val: 300, name: "Shin" },
  { char: "ת", val: 400, name: "Tav" }
];

function sub1000ToHeb(rem, sofit = false) {
  let out = "";
  if (rem >= 100) {
    const hm = sofit ? H_SOF : H_STD;
    out += hm[Math.floor(rem / 100) * 100];
    rem %= 100;
  }
  if (rem === 15) {
    out += "טו";
  } else if (rem === 16) {
    out += "טז";
  } else {
    if (rem >= 10) {
      out += T_MAP[Math.floor(rem / 10) * 10];
      rem %= 10;
    }
    if (rem > 0) {
      out += U_MAP[rem];
    }
  }
  return out;
}

export function toGematria(n, sofit = false) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "0";
  if (n >= 1000) {
    const hi = Math.floor(n / 1000);
    const lo = n % 1000;
    return sub1000ToHeb(hi, sofit) + "׳" + sub1000ToHeb(lo, sofit);
  }
  return sub1000ToHeb(n, sofit);
}

export function digitPermKey(n) {
  return String(n).split("").sort().join("");
}

export function hebrewLetterKey(gemStr) {
  return gemStr.replace(/[׳'״"\s]/g, "").split("").sort().join("");
}

export function misparKatan(n) {
  if (n <= 0) return 0;
  return ((n - 1) % 9) + 1;
}

export function digitCount(n) {
  if (n < 10) return 1;
  if (n < 100) return 2;
  if (n < 1000) return 3;
  if (n < 10000) return 4;
  if (n < 100000) return 5;
  return 6;
}

export function terminalFamily(n) {
  if (n === 2) return "ב";
  if (n === 5) return "ה";
  const r = n % 10;
  if (r === 1) return "א";
  if (r === 3) return "ג";
  if (r === 7) return "ז";
  if (r === 9) return "ט";
  return String(r);
}

export function parseUserQuery(raw) {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  // Check if numeric (allows dots/commas/spaces like 347.969 or 347,969)
  if (/^[\d.,\s]+$/.test(cleaned)) {
    const num = parseInt(cleaned.replace(/[.,\s]/g, ""), 10);
    if (!Number.isFinite(num) || num < 1) return null;
    return {
      type: "number",
      value: Math.min(num, 999999),
      hebrewInput: null
    };
  }

  // Otherwise check Hebrew characters
  const normGeresh = cleaned.replace(/['’]/g, "׳");
  if (normGeresh.includes("׳")) {
    const [hiPart, loPart] = normGeresh.split("׳");
    let hiSum = 0;
    let loSum = 0;
    for (const ch of hiPart) if (VAL_STD[ch]) hiSum += VAL_STD[ch];
    for (const ch of loPart) if (VAL_STD[ch]) loSum += VAL_STD[ch];
    const total = hiSum * 1000 + loSum;
    if (total > 0) {
      return { type: "hebrew", value: Math.min(total, 999999), hebrewInput: normGeresh };
    }
  }

  let sum = 0;
  let letters = "";
  for (const ch of normGeresh) {
    if (VAL_STD[ch]) {
      sum += VAL_STD[ch];
      letters += ch;
    }
  }
  if (sum > 0) {
    return { type: "hebrew", value: Math.min(sum, 999999), hebrewInput: letters };
  }
  return null;
}

// Generate unique temporal permutations (Tzerufim) of a Hebrew string
export function generateTzerufim(hebStr, maxResults = 24) {
  const clean = hebStr.replace(/[׳'״"\s]/g, "");
  const chars = Array.from(clean);
  if (chars.length <= 1) return [clean];

  // For up to 4 letters (24 perms), generate exact permutations; for longer, deterministic cycle shifts & swaps
  const seen = new Set();
  const results = [];

  if (chars.length <= 4) {
    function backtrack(path, used) {
      if (results.length >= maxResults) return;
      if (path.length === chars.length) {
        const s = path.join("");
        if (!seen.has(s)) {
          seen.add(s);
          results.push(s);
        }
        return;
      }
      for (let i = 0; i < chars.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.push(chars[i]);
        backtrack(path, used);
        path.pop();
        used[i] = false;
      }
    }
    backtrack([], new Array(chars.length).fill(false));
  } else {
    // Rotations + reversals + adjacent transpositions (Sefer Yetzirah wheel style)
    let cur = [...chars];
    for (let rot = 0; rot < chars.length && results.length < maxResults; rot++) {
      const s = cur.join("");
      if (!seen.has(s)) { seen.add(s); results.push(s); }
      const rev = [...cur].reverse().join("");
      if (!seen.has(rev) && results.length < maxResults) { seen.add(rev); results.push(rev); }
      cur.push(cur.shift());
    }
    for (let i = 0; i < chars.length - 1 && results.length < maxResults; i++) {
      const copy = [...chars];
      [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
      const s = copy.join("");
      if (!seen.has(s)) { seen.add(s); results.push(s); }
    }
  }
  return results;
}

export class PrimeCosmosDB {
  constructor() {
    this.sieve = new Uint8Array(MAX_N);
    this.primes = [];
    this.primeToIdx = new Map();
    this.byDigitPerm = new Map();
    this.byHebrewKey = new Map();
    this.bySofitKey = new Map();
    this.gematriaCache = [];
    this.sofitCache = [];
    this.digitKeyCache = [];
    this.hebrewKeyCache = [];
    this.hasTBridge = null;
    this.isSolitaire = null;
    this.familySize = null;
  }

  init() {
    const sieve = this.sieve;
    sieve.fill(1);
    sieve[0] = 0;
    sieve[1] = 0;
    const lim = Math.floor(Math.sqrt(MAX_N));
    for (let i = 2; i <= lim; i++) {
      if (sieve[i]) {
        for (let j = i * i; j < MAX_N; j += i) sieve[j] = 0;
      }
    }

    for (let n = 2; n < MAX_N; n++) {
      if (sieve[n]) {
        const idx = this.primes.length;
        this.primes.push(n);
        this.primeToIdx.set(n, idx);
      }
    }

    const total = this.primes.length; // 78,498
    this.gematriaCache = new Array(total);
    this.sofitCache = new Array(total);
    this.digitKeyCache = new Array(total);
    this.hebrewKeyCache = new Array(total);
    this.hasTBridge = new Uint8Array(total);
    this.isSolitaire = new Uint8Array(total);
    this.familySize = new Uint16Array(total);

    for (let i = 0; i < total; i++) {
      const p = this.primes[i];
      const gs = toGematria(p, false);
      const gf = toGematria(p, true);
      const dk = digitPermKey(p);
      const hk = digitCount(p) + ":" + hebrewLetterKey(gs);
      const sk = digitCount(p) + ":" + hebrewLetterKey(gf);

      this.gematriaCache[i] = gs;
      this.sofitCache[i] = gf;
      this.digitKeyCache[i] = dk;
      this.hebrewKeyCache[i] = hk;

      let dArr = this.byDigitPerm.get(dk);
      if (!dArr) { dArr = []; this.byDigitPerm.set(dk, dArr); }
      dArr.push(p);

      let hArr = this.byHebrewKey.get(hk);
      if (!hArr) { hArr = []; this.byHebrewKey.set(hk, hArr); }
      hArr.push(p);

      let sArr = this.bySofitKey.get(sk);
      if (!sArr) { sArr = []; this.bySofitKey.set(sk, sArr); }
      sArr.push(p);
    }

    for (let i = 0; i < total; i++) {
      const dk = this.digitKeyCache[i];
      const hk = this.hebrewKeyCache[i];
      const dGroup = this.byDigitPerm.get(dk);
      const hGroup = this.byHebrewKey.get(hk);

      this.familySize[i] = dGroup.length;
      if (dGroup.length === 1) this.isSolitaire[i] = 1;

      // Has a hidden Gematria T-bridge if hGroup contains primes with a DIFFERENT digitPermKey!
      if (hGroup.length > 1) {
        for (let j = 0; j < hGroup.length; j++) {
          if (digitPermKey(hGroup[j]) !== dk) {
            this.hasTBridge[i] = 1;
            break;
          }
        }
      }
    }
  }

  isPrime(n) {
    if (n < 2) return false;
    if (n < MAX_N) return this.sieve[n] === 1;
    if (n % 2 === 0) return false;
    const lim = Math.floor(Math.sqrt(n));
    for (let d = 3; d <= lim; d += 2) {
      if (n % d === 0) return false;
    }
    return true;
  }

  factorize(n) {
    n = Math.floor(Math.abs(n));
    if (n < 2) return [n];
    const factors = [];
    let x = n;
    while (x % 2 === 0) { factors.push(2); x /= 2; }
    for (let d = 3; d * d <= x; d += 2) {
      while (x % d === 0) { factors.push(d); x /= d; }
    }
    if (x > 1) factors.push(x);
    return factors;
  }

  inspectNumber(n) {
    const isP = this.isPrime(n);
    const gs = toGematria(n, false);
    const gf = toGematria(n, true);
    const dk = digitPermKey(n);
    const dCount = digitCount(n);
    const hk = dCount + ":" + hebrewLetterKey(gs);

    const digitSiblings = this.byDigitPerm.get(dk) || [];
    const hebrewSiblings = this.byHebrewKey.get(hk) || [];

    // Hidden T-bridges: same exact Hebrew letters & digit length, but DIFFERENT decimal digits!
    const digitSet = new Set(digitSiblings);
    const hiddenBridges = hebrewSiblings.filter((p) => !digitSet.has(p));

    // Also generate a sample of composite permutations of its digits so the Time Wheel can show "huecos compuestos"
    const compositeGaps = this.sampleCompositePermutations(n, 6);

    return {
      n,
      isPrime: isP,
      factors: isP ? [n] : this.factorize(n),
      digits: dCount,
      gematria: gs,
      gematriaSofit: gf,
      misparKatan: misparKatan(n),
      terminal: terminalFamily(n),
      digitKey: dk,
      hebrewLetters: hebrewLetterKey(gs),
      digitSiblings,
      hebrewSiblings,
      hiddenBridges,
      compositeGaps,
      tzerufim: generateTzerufim(gs, 18)
    };
  }

  sampleCompositePermutations(n, maxGaps = 6) {
    const s = String(n);
    if (s.length < 2 || s.length > 6) return [];
    const chars = s.split("");
    const seen = new Set([n]);
    const gaps = [];

    // Generate candidate odd-ending permutations that are composite
    for (let i = 0; i < chars.length && gaps.length < maxGaps; i++) {
      for (let j = i + 1; j < chars.length && gaps.length < maxGaps; j++) {
        const copy = [...chars];
        [copy[i], copy[j]] = [copy[j], copy[i]];
        if (copy[0] === "0") continue;
        const last = copy[copy.length - 1];
        if (!["1", "3", "7", "9"].includes(last)) continue;
        const cand = parseInt(copy.join(""), 10);
        if (!seen.has(cand)) {
          seen.add(cand);
          if (!this.isPrime(cand)) {
            gaps.push({
              number: cand,
              gematria: toGematria(cand, false),
              gematriaSofit: toGematria(cand, true),
              factors: this.factorize(cand).join(" × ")
            });
          }
        }
      }
    }
    return gaps;
  }
}
