// planetarium.js — Motor WebGL 4D (Three.js + Shaders en GPU) para los 78.498 primos

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { digitCount, misparKatan, terminalFamily, toGematria } from "./gematria.js";

// Paleta por familia de letra final (א, ג, ז, ט + chispas ב, ה + solitarios)
const FAMILY_COLORS = {
  "א": new THREE.Color("#fbbf24"), // Oro solar (1)
  "ג": new THREE.Color("#38bdf8"), // Cian celeste (3)
  "ז": new THREE.Color("#c084fc"), // Violeta místico (7)
  "ט": new THREE.Color("#34d399"), // Esmeralda (9)
  "ב": new THREE.Color("#fb7185"), // Chispa rosa-blanca (2)
  "ה": new THREE.Color("#fde047")  // Chispa ámbar (5)
};
const SOLITAIRE_COLOR = new THREE.Color("#f43f5e");
const BRIDGE_COLOR = new THREE.Color("#f472b6");

function hashString01(str, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosConstellation;
  attribute vec3 aPosTower;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aDigits;
  attribute float aPhase;
  attribute float aFlags; // bit0: solitaire, bit1: tBridge

  uniform float uUnflatten;
  uniform float uTopology; // 0 = Constellations, 1 = 9-Archetype Tower
  uniform float uTime;
  uniform float uMaxDigits;
  uniform float uFilterMode; // 0 = all, 1 = solitaires, 2 = t-bridges
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float visible = 1.0;
    if (aDigits > uMaxDigits + 0.1) visible = 0.0;

    float isSol = mod(aFlags, 2.0);
    float isBridge = floor(aFlags / 2.0);
    if (uFilterMode > 0.5 && uFilterMode < 1.5 && isSol < 0.5) visible = 0.0;
    if (uFilterMode > 1.5 && isBridge < 0.5) visible = 0.0;

    vec3 target3D = mix(aPosConstellation, aPosTower, uTopology);

    // Transición suave tipo curva S al desaplanar la recta numérica 1D -> 3D
    float t = smoothstep(0.0, 1.0, uUnflatten);
    // Pequeño arco helicoidal durante el plegado para que se sienta vivo
    float foldArc = sin(t * 3.14159265) * 8.0;
    vec3 midOffset = vec3(0.0, sin(aPhase * 6.2831 + uTime * 0.6) * foldArc, cos(aPhase * 6.2831) * foldArc);
    vec3 pos = mix(position, target3D, t) + midOffset * (1.0 - abs(2.0 * t - 1.0));

    // Respiración 4D en el tiempo (ondas de resonancia por familia de permutación)
    float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + aPhase * 6.2831853);
    float breathe = 1.0 + 0.018 * t * sin(uTime * 0.9 + aPhase * 12.56);
    pos *= breathe;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(12.0, -mvPosition.z);
    float pulseBoost = 1.0 + 0.38 * pow(pulse, 3.0) * t;
    gl_PointSize = visible * aSize * pulseBoost * uPixelRatio * (145.0 / dist);
    gl_PointSize = clamp(gl_PointSize, 0.0, 36.0);

    vColor = aColor * (0.88 + 0.35 * pow(pulse, 2.0));
    vAlpha = visible * (0.72 + 0.28 * pulse);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.02) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv);
    if (r > 0.5) discard;

    float core = smoothstep(0.5, 0.05, r);
    float halo = pow(core, 1.7);
    vec3 finalCol = mix(vColor, vec3(1.0), smoothstep(0.22, 0.0, r) * 0.55);
    gl_FragColor = vec4(finalCol, halo * vAlpha);
  }
`;

export class Planetarium4D {
  constructor(canvas, labelsContainer, db, onPrimePicked) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.db = db;
    this.onPrimePicked = onPrimePicked;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050712, 0.0022);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 1600);
    this.camera.position.set(0, 34, 155);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false
    });
    this.renderer.setClearColor(0x050712, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 520;
    this.controls.minDistance = 8;

    this.unflattenTarget = 0.0;
    this.unflattenCurrent = 0.0;
    this.topologyTarget = 0.0;
    this.topologyCurrent = 0.0;
    this.timePlaying = true;
    this.simTime = 0;

    this.pointsMesh = null;
    this.material = null;
    this.numberLineGuide = null;
    this.towerGuides = null;

    // Constelación activa holográfica
    this.rigGroup = new THREE.Group();
    this.scene.add(this.rigGroup);
    this.rigNodes = []; // { mesh, labelEl, data, pos }
    this.timeOrb = null;
    this.activeStepIdx = -1;

    // Animación suave de cámara
    this.camAnim = null;

    this.pos1D = null;
    this.posConstellation = null;
    this.posTower = null;

    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Points.threshold = 1.6;
    this.pointerDownPos = { x: 0, y: 0 };

    this.buildLightsAndGuides();
    this.buildPrimeCosmos();
    this.bindEvents();
  }

  buildLightsAndGuides() {
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    this.scene.add(amb);

    // Guía sutil de la recta numérica 1D (visible cuando está aplanada)
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-135, 0, 0),
      new THREE.Vector3(135, 0, 0)
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.65
    });
    this.numberLineGuide = new THREE.Line(lineGeo, lineMat);
    this.scene.add(this.numberLineGuide);

    // Anillos de las 6 octavas / órdenes de cifras
    this.towerGuides = new THREE.Group();
    const radii = [7, 16, 29, 47, 71, 102];
    radii.forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 0.12, r + 0.12, 96);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: idx === 2 || idx === 5 ? 0x38bdf8 : 0x1e293b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 2 || idx === 5 ? 0.22 : 0.12
      });
      this.towerGuides.add(new THREE.Mesh(ringGeo, ringMat));
    });
    this.towerGuides.visible = false;
    this.scene.add(this.towerGuides);
  }

  buildPrimeCosmos() {
    const primes = this.db.primes;
    const count = primes.length; // 78,498

    const pos1D = new Float32Array(count * 3);
    const posConst = new Float32Array(count * 3);
    const posTower = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const digitsArr = new Float32Array(count);
    const phases = new Float32Array(count);
    const flags = new Float32Array(count);

    // Precalcular centroide 3D por familia de permutación para agrupar hermanos de verdad
    const familyCentroids = new Map();
    const shellRadii = [0, 6.5, 16.0, 29.0, 47.0, 71.0, 102.0];

    const FAMILY_BASE_ANGLE = {
      "א": 0,
      "ג": Math.PI * 0.5,
      "ז": Math.PI,
      "ט": Math.PI * 1.5,
      "ב": Math.PI * 0.25,
      "ה": Math.PI * 1.25
    };

    for (const [dk, members] of this.db.byDigitPerm.entries()) {
      const first = members[0];
      const d = digitCount(first);
      const rBase = shellRadii[d];
      const h1 = hashString01(dk, 11);
      const h2 = hashString01(dk, 37);
      const h3 = hashString01(dk, 73);

      // Ángulo dominante según proporción de terminaciones א, ג, ז, ט en la familia
      let vx = 0, vz = 0;
      for (let m = 0; m < members.length; m++) {
        const tf = terminalFamily(members[m]);
        const ang = FAMILY_BASE_ANGLE[tf] ?? 0;
        vx += Math.cos(ang);
        vz += Math.sin(ang);
      }
      let theta = Math.atan2(vz, vx) + (h1 - 0.5) * 0.85;
      if (d === 1) theta = h1 * Math.PI * 2;

      // Elevación Y: familias grandes suben a las coronas polares; solitarios quedan en el cinturón ecuatorial
      const multNorm = Math.min(1, Math.log2(members.length) / (d <= 3 ? 2.2 : d === 4 ? 3.5 : d === 5 ? 5.3 : 7.2));
      const sign = h2 < 0.5 ? -1 : 1;
      const phi = members.length === 1
        ? (h3 - 0.5) * 0.14 // cinturón ecuatorial limpio para solitarios
        : sign * (0.18 + multNorm * 1.05) + (h3 - 0.5) * 0.16;

      const r = rBase + (h2 - 0.5) * (d >= 5 ? 7.5 : 3.2);
      const cx = r * Math.cos(phi) * Math.cos(theta);
      const cy = r * Math.sin(phi);
      const cz = r * Math.cos(phi) * Math.sin(theta);

      familyCentroids.set(dk, { cx, cy, cz, phase: h1, members });
    }

    // Asignar cada uno de los 78.498 primos
    const familyLocalIdx = new Map();
    const logMax = Math.log(1000000);

    for (let i = 0; i < count; i++) {
      const p = primes[i];
      const d = digitCount(p);
      const dk = this.db.digitKeyCache[i];
      const fam = familyCentroids.get(dk);
      const kIdx = familyLocalIdx.get(dk) || 0;
      familyLocalIdx.set(dk, kIdx + 1);

      // 1) Coordenada en la Recta Numérica 1D aplanada (escala logarítmica para ver de 2 a 999.983 sin aplastar las primeras cifras)
      const x1d = ((Math.log(p) / logMax) - 0.5) * 250.0;
      pos1D[i * 3] = x1d;
      pos1D[i * 3 + 1] = 0.0;
      pos1D[i * 3 + 2] = 0.0;

      // 2) Coordenada 3D en Constelación de Permutaciones
      const mLen = fam.members.length;
      let ox = 0, oy = 0, oz = 0;
      if (mLen > 1) {
        // Distribuir hermanos en una micro-esfera de Fibonacci alrededor del centroide de la familia
        const localR = Math.min(4.6, 0.55 + Math.cbrt(mLen) * 0.58);
        const golden = Math.PI * (3 - Math.sqrt(5));
        const yNorm = mLen === 2 ? (kIdx === 0 ? -0.6 : 0.6) : 1 - (kIdx / (mLen - 1)) * 2;
        const radAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
        const ang = golden * kIdx;
        ox = Math.cos(ang) * radAtY * localR;
        oy = yNorm * localR;
        oz = Math.sin(ang) * radAtY * localR;
      }
      posConst[i * 3] = fam.cx + ox;
      posConst[i * 3 + 1] = fam.cy + oy;
      posConst[i * 3 + 2] = fam.cz + oz;

      // 3) Coordenada 3D en la Torre de 9 Arquetipos (Mispar Katán 1..9 × 6 octavas)
      // Muestra los 3 cañones vacíos en 3, 6 y 9!
      const mk = misparKatan(p); // 1..9
      const colAngle = ((mk - 1) / 9) * Math.PI * 2;
      const withinOctave = (Math.log10(p) - (d - 1)); // 0..1 dentro de la cifra
      const jitter = (hashString01(String(p), 97) - 0.5) * 0.22;
      const towerRadius = 18.0 + d * 8.5;
      const towerY = -58.0 + ((d - 1) + withinOctave) * 21.0;
      posTower[i * 3] = Math.cos(colAngle + jitter) * towerRadius;
      posTower[i * 3 + 1] = towerY;
      posTower[i * 3 + 2] = Math.sin(colAngle + jitter) * towerRadius;

      // Color y tamaño
      const isSol = this.db.isSolitaire[i] === 1;
      const isBridge = this.db.hasTBridge[i] === 1;
      const tf = terminalFamily(p);
      let col = FAMILY_COLORS[tf] || FAMILY_COLORS["א"];
      if (isSol && d >= 3) {
        col = SOLITAIRE_COLOR;
      } else if (isBridge) {
        col = col.clone().lerp(BRIDGE_COLOR, 0.45);
      }

      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      sizes[i] = d <= 2 ? 4.4 : d === 3 ? 3.2 : d === 4 ? 2.3 : d === 5 ? 1.55 : 1.05;
      if (isSol && d >= 3) sizes[i] *= 1.45;
      if (isBridge) sizes[i] *= 1.25;

      digitsArr[i] = d;
      phases[i] = fam.phase;
      flags[i] = (isSol ? 1 : 0) + (isBridge ? 2 : 0);
    }

    this.pos1D = pos1D;
    this.posConstellation = posConst;
    this.posTower = posTower;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos1D, 3));
    geo.setAttribute("aPosConstellation", new THREE.BufferAttribute(posConst, 3));
    geo.setAttribute("aPosTower", new THREE.BufferAttribute(posTower, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aDigits", new THREE.BufferAttribute(digitsArr, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aFlags", new THREE.BufferAttribute(flags, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uUnflatten: { value: 0.0 },
        uTopology: { value: 0.0 },
        uTime: { value: 0.0 },
        uMaxDigits: { value: 5.0 }, // 1-5 cifras por defecto (9.592 primos), subible a 6 (78.498) con 1 clic
        uFilterMode: { value: 0.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      }
    });

    this.pointsMesh = new THREE.Points(geo, this.material);
    this.pointsMesh.frustumCulled = false;
    this.scene.add(this.pointsMesh);
  }

  getCurrentPrimePosition(idx) {
    const t = THREE.MathUtils.smoothstep(this.unflattenCurrent, 0, 1);
    const x1 = this.pos1D[idx * 3];
    const y1 = this.pos1D[idx * 3 + 1];
    const z1 = this.pos1D[idx * 3 + 2];

    const xc = this.posConstellation[idx * 3];
    const yc = this.posConstellation[idx * 3 + 1];
    const zc = this.posConstellation[idx * 3 + 2];

    const xt = this.posTower[idx * 3];
    const yt = this.posTower[idx * 3 + 1];
    const zt = this.posTower[idx * 3 + 2];

    const tx = THREE.MathUtils.lerp(xc, xt, this.topologyCurrent);
    const ty = THREE.MathUtils.lerp(yc, yt, this.topologyCurrent);
    const tz = THREE.MathUtils.lerp(zc, zt, this.topologyCurrent);

    const v = new THREE.Vector3(
      THREE.MathUtils.lerp(x1, tx, t),
      THREE.MathUtils.lerp(y1, ty, t),
      THREE.MathUtils.lerp(z1, tz, t)
    );
    if (this.pointsMesh && this.pointsMesh.rotation.y !== 0) {
      v.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.pointsMesh.rotation.y);
    }
    return v;
  }

  // Construye el holograma 3D detallado de una constelación seleccionada (cubos 7/8, cuartetos, puentes ת, etc.)
  focusConstellation(spec) {
    // Limpiar rig anterior
    while (this.rigGroup.children.length > 0) {
      const ch = this.rigGroup.children[0];
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) ch.material.dispose();
      this.rigGroup.remove(ch);
    }
    this.labelsContainer.innerHTML = "";
    this.rigNodes = [];
    this.activeStepIdx = -1;

    if (!spec || (!spec.primes?.length && !spec.anchorNumber)) return;

    // Determinar centro del holograma cerca del primer primo en el espacio 3D actual (o en el origen si está plano)
    let center = new THREE.Vector3(0, 14, 0);
    const firstP = spec.primes?.[0];
    if (firstP && this.db.primeToIdx.has(firstP)) {
      const pIdx = this.db.primeToIdx.get(firstP);
      if (this.unflattenTarget < 0.25) {
        this.setUnflatten(1.0);
      }
      const rawPos = new THREE.Vector3(
        this.posConstellation[pIdx * 3],
        this.posConstellation[pIdx * 3 + 1],
        this.posConstellation[pIdx * 3 + 2]
      );
      const rawTower = new THREE.Vector3(
        this.posTower[pIdx * 3],
        this.posTower[pIdx * 3 + 1],
        this.posTower[pIdx * 3 + 2]
      );
      center = rawPos.lerp(rawTower, this.topologyTarget);
    }

    // Armar lista de nodos del holograma (primos + vértices rotos compuestos)
    const items = [];
    const baseDigitKey = spec.primes?.length ? String(spec.primes[0]).split("").sort().join("") : "";

    for (const p of (spec.primes || []).slice(0, 24)) {
      const dk = String(p).split("").sort().join("");
      items.push({
        number: p,
        isPrime: true,
        isBridge: dk !== baseDigitKey,
        gematria: toGematria(p, false),
        gematriaSofit: toGematria(p, true),
        terminal: terminalFamily(p)
      });
    }
    for (const gap of (spec.missing || []).slice(0, 4)) {
      items.push({
        number: gap.number,
        isPrime: false,
        isBridge: false,
        gematria: gap.gematria || toGematria(gap.number, false),
        gematriaSofit: gap.gematriaSofit || gap.gematria_sofit || toGematria(gap.number, true),
        factors: gap.factors
      });
    }

    if (items.length === 0 && spec.anchorNumber) {
      items.push({
        number: spec.anchorNumber,
        isPrime: this.db.isPrime(spec.anchorNumber),
        isBridge: false,
        gematria: toGematria(spec.anchorNumber, false),
        gematriaSofit: toGematria(spec.anchorNumber, true),
        factors: spec.factors
      });
    }

    // Geometría sagrada local según cantidad de vértices:
    // 8 nodos (ej. Cubo 7/8 + 1 roto) -> Cubo 3D real!
    // 4 nodos (ej. Cuarteto 2x2) -> Cuadrado / Tetraedro!
    // 12 nodos (ej. Puente ת de 12 primos) -> Doble hexágono entrelazado!
    const n = items.length;
    const scale = n <= 4 ? 5.2 : n === 8 ? 5.8 : 7.8;
    const localPositions = [];

    if (n === 8) {
      // Al ordenar ascendentemente los 8 números del cubo CDU׳CDU, el índice 0..7 coincide con los 3 bits (centena, decena, unidad)!
      items.sort((a, b) => a.number - b.number);
      for (let idx = 0; idx < 8; idx++) {
        const bx = (idx & 1) ? 1 : -1;
        const by = (idx & 2) ? 1 : -1;
        const bz = (idx & 4) ? 1 : -1;
        localPositions.push(new THREE.Vector3(bx * scale * 0.65, by * scale * 0.65, bz * scale * 0.65));
      }
    } else if (n === 4) {
      const sq = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]];
      sq.forEach(([x, y, z]) => localPositions.push(new THREE.Vector3(x * scale * 0.7, y, z * scale * 0.7)));
    } else if (n === 12) {
      for (let i = 0; i < 12; i++) {
        const ring = i < 6 ? 0 : 1;
        const ang = ((i % 6) / 6) * Math.PI * 2 + ring * (Math.PI / 6);
        const y = ring === 0 ? -2.6 : 2.6;
        localPositions.push(new THREE.Vector3(Math.cos(ang) * scale, y, Math.sin(ang) * scale));
      }
    } else if (n === 1) {
      localPositions.push(new THREE.Vector3(0, 0, 0));
    } else {
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const y = Math.sin(ang * 2) * (n > 6 ? 2.2 : 0.8);
        localPositions.push(new THREE.Vector3(Math.cos(ang) * scale, y, Math.sin(ang) * scale));
      }
    }

    // Crear esferas/cubos y etiquetas flotantes nítidas
    const sphereGeo = new THREE.SphereGeometry(0.62, 24, 24);
    const brokenGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);

    items.forEach((item, idx) => {
      const pos = center.clone().add(localPositions[idx]);
      let mesh;
      if (item.isPrime) {
        const baseCol = item.isBridge
          ? BRIDGE_COLOR
          : (FAMILY_COLORS[item.terminal] || FAMILY_COLORS["א"]);
        const mat = new THREE.MeshBasicMaterial({ color: baseCol });
        mesh = new THREE.Mesh(sphereGeo, mat);
      } else {
        const edges = new THREE.EdgesGeometry(brokenGeo);
        mesh = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 })
        );
      }
      mesh.position.copy(pos);
      this.rigGroup.add(mesh);

      const el = document.createElement("button");
      el.type = "button";
      el.className = `holo-label ${item.isPrime ? (item.isBridge ? "is-bridge" : "is-prime") : "is-broken"}`;
      el.innerHTML = `<span class="heb" dir="rtl">${item.gematria}</span><span class="num">${item.number.toLocaleString("es-ES")}</span>`;
      el.title = item.isPrime
        ? `${item.number} (${item.gematria} / ${item.gematriaSofit})`
        : `Hueco compuesto ${item.number}: ${item.factors || ""}`;
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (this.onPrimePicked) this.onPrimePicked(item.number);
      });
      this.labelsContainer.appendChild(el);

      this.rigNodes.push({ mesh, labelEl: el, data: item, pos });
    });

    // Conectar aristas: doradas para permutaciones decimales, magenta eléctrico para Puentes Ocultos de la ת!
    const stdPoints = [];
    const bridgePoints = [];
    const brokenPoints = [];

    if (n === 8) {
      // Aristas exactas de un cubo 3D (difieren en 1 bit)
      for (let i = 0; i < 8; i++) {
        for (let bit = 0; bit < 3; bit++) {
          const j = i ^ (1 << bit);
          if (i < j) {
            const targetArr = (!items[i].isPrime || !items[j].isPrime) ? brokenPoints : stdPoints;
            targetArr.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          }
        }
      }
    } else {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (n > 10 && j - i > 2 && !(i === 0 && j === n - 1) && Math.abs(j - i) !== 6) continue;
          const a = items[i];
          const b = items[j];
          if (!a.isPrime || !b.isPrime) {
            brokenPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          } else {
            const sameDec = String(a.number).split("").sort().join("") === String(b.number).split("").sort().join("");
            if (!sameDec) {
              bridgePoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
            } else {
              stdPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
            }
          }
        }
      }
    }

    const addLines = (pts, color, opacity) => {
      if (!pts.length) return;
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      this.rigGroup.add(new THREE.LineSegments(g, m));
    };

    addLines(stdPoints, 0xfbbf24, 0.45);
    addLines(bridgePoints, 0xf472b6, 0.85);
    addLines(brokenPoints, 0xf43f5e, 0.4);

    // Orbe cursor del Tiempo (viaja entre las permutaciones)
    const orbGeo = new THREE.SphereGeometry(0.95, 24, 24);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    this.timeOrb = new THREE.Mesh(orbGeo, orbMat);
    this.timeOrb.position.copy(this.rigNodes[0].pos);
    this.rigGroup.add(this.timeOrb);

    // Volar suavemente la cámara hacia la constelación
    const dir = center.clone().normalize();
    if (dir.lengthSq() < 0.01) dir.set(0, 0.3, 1).normalize();
    const camOffset = dir.multiplyScalar(scale * 3.3 + 10).add(new THREE.Vector3(0, scale * 1.15, 0));
    this.flyTo(center, center.clone().add(camOffset));
  }

  highlightRigStep(stepIdx) {
    if (!this.rigNodes.length) return;
    const idx = ((stepIdx % this.rigNodes.length) + this.rigNodes.length) % this.rigNodes.length;
    this.activeStepIdx = idx;

    this.rigNodes.forEach((node, i) => {
      const active = i === idx;
      node.labelEl.classList.toggle("is-active", active);
      node.mesh.scale.setScalar(active ? 1.75 : 1.0);
    });

    if (this.timeOrb) {
      this.timeOrb.position.copy(this.rigNodes[idx].pos);
    }
    return this.rigNodes[idx].data;
  }

  flyTo(targetPos, cameraPos) {
    this.camAnim = {
      startTarget: this.controls.target.clone(),
      endTarget: targetPos.clone(),
      startPos: this.camera.position.clone(),
      endPos: cameraPos.clone(),
      progress: 0
    };
  }

  resetCameraOverview() {
    this.labelsContainer.innerHTML = "";
    while (this.rigGroup.children.length > 0) {
      this.rigGroup.remove(this.rigGroup.children[0]);
    }
    this.rigNodes = [];
    const dist = this.unflattenTarget < 0.2 ? 155 : 185;
    this.flyTo(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 42, dist));
  }

  setUnflatten(val) {
    this.unflattenTarget = THREE.MathUtils.clamp(val, 0, 1);
    this.towerGuides.visible = this.unflattenTarget > 0.15;
    if (this.numberLineGuide) {
      this.numberLineGuide.material.opacity = Math.max(0.08, 0.65 * (1 - this.unflattenTarget));
    }
  }

  setTopology(val) {
    this.topologyTarget = val;
  }

  setMaxDigits(d) {
    this.material.uniforms.uMaxDigits.value = d;
  }

  setFilterMode(mode) {
    this.material.uniforms.uFilterMode.value = mode;
  }

  setTimePlaying(playing) {
    this.timePlaying = playing;
  }

  bindEvents() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener("pointerup", (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 25) return; // Fue arrastre de cámara, no clic

      const rect = this.canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(mouse, this.camera);

      // Buscar el primo visible más cercano al rayo
      const maxD = this.material.uniforms.uMaxDigits.value;
      const fMode = this.material.uniforms.uFilterMode.value;
      const primes = this.db.primes;

      let bestPrime = null;
      let bestDistSq = 2.6; // umbral en unidades 3D
      const ray = this.raycaster.ray;
      const tmp = new THREE.Vector3();

      for (let i = 0; i < primes.length; i++) {
        const p = primes[i];
        const d = digitCount(p);
        if (d > maxD) break; // primes están ordenados!
        if (fMode === 1 && !this.db.isSolitaire[i]) continue;
        if (fMode === 2 && !this.db.hasTBridge[i]) continue;

        const pos = this.getCurrentPrimePosition(i);
        // Solo puntos delante de la cámara
        tmp.copy(pos).sub(ray.origin);
        if (tmp.dot(ray.direction) <= 0) continue;

        const dSq = ray.distanceSqToPoint(pos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestPrime = p;
        }
      }

      if (bestPrime && this.onPrimePicked) {
        this.onPrimePicked(bestPrime);
      }
    });
  }

  updateLabelsProjection() {
    if (!this.rigNodes.length) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = new THREE.Vector3();

    for (const node of this.rigNodes) {
      v.copy(node.pos).project(this.camera);
      if (v.z > 1.0) {
        node.labelEl.style.display = "none";
        continue;
      }
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      node.labelEl.style.display = "inline-flex";
      node.labelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 18).toFixed(1)}px, 0) translateX(-50%)`;
    }
  }

  tick(dt) {
    this.unflattenCurrent += (this.unflattenTarget - this.unflattenCurrent) * Math.min(1, dt * 4.2);
    this.topologyCurrent += (this.topologyTarget - this.topologyCurrent) * Math.min(1, dt * 4.0);

    if (this.timePlaying) {
      this.simTime += dt;
      // Leve rotación 4D cósmica cuando está desaplanado y sin animación de cámara activa
      if (this.unflattenCurrent > 0.4 && !this.camAnim && this.rigNodes.length === 0) {
        this.pointsMesh.rotation.y += dt * 0.045;
      } else {
        this.pointsMesh.rotation.y *= (1 - Math.min(1, dt * 5));
      }
    }

    this.material.uniforms.uUnflatten.value = this.unflattenCurrent;
    this.material.uniforms.uTopology.value = this.topologyCurrent;
    this.material.uniforms.uTime.value = this.simTime;

    if (this.camAnim) {
      this.camAnim.progress = Math.min(1, this.camAnim.progress + dt * 1.65);
      const ease = 1 - Math.pow(1 - this.camAnim.progress, 3);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, ease);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, ease);
      if (this.camAnim.progress >= 1) this.camAnim = null;
    }

    this.controls.update();
    this.updateLabelsProjection();
    this.renderer.render(this.scene, this.camera);
  }
}
