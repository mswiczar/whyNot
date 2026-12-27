// primes9dWorker.js — Lector de disco (data/primes_9d_halfgaps.bin.gz + IndexedDB)
// Descomprime los 50.847.534 primos reales de 1 a 9 cifras y calcula coordenadas 3D 100% exactas (cero azar).

const DB_NAME = "whyNotPrimesDiskDB";
const STORE_NAME = "files";
const FILE_KEY = "primes_9d_halfgaps_v1";

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openIDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbPut(key, val) {
  try {
    const db = await openIDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Si el navegador está en modo privado estricto, continúa sin fallar
  }
}

let cachedHalfGaps = null; // Uint8Array(50,847,532) en RAM del Worker una vez leído de disco

async function ensureHalfGapsLoaded() {
  if (cachedHalfGaps) return cachedHalfGaps;

  // 1) Intentar leer del disco local del navegador (IndexedDB)
  let compressedBytes = await idbGet(FILE_KEY);
  if (compressedBytes) {
    self.postMessage({ type: "progress", text: "Leyendo base de 9 cifras desde tu disco local (IndexedDB)…" });
  } else {
    self.postMessage({ type: "progress", text: "Descargando archivo de disco primes_9d_halfgaps.bin.gz (29 MB)…" });
    const resp = await fetch("./data/primes_9d_halfgaps.bin.gz");
    if (!resp.ok) throw new Error(`HTTP ${resp.status} al leer primes_9d_halfgaps.bin.gz`);
    const buf = await resp.arrayBuffer();
    compressedBytes = new Uint8Array(buf);
    // Guardar en disco local para que la próxima vez no descargue nada
    idbPut(FILE_KEY, compressedBytes);
  }

  // Verificar cabecera mágica GZIP (0x1f 0x8b) por si el servidor ya descomprimió o no
  if (compressedBytes[0] === 0x1f && compressedBytes[1] === 0x8b) {
    self.postMessage({ type: "progress", text: "Descomprimiendo los 50.847.534 primos en memoria…" });
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([compressedBytes]).stream().pipeThrough(ds);
    const ab = await new Response(stream).arrayBuffer();
    cachedHalfGaps = new Uint8Array(ab);
  } else {
    cachedHalfGaps = compressedBytes;
  }

  return cachedHalfGaps;
}

const BOUNDS = {
  7: { limit: 10000000, exactTotal: 664579, stride: 1 },     // 100% de los 664.579 primos en GPU!
  8: { limit: 100000000, exactTotal: 5761455, stride: 4 },   // 1 de cada 4 exacto (1.440.364 puntos reales, cero azar)
  9: { limit: 1000000000, exactTotal: 50847534, stride: 34 } // 1 de cada 34 exacto (1.495.516 puntos reales, cero azar)
};

// Colores exactos por terminación real (א=1, ג=3, ז=7, ט=9, ב=2, ה=5)
function colorForPrime(p) {
  if (p === 2) return [0.984, 0.443, 0.522];
  if (p === 5) return [0.992, 0.878, 0.278];
  const r = p % 10;
  if (r === 1) return [0.984, 0.749, 0.141]; // א oro
  if (r === 3) return [0.220, 0.741, 0.973]; // ג cian
  if (r === 7) return [0.753, 0.518, 0.988]; // ז violeta
  return [0.204, 0.827, 0.600];              // ט esmeralda (9)
}

// Coordenadas 100% deterministas de las 22 posiciones horizontales (א..ת) sin base posicional:
// X = columna característica entre las 22 letras (ד=4, ו=6, ח=8 quedan 100% vacías; ב=2 y ה=5 solo en L=1)
// Y = altura exacta del Piso Vertical L_min(p) = floor(p/400) + w(p mod 400)
// Z = capa exacta de Forma Mínima (I..IV) + desplazamiento de unidad {1,3,7,9}
function vertical22Coords(p, maxFloor) {
  const q = Math.floor(p / 400);
  const r = p % 400;
  const h = Math.floor(r / 100);
  const t = Math.floor(r / 10) % 10;
  const u = r % 10;
  const w = (h > 0 ? 1 : 0) + (t > 0 ? 1 : 0) + (u > 0 ? 1 : 0);
  const L = q + w;
  let colIdx = 22;
  let shapeId = 4;
  if (L === 1) {
    shapeId = 0;
    colIdx = u;
  } else if (h === 0 && t === 0) {
    shapeId = 1;
    colIdx = 22;
  } else if (h === 0) {
    shapeId = 2;
    colIdx = 9 + t;
  } else if (t === 0) {
    shapeId = 3;
    colIdx = 18 + h;
  } else {
    shapeId = 4;
    colIdx = u;
  }
  const x = (((colIdx - 1) / 21.0) - 0.5) * 154.0;
  const y = ((L / Math.max(1, maxFloor)) - 0.5) * 136.0;
  const z = ((shapeId - 2.5) * 22.0) + (((u - 5.0) / 4.0) * 4.5);
  return [x, y, z];
}

self.onmessage = async (ev) => {
  const { digits } = ev.data;
  try {
    const spec = BOUNDS[digits];
    if (!spec) return;

    const gaps = await ensureHalfGapsLoaded();
    self.postMessage({ type: "progress", text: `Calculando coordenadas reales exactas hasta ${digits} cifras…` });

    const maxVal = spec.limit;
    const stride = spec.stride;
    const maxMillions = Math.max(1, maxVal / 1000000);
    const maxFloor = Math.ceil(maxVal / 400) + 2;

    // Contar exactamente cuántos puntos entrarán con este paso uniforme
    const estCount = Math.ceil(spec.exactTotal / stride) + 2;
    const pos1D = new Float32Array(estCount * 3);
    const posCube = new Float32Array(estCount * 3);
    const posNine = new Float32Array(estCount * 3);
    const posVert22 = new Float32Array(estCount * 3);
    const colors = new Float32Array(estCount * 3);
    const sizes = new Float32Array(estCount);
    const primeVals = new Uint32Array(estCount);

    let outIdx = 0;
    let totalRead = 0;

    const emitPrime = (p) => {
      if (totalRead % stride !== 0) {
        totalRead++;
        return;
      }
      totalRead++;

      // 1) Recta 1D Lineal Real (cero logaritmo oculto)
      pos1D[outIdx * 3] = ((p / maxVal) - 0.5) * 240.0;
      pos1D[outIdx * 3 + 1] = 0.0;
      pos1D[outIdx * 3 + 2] = 0.0;

      // 2) Cubo Real de las 3 Octavas de Guematría: X = Unidades (0..999), Z = Miles ׳ (0..999), Y = Millones ״ (0..maxMillions)
      const uBlock = p % 1000;
      const kBlock = Math.floor(p / 1000) % 1000;
      const mBlock = Math.floor(p / 1000000);

      posCube[outIdx * 3] = ((uBlock / 999.0) - 0.5) * 130.0;
      posCube[outIdx * 3 + 1] = ((mBlock / maxMillions) - 0.5) * 130.0;
      posCube[outIdx * 3 + 2] = ((kBlock / 999.0) - 0.5) * 130.0;

      // 3) Las 9 Hojas Reales del Alef-Bet (Mispar Katán exacto sin jitter ni cuadrados falsos)
      const mk = ((p - 1) % 9) + 1;
      const angle = ((mk - 1) / 9.0) * Math.PI * 2.0;
      const rad = 8.0 + Math.cbrt(p / maxVal) * 96.0;
      const height = ((p / maxVal) - 0.5) * 110.0;

      posNine[outIdx * 3] = Math.cos(angle) * rad;
      posNine[outIdx * 3 + 1] = height;
      posNine[outIdx * 3 + 2] = Math.sin(angle) * rad;

      // 4) Torre Vertical de 22 Columnas Sin Base (א..ת × Piso L_min × Forma Mínima I..IV)
      const [vx, vy, vz] = vertical22Coords(p, maxFloor);
      posVert22[outIdx * 3] = vx;
      posVert22[outIdx * 3 + 1] = vy;
      posVert22[outIdx * 3 + 2] = vz;

      const [cr, cg, cb] = colorForPrime(p);
      colors[outIdx * 3] = cr;
      colors[outIdx * 3 + 1] = cg;
      colors[outIdx * 3 + 2] = cb;

      sizes[outIdx] = stride === 1 ? 0.85 : 0.72;
      primeVals[outIdx] = p;
      outIdx++;
    };

    emitPrime(2);
    if (3 < maxVal) emitPrime(3);

    let p = 3;
    for (let i = 0; i < gaps.length; i++) {
      p += (gaps[i] << 1);
      if (p >= maxVal) break;
      emitPrime(p);
    }

    // Recortar vistas exactas a outIdx
    const final1D = pos1D.slice(0, outIdx * 3);
    const finalCube = posCube.slice(0, outIdx * 3);
    const finalNine = posNine.slice(0, outIdx * 3);
    const finalVert22 = posVert22.slice(0, outIdx * 3);
    const finalCol = colors.slice(0, outIdx * 3);
    const finalSizes = sizes.slice(0, outIdx);
    const finalPrimes = primeVals.slice(0, outIdx);

    self.postMessage(
      {
        type: "ready",
        digits,
        totalVerified: totalRead,
        renderedCount: outIdx,
        stride,
        pos1D: final1D,
        posCube: finalCube,
        posNine: finalNine,
        posVert22: finalVert22,
        colors: finalCol,
        sizes: finalSizes,
        primes: finalPrimes
      },
      [final1D.buffer, finalCube.buffer, finalNine.buffer, finalVert22.buffer, finalCol.buffer, finalSizes.buffer, finalPrimes.buffer]
    );
  } catch (err) {
    self.postMessage({ type: "error", message: err.message });
  }
};
