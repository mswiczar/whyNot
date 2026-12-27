// gematria.js — Motor matemático y de Guematría de 1 a 9 cifras (hasta 999.999.999 · Cero aproximaciones)

export const INITIAL_MAX_N = 1000000; // Carga instantánea 1..6 cifras (78.498 primos, que además factorizan hasta 12 cifras!)
export const MAX_9D = 999999999;
export const MAX_SAFE_N = Number.MAX_SAFE_INTEGER; // Exactitud entera IEEE-754 hasta 9.007.199.254.740.991 (16 cifras)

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

// Soporta enteros exactos de cualquier tamaño (Number o BigInt/string hasta 24 cifras): preserva CDU״CDU׳CDU en 1..9 cifras y extiende bloques de miles sin redondeo IEEE-754
const BLOCK_SUFFIXES = ["", "׳", "״", "׳״", "״״", "׳״״", "״״״", "׳״״״"];

export function toExactBigInt(n) {
  if (typeof n === "bigint") return n < 0n ? -n : n;
  if (typeof n === "string") {
    const clean = n.replace(/[.,\s]/g, "");
    return /^\d+$/.test(clean) ? BigInt(clean) : 0n;
  }
  if (!Number.isFinite(n)) return 0n;
  return BigInt(Math.floor(Math.abs(n)));
}

export function formatExactInt(n) {
  return toExactBigInt(n).toLocaleString("es-ES");
}

export function toGematria(n, sofit = false) {
  const bn = toExactBigInt(n);
  if (bn === 0n) return "0";
  if (bn <= BigInt(MAX_9D)) {
    const num = Number(bn);
    const millions = Math.floor(num / 1000000);
    const thousands = Math.floor((num % 1000000) / 1000);
    const units = num % 1000;

    let res = "";
    if (millions > 0) {
      res += sub1000ToHeb(millions, sofit) + "״";
    }
    if (thousands > 0) {
      res += sub1000ToHeb(thousands, sofit) + "׳";
    }
    if (units > 0) {
      res += sub1000ToHeb(units, sofit);
    }
    return res;
  }

  const blocks = [];
  let rem = bn;
  while (rem > 0n) {
    blocks.push(Number(rem % 1000n));
    rem /= 1000n;
  }
  const parts = [];
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (blocks[i] > 0) {
      const suffix = i < BLOCK_SUFFIXES.length ? BLOCK_SUFFIXES[i] : `×10^${i * 3}`;
      parts.push(sub1000ToHeb(blocks[i], sofit) + suffix);
    }
  }
  return parts.join(" ");
}

// Tabla exacta de las 577 sumas de 3 letras hebreas clásicas (prioriza ternas sin ת cuando existen)
const THREE_LETTER_MAP = (() => {
  const map = new Map();
  const nonTav = ALEFBET_KEYS.filter((k) => k.val < 400);
  const allKeys = ALEFBET_KEYS;
  const fillFrom = (pool) => {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i; j < pool.length; j++) {
        for (let m = j; m < pool.length; m++) {
          const s = pool[i].val + pool[j].val + pool[m].val;
          if (!map.has(s)) {
            map.set(s, [pool[i], pool[j], pool[m]]);
          }
        }
      }
    }
  };
  fillFrom(nonTav);
  fillFrom(allKeys);
  return map;
})();

// Demostración constructiva exacta: todo entero > 401 coprimo con 10 es k ≥ 1 copias de ת + 3 letras hebreas (soporta BigInt/string hasta 24 cifras!)
export function decomposeTavPlus3Letters(n) {
  const bn = toExactBigInt(n);
  if (bn < 3n || bn % 2n === 0n || bn % 5n === 0n) return null;
  let k = 0n;
  let suffixSum = Number(bn <= 401n ? bn : 0n);
  if (bn > 401n) {
    const q = bn / 400n;
    const r = Number(bn % 400n);
    if (r === 1) {
      k = q - 1n;
      suffixSum = 401;
    } else {
      k = q;
      suffixSum = r;
    }
  }
  const letters = THREE_LETTER_MAP.get(suffixSum);
  if (!letters || 400n * k + BigInt(suffixSum) !== bn) return null;
  return {
    k: k <= BigInt(MAX_SAFE_N) ? Number(k) : k,
    kFormatted: k.toLocaleString("es-ES"),
    prefixFormatted: (k * 400n).toLocaleString("es-ES"),
    suffixSum,
    letters: letters.map((l) => ({ char: l.char, val: l.val, name: l.name }))
  };
}

export function digitPermKey(n) {
  return toExactBigInt(n).toString().split("").sort().join("");
}

export function hebrewLetterKey(gemStr) {
  return gemStr.replace(/[^\u05D0-\u05EA]/g, "").split("").sort().join("");
}

export function misparKatan(n) {
  const bn = toExactBigInt(n);
  if (bn <= 0n) return 0;
  return Number((bn - 1n) % 9n) + 1;
}

export function digitCount(n) {
  const bn = toExactBigInt(n);
  if (bn < 10n) return 1;
  return bn.toString().length;
}

export function terminalFamily(n) {
  const bn = toExactBigInt(n);
  if (bn === 2n) return "ב";
  if (bn === 5n) return "ה";
  const r = Number(bn % 10n);
  if (r === 1) return "א";
  if (r === 3) return "ג";
  if (r === 7) return "ז";
  if (r === 9) return "ט";
  return String(r);
}

function sumHebPart(str) {
  let s = 0;
  for (const ch of str) {
    if (VAL_STD[ch]) s += VAL_STD[ch];
  }
  return s;
}

export function parseUserQuery(raw) {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  if (/^[\d.,\s]+$/.test(cleaned)) {
    const digitsOnly = cleaned.replace(/[.,\s]/g, "");
    if (!digitsOnly) return null;
    const big = BigInt(digitsOnly);
    if (big < 1n) return null;
    const exactVal = big <= BigInt(MAX_SAFE_N) ? Number(big) : big.toString();
    const clamped = big > BigInt(MAX_SAFE_N) ? MAX_SAFE_N : Number(big);
    return {
      type: "number",
      value: exactVal,
      number: clamped,
      exactStr: big.toString(),
      hebrewInput: null
    };
  }

  const norm = cleaned.replace(/"/g, "״").replace(/['’]/g, "׳");
  if (norm.includes("״") || norm.includes("׳")) {
    let rest = norm;
    let mil = 0;
    let tho = 0;
    if (rest.includes("״")) {
      const parts = rest.split("״");
      mil = sumHebPart(parts[0]);
      rest = parts.slice(1).join("");
    }
    if (rest.includes("׳")) {
      const parts = rest.split("׳");
      tho = sumHebPart(parts[0]);
      rest = parts.slice(1).join("");
    }
    const uni = sumHebPart(rest);
    const total = mil * 1000000 + tho * 1000 + uni;
    if (total > 0) {
      return { type: "hebrew", value: Math.min(total, MAX_SAFE_N), hebrewInput: norm };
    }
  }

  let letters = "";
  let sum = 0;
  for (const ch of norm) {
    if (VAL_STD[ch]) {
      sum += VAL_STD[ch];
      letters += ch;
    }
  }
  if (sum > 0) {
    return { type: "hebrew", value: Math.min(sum, MAX_SAFE_N), hebrewInput: letters };
  }
  return null;
}

export function generateTzerufim(hebStr, maxResults = 24) {
  const clean = hebStr.replace(/[׳'״"\s]/g, "");
  const chars = Array.from(clean);
  if (chars.length <= 1) return [clean];

  const seen = new Set();
  const results = [];

  if (chars.length <= 4) {
    function backtrack(path, used) {
      if (results.length >= maxResults) return;
      if (path.length === chars.length) {
        const s = path.join("");
        if (!seen.has(s)) { seen.add(s); results.push(s); }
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
    this.sieve = new Uint8Array(INITIAL_MAX_N);
    this.primes = []; // Los 78.498 primos < 1.000.000 (que además prueban primalidad exacta hasta 10^12!)
    this.primeToIdx = new Map();
    this.byDigitPerm = new Map();
    this.byHebrewKey = new Map();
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
    const lim = Math.floor(Math.sqrt(INITIAL_MAX_N));
    for (let i = 2; i <= lim; i++) {
      if (sieve[i]) {
        for (let j = i * i; j < INITIAL_MAX_N; j += i) sieve[j] = 0;
      }
    }

    for (let n = 2; n < INITIAL_MAX_N; n++) {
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
    }

    for (let i = 0; i < total; i++) {
      const dk = this.digitKeyCache[i];
      const hk = this.hebrewKeyCache[i];
      const dGroup = this.byDigitPerm.get(dk);
      const hGroup = this.byHebrewKey.get(hk);

      this.familySize[i] = dGroup.length;
      if (dGroup.length === 1) this.isSolitaire[i] = 1;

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

  // Test determinista exacto (cero probabilidad):
  // - < 10^12: división exacta por primos < 10^6
  // - 10^12 .. 3,186×10^23: Miller-Rabin determinista en BigInt con las 12 primeras bases primas [2..37] (Sorenson y Webster 2015)
  isPrime(n) {
    if (typeof n === "number" && (n < 2 || !Number.isFinite(n))) return false;
    const bn = toExactBigInt(n);
    if (bn < 2n) return false;
    if (bn < BigInt(INITIAL_MAX_N)) return this.sieve[Number(bn)] === 1;
    if (bn < 1000000000000n) {
      const num = Number(bn);
      const lim = Math.floor(Math.sqrt(num));
      for (let i = 0; i < this.primes.length; i++) {
        const p = this.primes[i];
        if (p > lim) break;
        if (num % p === 0) return false;
      }
      return true;
    }
    for (let i = 0; i < 168; i++) {
      const p = BigInt(this.primes[i]);
      if (bn % p === 0n) return bn === p;
    }
    let d = bn - 1n;
    let s = 0;
    while ((d & 1n) === 0n) {
      d >>= 1n;
      s++;
    }
    const bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
    for (const a of bases) {
      if (a >= bn) continue;
      let x = 1n;
      let base = a % bn;
      let exp = d;
      while (exp > 0n) {
        if (exp & 1n) x = (x * base) % bn;
        base = (base * base) % bn;
        exp >>= 1n;
      }
      if (x === 1n || x === bn - 1n) continue;
      let composite = true;
      for (let r = 1; r < s; r++) {
        x = (x * x) % bn;
        if (x === bn - 1n) {
          composite = false;
          break;
        }
      }
      if (composite) return false;
    }
    return true;
  }

  _brentPollardBig(n) {
    if (n % 2n === 0n) return 2n;
    const gcd = (a, b) => {
      while (b !== 0n) { const t = a % b; a = b; b = t; }
      return a;
    };
    for (let c = 1n; c < 64n; c++) {
      let y = 2n, r = 1n, q = 1n, g = 1n, ys = 2n, x = 2n;
      const m = 128n;
      while (g === 1n) {
        x = y;
        for (let i = 0n; i < r; i++) y = (y * y + c) % n;
        let k = 0n;
        while (k < r && g === 1n) {
          ys = y;
          const lim = m < (r - k) ? m : (r - k);
          for (let i = 0n; i < lim; i++) {
            y = (y * y + c) % n;
            const diff = x > y ? x - y : y - x;
            q = (q * diff) % n;
          }
          g = gcd(q, n);
          k += m;
        }
        r <<= 1n;
      }
      if (g === n) {
        g = 1n;
        while (g === 1n) {
          ys = (ys * ys + c) % n;
          const diff = x > ys ? x - ys : ys - x;
          g = gcd(diff, n);
        }
      }
      if (g > 1n && g < n) return g;
    }
    return n;
  }

  factorize(n) {
    const bn = toExactBigInt(n);
    if (bn < 2n) return [Number(bn)];
    const bigFactors = [];
    let x = bn;
    for (let i = 0; i < this.primes.length; i++) {
      const p = BigInt(this.primes[i]);
      if (p * p > x) break;
      while (x % p === 0n) {
        bigFactors.push(p);
        x /= p;
      }
    }
    const splitRemaining = (val) => {
      if (val <= 1n) return;
      if (val < 1000000000000n || this.isPrime(val)) {
        bigFactors.push(val);
        return;
      }
      const d = this._brentPollardBig(val);
      if (d <= 1n || d >= val) {
        bigFactors.push(val);
        return;
      }
      splitRemaining(d);
      splitRemaining(val / d);
    };
    splitRemaining(x);
    bigFactors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return bigFactors.map((f) => (f <= BigInt(MAX_SAFE_N) ? Number(f) : f.toString()));
  }

  // Encuentra permutaciones primas reales para números de 7 a 16 cifras en vivo (sin aproximar ni inventar)
  findLargePrimePermutations(n, maxFound = 40) {
    const bnInput = toExactBigInt(n);
    const sorted = bnInput.toString().split("").sort();
    const len = sorted.length;
    const results = [];
    let visitedPermutations = 0;
    const MAX_VISITS = len >= 14 ? 900 : len >= 12 ? 2000 : 8000;

    const used = new Array(len).fill(false);
    const path = [];
    const self = this;

    function dfs() {
      if (results.length >= maxFound || visitedPermutations >= MAX_VISITS) return;
      if (path.length === len) {
        visitedPermutations++;
        const last = path[len - 1];
        if (last !== "1" && last !== "3" && last !== "7" && last !== "9") return;
        const candStr = path.join("");
        const candBig = BigInt(candStr);
        const candVal = candBig <= BigInt(MAX_SAFE_N) ? Number(candBig) : candStr;
        if (self.isPrime(candVal)) {
          results.push(candVal);
        }
        return;
      }
      for (let i = 0; i < len; i++) {
        if (used[i]) continue;
        if (i > 0 && sorted[i] === sorted[i - 1] && !used[i - 1]) continue;
        if (path.length === 0 && sorted[i] === "0") continue;
        if (path.length === len - 1) {
          const c = sorted[i];
          if (c !== "1" && c !== "3" && c !== "7" && c !== "9") continue;
        }
        used[i] = true;
        path.push(sorted[i]);
        dfs();
        path.pop();
        used[i] = false;
        if (results.length >= maxFound || visitedPermutations >= MAX_VISITS) return;
      }
    }

    dfs();
    const selfVal = bnInput <= BigInt(MAX_SAFE_N) ? Number(bnInput) : bnInput.toString();
    if (this.isPrime(selfVal) && !results.some((x) => String(x) === String(selfVal))) {
      results.unshift(selfVal);
    }
    return { siblings: results, truncated: visitedPermutations >= MAX_VISITS || results.length >= maxFound };
  }

  inspectNumber(n) {
    const bn = toExactBigInt(n);
    const normVal = bn <= BigInt(MAX_SAFE_N) ? Number(bn) : bn.toString();
    const isP = this.isPrime(bn);
    const gs = toGematria(bn, false);
    const gf = toGematria(bn, true);
    const dk = digitPermKey(bn);
    const dCount = digitCount(bn);
    const hk = dCount + ":" + hebrewLetterKey(gs);

    let digitSiblings = [];
    let hebrewSiblings = [];
    let hiddenBridges = [];
    let siblingsTruncated = false;

    if (bn < BigInt(INITIAL_MAX_N)) {
      digitSiblings = this.byDigitPerm.get(dk) || [];
      hebrewSiblings = this.byHebrewKey.get(hk) || [];
      const digitSet = new Set(digitSiblings);
      hiddenBridges = hebrewSiblings.filter((p) => !digitSet.has(p));
    } else {
      const large = this.findLargePrimePermutations(bn, 36);
      digitSiblings = large.siblings;
      siblingsTruncated = large.truncated;
    }

    const compositeGaps = bn <= BigInt(MAX_9D) ? this.sampleCompositePermutations(Number(bn), 6) : [];

    return {
      n: normVal,
      exactStr: bn.toString(),
      formatted: formatExactInt(bn),
      isPrime: isP,
      factors: isP ? [normVal] : this.factorize(bn),
      digits: dCount,
      gematria: gs,
      gematriaSofit: gf,
      misparKatan: misparKatan(bn),
      terminal: terminalFamily(bn),
      digitKey: dk,
      hebrewLetters: hebrewLetterKey(gs),
      digitSiblings,
      siblingsTruncated,
      hebrewSiblings,
      hiddenBridges,
      compositeGaps,
      tavThree: decomposeTavPlus3Letters(bn),
      tzerufim: generateTzerufim(gs, 18)
    };
  }

  sampleCompositePermutations(n, maxGaps = 6) {
    const s = String(n);
    if (s.length < 2 || s.length > 9) return [];
    const chars = s.split("");
    const seen = new Set([n]);
    const gaps = [];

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
