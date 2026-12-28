// planetarium.js — Motor WebGL 4D 100% Determinista ("Cero Mentiras": sin azar, sin jitter, sin esferas inventadas)

import * as THREE from "three";
import { pick, count as displayCount } from "./demo-language.js";
import { englishFactors } from "./demo-catalog-en.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { digitCount, formatExactInt, misparKatan, terminalFamily, toExactBigInt, toGematria, toMinimalGematria } from "./gematria.js?v=3.0.0";

const FAMILY_COLORS = {
  "א": new THREE.Color("#fbbf24"), // Oro (…1)
  "ג": new THREE.Color("#38bdf8"), // Cian (…3)
  "ז": new THREE.Color("#c084fc"), // Violeta (…7)
  "ט": new THREE.Color("#34d399"), // Esmeralda (…9)
  "ב": new THREE.Color("#fb7185"), // Chispa 2
  "ה": new THREE.Color("#fde047")  // Chispa 5
};
const SOLITAIRE_COLOR = new THREE.Color("#f43f5e");
const BRIDGE_COLOR = new THREE.Color("#f472b6");

const SCALE_MAX_VAL = {
  3: 1000,
  4: 10000,
  5: 100000,
  6: 1000000,
  7: 10000000,
  8: 100000000,
  9: 1000000000
};

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosCube;
  attribute vec3 aPosNine;
  attribute vec3 aPosVert22;
  attribute vec3 aColor;
  attribute float aSize;

  uniform float uUnflatten;
  uniform float uTopology; // 0 = Cubo Real, 1 = 9 Hojas Reales, 2 = 22 Columnas Verticales Sin Base
  uniform float uPixelRatio;

  varying vec3 vColor;

  void main() {
    vec3 target3D = uTopology <= 1.0
      ? mix(aPosCube, aPosNine, clamp(uTopology, 0.0, 1.0))
      : mix(aPosNine, aPosVert22, clamp(uTopology - 1.0, 0.0, 1.0));
    float t = smoothstep(0.0, 1.0, uUnflatten);
    // Interpolación en línea recta pura: cero curvas falsas
    vec3 pos = mix(position, target3D, t);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(10.0, -mvPosition.z);
    gl_PointSize = aSize * uPixelRatio * (155.0 / dist);
    gl_PointSize = clamp(gl_PointSize, 1.1, 32.0);

    vColor = aColor;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv);
    if (r > 0.5) discard;

    float core = smoothstep(0.5, 0.05, r);
    vec3 finalCol = mix(vColor, vec3(1.0), smoothstep(0.2, 0.0, r) * 0.5);
    gl_FragColor = vec4(finalCol, pow(core, 1.5) * 0.92);
  }
`;

// A diffuse backdrop has no vertices or points to mistake for catalogue data.
const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec2 skyPosition;
  void main() {
    skyPosition = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 skyPosition;
  void main() {
    vec2 p = skyPosition;
    float bandDistance = p.y + p.x * 0.64 - 0.12;
    float veil = exp(-2.4 * bandDistance * bandDistance);
    vec2 violet = (p - vec2(0.48, 0.34)) * vec2(1.28, 1.55);
    vec2 blue = (p - vec2(-0.72, -0.58)) * vec2(1.42, 1.15);
    vec3 color = vec3(0.0017, 0.0020, 0.0057);
    color += vec3(0.010, 0.006, 0.022) * exp(-dot(violet, violet)) * (0.25 + 0.55 * veil);
    color += vec3(0.002, 0.010, 0.019) * exp(-dot(blue, blue));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const ORB_VERTEX_SHADER = /* glsl */ `
  varying vec3 surfaceNormal;
  void main() {
    surfaceNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 familyColor;
  varying vec3 surfaceNormal;
  void main() {
    vec3 normal = normalize(surfaceNormal);
    float light = max(dot(normal, normalize(vec3(-0.45, 0.65, 0.72))), 0.0);
    float rim = pow(1.0 - max(normal.z, 0.0), 2.8);
    float reflection = pow(max(dot(normal, normalize(vec3(-0.36, 0.46, 0.81))), 0.0), 30.0);
    vec3 color = familyColor * (0.46 + 0.54 * light + 0.35 * rim);
    color = mix(color, vec3(1.0), reflection * 0.28);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

function createSelectionHalo() {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot((x + 0.5) / size - 0.5, (y + 0.5) / size - 0.5) * 2;
      const alpha = Math.max(0, 1 - distance) ** 2;
      pixels.set([255, 255, 255, Math.round(255 * alpha)], (y * size + x) * 4);
    }
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map, color: 0xded8ff, transparent: true, opacity: 0.42,
    depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
  halo.scale.set(4.8, 4.8, 1);
  halo.visible = false;
  return halo;
}

export class Planetarium4D {
  constructor(canvas, labelsContainer, db, onPrimePicked) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.db = db;
    this.onPrimePicked = onPrimePicked;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050712, 0.0018);

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 2200);
    this.camera.position.set(0, 36, 175);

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
    this.controls.maxDistance = 680;
    this.controls.minDistance = 6;

    this.unflattenTarget = 0.0;
    this.unflattenCurrent = 0.0;
    this.topologyTarget = 0.0;
    this.topologyCurrent = 0.0;
    this.timePlaying = true;

    this.currentDigits = 5;
    this.filterMode = 0; // 0 = todos, 1 = solitarios, 2 = puentes ת

    this.pointsMesh = null;
    this.material = null;
    this.axesGroup = new THREE.Group();
    this.scene.add(this.axesGroup);

    this.rigGroup = new THREE.Group();
    this.scene.add(this.rigGroup);
    this.rigNodes = [];
    this.timeOrb = null;
    this.selectionHalo = createSelectionHalo();
    this.scene.add(this.selectionHalo);
    this.camAnim = null;
    this.pointFraming = null;
    this.projectedPoint = new THREE.Vector3();

    // Buffers activos actualmente en GPU para picking exacto
    this.activePrimes = null;
    this.pos1D = null;
    this.posCube = null;
    this.posNine = null;
    this.posVert22 = null;

    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = { x: 0, y: 0 };

    this.buildBaseMaterial();
    this.rebuildLocalScale(5, 0);
    this.bindEvents();
  }

  buildBaseMaterial() {
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER, fragmentShader: SKY_FRAGMENT_SHADER,
      depthTest: false, depthWrite: false, fog: false,
    }));
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    this.scene.add(sky);

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uUnflatten: { value: 0.0 },
        uTopology: { value: 0.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      }
    });

    // Caja guía sutil del cubo real 130x130x130 y eje de la recta 1D
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-120, 0, 0),
      new THREE.Vector3(120, 0, 0)
    ]);
    this.numberLineGuide = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.7 })
    );
    this.scene.add(this.numberLineGuide);

    const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(130, 130, 130));
    this.cubeWireframe = new THREE.LineSegments(
      boxEdges,
      new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.45 })
    );
    this.cubeWireframe.visible = false;
    this.scene.add(this.cubeWireframe);
  }

  // Construye coordenadas 100% EXACTAS (cero números aleatorios) para 1..6 cifras desde PrimeCosmosDB
  rebuildLocalScale(maxDigits, filterMode = this.filterMode) {
    this.currentDigits = maxDigits;
    this.filterMode = filterMode;
    const maxVal = SCALE_MAX_VAL[maxDigits] || 100000;
    const primes = this.db.primes;

    const selectedIndices = [];
    let maxFam = 1;
    for (let i = 0; i < primes.length; i++) {
      const p = primes[i];
      if (p >= maxVal) break;
      if (filterMode === 1 && !this.db.isSolitaire[i]) continue;
      if (filterMode === 2 && !this.db.hasTBridge[i]) continue;
      selectedIndices.push(i);
      if (this.db.familySize[i] > maxFam) maxFam = this.db.familySize[i];
    }

    const count = selectedIndices.length;
    const maxFloor = Math.ceil(maxVal / 400) + 2;
    const pos1D = new Float32Array(count * 3);
    const posCube = new Float32Array(count * 3);
    const posNine = new Float32Array(count * 3);
    const posVert22 = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const activePrimes = new Uint32Array(count);

    for (let k = 0; k < count; k++) {
      const idx = selectedIndices[k];
      const p = primes[idx];
      const d = digitCount(p);
      const famSize = this.db.familySize[idx];
      activePrimes[k] = p;

      // 1) Recta 1D Lineal Real: distancia proporcional exacta al valor p
      pos1D[k * 3] = ((p / maxVal) - 0.5) * 240.0;
      pos1D[k * 3 + 1] = 0.0;
      pos1D[k * 3 + 2] = 0.0;

      // 2) Cubo Real de Guematría (CERO azar, CERO esfera inventada)
      if (maxDigits <= 3) {
        // Grilla exacta 10×10×10: X = Unidades (0..9), Y = Decenas (0..9), Z = Centenas (0..9)
        const u = p % 10;
        const dec = Math.floor(p / 10) % 10;
        const cen = Math.floor(p / 100) % 10;
        posCube[k * 3] = ((u / 9.0) - 0.5) * 120.0;
        posCube[k * 3 + 1] = ((dec / 9.0) - 0.5) * 120.0;
        posCube[k * 3 + 2] = ((cen / 9.0) - 0.5) * 120.0;
      } else {
        // 4..6 cifras: X = Bloque Unidades (0..999), Z = Bloque Miles ׳ (0..999), Y = Cantidad exacta de primos hermanos!
        const uBlock = p % 1000;
        const kBlock = Math.floor(p / 1000);
        const maxK = Math.max(1, (maxVal / 1000) - 1);
        posCube[k * 3] = ((uBlock / 999.0) - 0.5) * 130.0;
        posCube[k * 3 + 1] = (((famSize - 1) / Math.max(1, maxFam - 1)) - 0.5) * 115.0;
        posCube[k * 3 + 2] = ((kBlock / maxK) - 0.5) * 130.0;
      }

      // 3) Las 9 Hojas Reales del Alef-Bet (Mispar Katán 1..9 exacto: CERO jitter, CERO cuadrados truchos!)
      const mk = misparKatan(p); // 1..9
      const angle = ((mk - 1) / 9.0) * Math.PI * 2.0;
      const rad = 8.0 + Math.cbrt(p / maxVal) * 96.0;
      const height = (((famSize - 1) / Math.max(1, maxFam - 1)) - 0.45) * 105.0;

      posNine[k * 3] = Math.cos(angle) * rad;
      posNine[k * 3 + 1] = height;
      posNine[k * 3 + 2] = Math.sin(angle) * rad;

      // 4) Torre Vertical de 22 Columnas Sin Base (א..ת × Piso L_min × Forma Mínima I..IV)
      const [vx, vy, vz] = this.computeVert22Coords(p, maxFloor);
      posVert22[k * 3] = vx;
      posVert22[k * 3 + 1] = vy;
      posVert22[k * 3 + 2] = vz;

      const isSol = this.db.isSolitaire[idx] === 1;
      const isBridge = this.db.hasTBridge[idx] === 1;
      const tf = terminalFamily(p);
      let col = FAMILY_COLORS[tf] || FAMILY_COLORS["א"];
      if (isSol && d >= 3) col = SOLITAIRE_COLOR;
      else if (isBridge) col = col.clone().lerp(BRIDGE_COLOR, 0.45);

      colors[k * 3] = col.r;
      colors[k * 3 + 1] = col.g;
      colors[k * 3 + 2] = col.b;

      sizes[k] = maxDigits <= 3 ? 4.5 : maxDigits === 4 ? 2.8 : maxDigits === 5 ? 1.8 : 1.1;
      if (isSol && d >= 3) sizes[k] *= 1.4;
    }

    this.uploadBuffers(pos1D, posCube, posNine, posVert22, colors, sizes, activePrimes);
    return count;
  }

  computeVert22Coords(p, maxFloor) {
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

  // Sube buffers precalculados por primes9dWorker.js (7, 8 y 9 cifras desde archivo de disco)
  uploadWorkerBuffers(payload) {
    this.currentDigits = payload.digits;
    this.uploadBuffers(
      payload.pos1D,
      payload.posCube,
      payload.posNine,
      payload.posVert22,
      payload.colors,
      payload.sizes,
      payload.primes
    );
  }

  uploadBuffers(pos1D, posCube, posNine, posVert22, colors, sizes, activePrimes) {
    this.pos1D = pos1D;
    this.posCube = posCube;
    this.posNine = posNine;
    this.posVert22 = posVert22;
    this.activePrimes = activePrimes;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos1D, 3));
    geo.setAttribute("aPosCube", new THREE.BufferAttribute(posCube, 3));
    geo.setAttribute("aPosNine", new THREE.BufferAttribute(posNine, 3));
    geo.setAttribute("aPosVert22", new THREE.BufferAttribute(posVert22, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    if (this.pointsMesh) {
      this.pointsMesh.geometry.dispose();
      this.pointsMesh.geometry = geo;
    } else {
      this.pointsMesh = new THREE.Points(geo, this.material);
      this.pointsMesh.frustumCulled = false;
      this.scene.add(this.pointsMesh);
    }
  }

  getCurrentPointPosition(k) {
    const t = THREE.MathUtils.smoothstep(this.unflattenCurrent, 0, 1);
    const x1 = this.pos1D[k * 3];
    const y1 = this.pos1D[k * 3 + 1];
    const z1 = this.pos1D[k * 3 + 2];

    const xc = this.posCube[k * 3];
    const yc = this.posCube[k * 3 + 1];
    const zc = this.posCube[k * 3 + 2];

    const xn = this.posNine[k * 3];
    const yn = this.posNine[k * 3 + 1];
    const zn = this.posNine[k * 3 + 2];

    let tx, ty, tz;
    if (this.topologyCurrent <= 1.0 || !this.posVert22) {
      const s = THREE.MathUtils.clamp(this.topologyCurrent, 0, 1);
      tx = THREE.MathUtils.lerp(xc, xn, s);
      ty = THREE.MathUtils.lerp(yc, yn, s);
      tz = THREE.MathUtils.lerp(zc, zn, s);
    } else {
      const s = THREE.MathUtils.clamp(this.topologyCurrent - 1.0, 0, 1);
      tx = THREE.MathUtils.lerp(xn, this.posVert22[k * 3], s);
      ty = THREE.MathUtils.lerp(yn, this.posVert22[k * 3 + 1], s);
      tz = THREE.MathUtils.lerp(zn, this.posVert22[k * 3 + 2], s);
    }

    return new THREE.Vector3(
      THREE.MathUtils.lerp(x1, tx, t),
      THREE.MathUtils.lerp(y1, ty, t),
      THREE.MathUtils.lerp(z1, tz, t)
    );
  }

  // Coordenada exacta 3D para centrar un primo inspeccionado (de 1 a 23 cifras, manteniéndose siempre dentro del escenario)
  computeExact3DPoint(p) {
    const bp = toExactBigInt(p);
    const clampedDigits = Math.min(9, Math.max(this.currentDigits, digitCount(bp)));
    const maxVal = SCALE_MAX_VAL[clampedDigits] || 1000000000;
    const pMod = bp > 999999999n ? Number(bp % 1000000000n) : Number(bp);
    if (this.topologyTarget > 1.5) {
      const [vx, vy, vz] = this.computeVert22Coords(pMod, Math.ceil(maxVal / 400) + 2);
      return new THREE.Vector3(vx, vy, vz);
    }
    if (this.topologyTarget > 0.5) {
      const mk = misparKatan(p);
      const angle = ((mk - 1) / 9.0) * Math.PI * 2.0;
      const rad = 8.0 + Math.cbrt(pMod / maxVal) * 96.0;
      const y = ((pMod / maxVal) - 0.5) * 90.0;
      return new THREE.Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
    }
    const uBlock = pMod % 1000;
    const kBlock = Math.floor(pMod / 1000) % 1000;
    const mBlock = Math.floor(pMod / 1000000) % 1000;
    const maxM = bp > 999999999n ? 999 : Math.max(1, maxVal / 1000000);
    return new THREE.Vector3(
      ((uBlock / 999.0) - 0.5) * 130.0,
      mBlock > 0 ? ((mBlock / maxM) - 0.5) * 130.0 : 0,
      ((kBlock / 999.0) - 0.5) * 130.0
    );
  }

  refreshLabelLanguage() {
    for (const node of this.rigNodes) this.setLabelLanguage(node.labelEl,node.data);
  }

  setLabelLanguage(el,item) {
    const numFmt=displayCount(toExactBigInt(item.number));
    el.querySelector(".num").textContent=numFmt;
    el.title=item.isPrime ? `${numFmt} (${item.gematria})`
      : `${pick("Compuesto","Composite")} ${numFmt}: ${pick(item.factors || "",englishFactors(item.factors || ""))}`;
  }

  focusConstellation(spec) {
    this.rigView = "figure";
    this.rigMotion = null;
    this.camera.clearViewOffset();
    this.camera.zoom=1;
    this.camera.updateProjectionMatrix();
    while (this.rigGroup.children.length > 0) {
      const ch = this.rigGroup.children[0];
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) ch.material.dispose();
      this.rigGroup.remove(ch);
    }
    this.labelsContainer.innerHTML = "";
    this.rigNodes = [];
    this.compactLabels = false;
    this.selectionHalo.visible = false;

    if (!spec || (!spec.primes?.length && !spec.vertices5d?.length && !spec.anchorNumber)) return;

    const firstP = spec.vertices5d?.[0]?.val || spec.primes?.[0] || spec.anchorNumber;
    if (this.unflattenTarget < 0.25) this.setUnflatten(1.0);
    const center = this.computeExact3DPoint(firstP);

    const items = [];
    const layout = spec.layout || "auto";
    const maxSlice = layout === "vertical_22_floor" ? 72 : layout === "mirror_pairs" ? 46 : (layout === "box_m22" || layout === "hypercube_5d") ? 32 : 24;
    const baseDigitKey = firstP ? toExactBigInt(firstP).toString().split("").sort().join("") : "";

    if (layout === "hypercube_5d" && Array.isArray(spec.vertices5d) && spec.vertices5d.length === 32) {
      for (const v of spec.vertices5d) {
        const bv = toExactBigInt(v.val);
        const rawVal = bv <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(bv) : bv.toString();
        const dk = bv.toString().split("").sort().join("");
        items.push({
          number: rawVal,
          formatted: formatExactInt(bv),
          isPrime: Boolean(v.isPrime),
          isBridge: Boolean(v.isPrime) && dk !== baseDigitKey,
          gematria: toGematria(bv, false),
          gematriaSofit: toGematria(bv, true),
          terminal: terminalFamily(bv),
          factors: v.factors || ""
        });
      }
    } else {
      for (const p of (spec.primes || []).slice(0, maxSlice)) {
        const bp = toExactBigInt(p);
        const rawVal = bp <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(bp) : bp.toString();
        const dk = bp.toString().split("").sort().join("");
        items.push({
          number: rawVal,
          formatted: formatExactInt(bp),
          isPrime: true,
          isBridge: (layout === "quartet_grid" || layout === "box_m22" || layout === "vertical_22_floor") ? false : dk !== baseDigitKey,
          gematria: spec.useMinimalLabels ? (toMinimalGematria(bp)?.hebCompact || toGematria(bp, false)) : toGematria(bp, false),
          gematriaSofit: toGematria(bp, true),
          terminal: terminalFamily(bp)
        });
      }
      for (const gap of (spec.missing || []).slice(0, 8)) {
        const bg = toExactBigInt(gap.number);
        const rawVal = bg <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(bg) : bg.toString();
        items.push({
          number: rawVal,
          formatted: formatExactInt(bg),
          isPrime: false,
          isBridge: false,
          gematria: gap.gematria || toGematria(bg, false),
          gematriaSofit: gap.gematriaSofit || gap.gematria_sofit || toGematria(bg, true),
          factors: gap.factors
        });
      }
    }
    if (items.length === 0 && spec.anchorNumber) {
      const ba = toExactBigInt(spec.anchorNumber);
      const rawVal = ba <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(ba) : ba.toString();
      items.push({
        number: rawVal,
        formatted: formatExactInt(ba),
        isPrime: this.db.isPrime(ba),
        isBridge: false,
        gematria: toGematria(ba, false),
        gematriaSofit: toGematria(ba, true),
        factors: spec.factors
      });
    }

    const n = items.length;
    this.compactLabels = n > 18;
    const scale = layout === "vertical_22_floor" ? 11.4 : layout === "hypercube_5d" ? 10.6 : layout === "hypercube_4d" ? 9.2 : layout === "quartet_grid" ? 8.8 : layout === "box_m22" ? 10.2 : layout === "mirror_pairs" ? 11.0 : (n <= 4 ? 5.2 : n === 8 ? 5.8 : 7.8);
    const localPositions = [];
    const cmpExact = (a, b) => {
      const da = toExactBigInt(a.number);
      const db = toExactBigInt(b.number);
      return da < db ? -1 : da > db ? 1 : 0;
    };

    if (layout === "hypercube_5d" && n === 32) {
      // Proyección exacta del penteracto 5D (2×2×2×2×2): dos teseractos de Schlegel acoplados por los 16 puentes del 5º eje
      for (let idx = 0; idx < 32; idx++) {
        const bx = (idx & 1) ? 1 : -1;
        const by = (idx & 2) ? 1 : -1;
        const bz = (idx & 4) ? 1 : -1;
        const dOuter = (idx & 8) ? 0.56 : 0.26;
        const face5 = (idx & 16) ? 1 : -1;
        localPositions.push(new THREE.Vector3(
          face5 * scale * 0.86 + bx * scale * dOuter,
          by * scale * dOuter * 1.08,
          bz * scale * dOuter * 1.08
        ));
      }
    } else if (layout === "hypercube_4d" && n === 16) {
      // Proyección exacta de Schlegel del teseracto 2×2×2×2 (preservando el orden binario exacto de los 4 pasos!)
      for (let idx = 0; idx < 16; idx++) {
        const bx = (idx & 1) ? 1 : -1;
        const by = (idx & 2) ? 1 : -1;
        const bz = (idx & 4) ? 1 : -1;
        const dOuter = (idx & 8) ? 1.0 : 0.46;
        localPositions.push(new THREE.Vector3(
          bx * scale * dOuter * 0.72,
          by * scale * dOuter * 0.72,
          bz * scale * dOuter * 0.72
        ));
      }
    } else if (layout === "box_m22" && n >= 8 && n % 4 === 0) {
      // Caja cartesiana m × 2 × 2 (ej: 8 rectángulos paralelos 2×2 = 32 primos en k=1): X = e1*d1, Z = e2*d2, Y = posición real del inicio s
      const rows = n / 4;
      const rowStarts = [];
      for (let r = 0; r < rows; r++) rowStarts.push(items[r * 4].number);
      const minS = Math.min(...rowStarts);
      const maxS = Math.max(...rowStarts);
      const spanS = Math.max(1, maxS - minS);
      for (let idx = 0; idx < n; idx++) {
        const r = Math.floor(idx / 4);
        const sub = idx % 4;
        const ex = (sub & 1) ? 1 : -1;
        const ez = (sub & 2) ? 1 : -1;
        const yPos = (((rowStarts[r] - minS) / spanS) - 0.5) * (scale * 1.3);
        localPositions.push(new THREE.Vector3(ex * scale * 0.42, yPos, ez * scale * 0.56));
      }
    } else if (layout === "quartet_grid" && n >= 8) {
      // Grilla aritmética real m×4: X = desplazamiento exacto (-4, -2, +2, +4) respecto al centro 400k+b+5; Y/Z = posición proporcional exacta de cada base b
      items.sort(cmpExact);
      const minN = toExactBigInt(items[0].number);
      const pref = spec.prefix400 !== undefined ? toExactBigInt(spec.prefix400) : ((minN - 1n) / 400n) * 400n;
      const bases = items.map((it) => Number(((toExactBigInt(it.number) - pref) / 10n) * 10n));
      const minB = Math.min(...bases);
      const maxB = Math.max(...bases);
      const spanB = Math.max(10, maxB - minB);
      items.forEach((it, idx) => {
        const b = bases[idx];
        const rem10 = Number(((toExactBigInt(it.number) - pref) % 10n + 10n) % 10n); // 1, 3, 7, 9
        const xExact = ((rem10 - 5.0) / 4.0) * (scale * 0.85);
        const yExact = (((b - minB) / spanB) - 0.5) * (scale * 1.15);
        const zExact = (((b - minB) / spanB) - 0.5) * (scale * 0.55);
        localPositions.push(new THREE.Vector3(xExact, yExact, zExact));
      });
    } else if (layout === "mirror_pairs" && n >= 4) {
      // Espejo aritmético exacto alrededor de centerVal (ej: 1.050 en k=2, donde cada par suma 2.100 = 10 × 210)
      items.sort(cmpExact);
      const cVal = spec.centerVal || 1050;
      const maxDist = Math.max(1, ...items.map((it) => Math.abs(Number(toExactBigInt(it.number)) - cVal)));
      const half = Math.floor(n / 2);
      items.forEach((it, idx) => {
        const signed = (Number(toExactBigInt(it.number)) - cVal) / maxDist; // [-1, +1] exacto
        const pairRank = idx < half ? idx : (n - 1 - idx);
        const yRow = ((pairRank / Math.max(1, half - 1)) - 0.5) * (scale * 1.2);
        localPositions.push(new THREE.Vector3(signed * scale * 0.95, yRow, Math.abs(signed) * 2.2));
      });
    } else if (layout === "vertical_22_floor" && n >= 1) {
      // Tablero 3D exacto de un Piso Vertical L sobre las 22 posiciones horizontales (א..ת):
      // X = posición real 1..22 (con ד, ו y ח vacíos), Y = estrato de Forma Mínima (I..IV), Z = resto módulo 400
      items.sort(cmpExact);
      for (const it of items) {
        const minInfo = toMinimalGematria(it.number);
        const colIdx = minInfo ? minInfo.leadColIdx : 22;
        const sh = minInfo ? minInfo.shapeId : 4;
        const rem = minInfo ? minInfo.remainder400 : 0;
        localPositions.push(new THREE.Vector3(
          (((colIdx - 1) / 21.0) - 0.5) * (scale * 2.35),
          (sh - 2.5) * (scale * 0.44),
          ((rem / 399.0) - 0.5) * (scale * 1.05)
        ));
      }
    } else if (layout === "magic_square_3x3" && n === 9) {
      // Cuadrado mágico Lo Shu 3×3 exacto en orden de filas: las 3 filas, las 3 columnas y las 2 diagonales suman 3 × centro
      for (let idx = 0; idx < 9; idx++) {
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        localPositions.push(new THREE.Vector3(
          (col - 1) * scale * 0.82,
          (1 - row) * scale * 0.82,
          0
        ));
      }
    } else if (n === 8) {
      // Orden binario exacto de las 3 parejas intercambiadas (cubo 2x2x2 real)
      items.sort(cmpExact);
      for (let idx = 0; idx < 8; idx++) {
        const bx = (idx & 1) ? 1 : -1;
        const by = (idx & 2) ? 1 : -1;
        const bz = (idx & 4) ? 1 : -1;
        localPositions.push(new THREE.Vector3(bx * scale * 0.65, by * scale * 0.65, bz * scale * 0.65));
      }
    } else if (n === 4) {
      // Cuadrado exacto 2x2 de las 2 parejas intercambiadas
      items.sort(cmpExact);
      const sq = [[-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1]];
      sq.forEach(([x, y, z]) => localPositions.push(new THREE.Vector3(x * scale * 0.7, y, z * scale * 0.7)));
    } else if (n === 1) {
      localPositions.push(new THREE.Vector3(0, 0, 0));
    } else {
      // Anillo plano ordenado secuencialmente por orden temporal ascendente (sin ondas arbitrarias)
      items.sort(cmpExact);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        localPositions.push(new THREE.Vector3(Math.cos(ang) * scale, 0, Math.sin(ang) * scale));
      }
    }

    const sphereGeo = new THREE.SphereGeometry(this.compactLabels ? 0.44 : 0.62, 24, 24);
    const brokenGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);

    items.forEach((item, idx) => {
      const pos = center.clone().add(localPositions[idx]);
      let mesh;
      if (item.isPrime) {
        const baseCol = item.isBridge ? BRIDGE_COLOR : (FAMILY_COLORS[item.terminal] || FAMILY_COLORS["א"]);
        mesh = new THREE.Mesh(sphereGeo, new THREE.ShaderMaterial({
          vertexShader: ORB_VERTEX_SHADER, fragmentShader: ORB_FRAGMENT_SHADER,
          uniforms: { familyColor: { value: baseCol } },
        }));
      } else {
        mesh = new THREE.LineSegments(
          new THREE.EdgesGeometry(brokenGeo),
          new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.95 })
        );
      }
      mesh.position.copy(pos);
      this.rigGroup.add(mesh);

      const el = document.createElement("button");
      el.type = "button";
      el.className = `holo-label ${item.isPrime ? (item.isBridge ? "is-bridge" : "is-prime") : "is-broken"}`;
      const bItem = toExactBigInt(item.number);
      const shortHeb = (!spec.useMinimalLabels && bItem > 999999999n) ? `…${toGematria(Number(bItem % 1000n), false)}` : item.gematria;
      el.innerHTML = `<span class="heb" dir="rtl">${shortHeb}</span><span class="num"></span>`;
      this.setLabelLanguage(el,item);
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (this.onPrimePicked) this.onPrimePicked(item.number);
      });
      this.labelsContainer.appendChild(el);

      this.rigNodes.push({ mesh, labelEl: el, data: item, pos, original: pos.clone() });
    });

    const stdPoints = [];
    const bridgePoints = [];
    const brokenPoints = [];

    if (layout === "hypercube_5d" && n === 32) {
      // Las 80 aristas exactas del penteracto 5D (aristas incidentes a un compuesto en carmesí; puentes 4D/5D primos en magenta; cubos 3D en oro)
      for (let i = 0; i < 32; i++) {
        for (let bit = 0; bit < 5; bit++) {
          const j = i ^ (1 << bit);
          if (i < j) {
            const targetArr = (!items[i].isPrime || !items[j].isPrime)
              ? brokenPoints
              : (bit >= 3 ? bridgePoints : stdPoints);
            targetArr.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          }
        }
      }
    } else if (layout === "hypercube_4d" && n === 16) {
      // Las 32 aristas exactas del teseracto 4D (24 aristas de cubos 3D en oro + 8 puentes del 4º eje en magenta)
      for (let i = 0; i < 16; i++) {
        for (let bit = 0; bit < 4; bit++) {
          const j = i ^ (1 << bit);
          if (i < j) {
            const targetArr = bit === 3 ? bridgePoints : stdPoints;
            targetArr.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          }
        }
      }
    } else if (layout === "box_m22" && n >= 8 && n % 4 === 0) {
      const rows = n / 4;
      const sqEdges = [[0, 1], [0, 2], [1, 3], [2, 3]];
      for (let r = 0; r < rows; r++) {
        for (const [a, b] of sqEdges) {
          stdPoints.push(this.rigNodes[r * 4 + a].pos, this.rigNodes[r * 4 + b].pos);
        }
        if (r + 1 < rows) {
          for (let c = 0; c < 4; c++) {
            bridgePoints.push(this.rigNodes[r * 4 + c].pos, this.rigNodes[(r + 1) * 4 + c].pos);
          }
        }
      }
    } else if (layout === "quartet_grid" && n >= 8 && n % 4 === 0) {
      const rows = n / 4;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 3; c++) {
          stdPoints.push(this.rigNodes[r * 4 + c].pos, this.rigNodes[r * 4 + c + 1].pos);
        }
      }
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < 4; c++) {
          bridgePoints.push(this.rigNodes[r * 4 + c].pos, this.rigNodes[(r + 1) * 4 + c].pos);
        }
      }
    } else if (layout === "mirror_pairs" && n >= 4) {
      for (let i = 0; i < Math.floor(n / 2); i++) {
        const j = n - 1 - i;
        bridgePoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
        if (i + 1 < Math.floor(n / 2)) {
          stdPoints.push(this.rigNodes[i].pos, this.rigNodes[i + 1].pos);
          stdPoints.push(this.rigNodes[j].pos, this.rigNodes[j - 1].pos);
        }
      }
    } else if (layout === "vertical_22_floor" && n >= 2) {
      // Conecta primos de la misma Forma Mínima en oro y primos de igual columna entre formas en magenta
      for (let i = 0; i < n; i++) {
        const mi = toMinimalGematria(items[i].number);
        for (let j = i + 1; j < n; j++) {
          const mj = toMinimalGematria(items[j].number);
          if (mi && mj && mi.shapeId === mj.shapeId) {
            stdPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
            break;
          }
        }
        for (let j = i + 1; j < n; j++) {
          const mj = toMinimalGematria(items[j].number);
          if (mi && mj && mi.leadColIdx === mj.leadColIdx && mi.shapeId !== mj.shapeId) {
            bridgePoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
            break;
          }
        }
      }
    } else if (layout === "magic_square_3x3" && n === 9) {
      // 3 filas y 3 columnas en oro + las 2 diagonales mágicas cruzando el centro (4) en magenta
      for (let r = 0; r < 3; r++) {
        stdPoints.push(this.rigNodes[r * 3].pos, this.rigNodes[r * 3 + 1].pos);
        stdPoints.push(this.rigNodes[r * 3 + 1].pos, this.rigNodes[r * 3 + 2].pos);
      }
      for (let c = 0; c < 3; c++) {
        stdPoints.push(this.rigNodes[c].pos, this.rigNodes[3 + c].pos);
        stdPoints.push(this.rigNodes[3 + c].pos, this.rigNodes[6 + c].pos);
      }
      bridgePoints.push(this.rigNodes[0].pos, this.rigNodes[4].pos, this.rigNodes[4].pos, this.rigNodes[8].pos);
      bridgePoints.push(this.rigNodes[2].pos, this.rigNodes[4].pos, this.rigNodes[4].pos, this.rigNodes[6].pos);
    } else if (n === 8) {
      for (let i = 0; i < 8; i++) {
        for (let bit = 0; bit < 3; bit++) {
          const j = i ^ (1 << bit);
          if (i < j) {
            const targetArr = (!items[i].isPrime || !items[j].isPrime) ? brokenPoints : stdPoints;
            targetArr.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          }
        }
      }
    } else if (n === 4) {
      const edges4 = [[0, 1], [0, 2], [1, 3], [2, 3]];
      for (const [i, j] of edges4) {
        stdPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
      }
    } else {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = items[i];
          const b = items[j];
          const sameDec = toExactBigInt(a.number).toString().split("").sort().join("") === toExactBigInt(b.number).toString().split("").sort().join("");
          if (!a.isPrime || !b.isPrime) {
            if (j === i + 1) brokenPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          } else if (!sameDec) {
            bridgePoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
          } else if (j === i + 1 || (i === 0 && j === n - 1)) {
            stdPoints.push(this.rigNodes[i].pos, this.rigNodes[j].pos);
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

    addLines(stdPoints, 0xfbbf24, 0.5);
    addLines(bridgePoints, 0xf472b6, 0.85);
    addLines(brokenPoints, 0xf43f5e, 0.45);

    this.timeOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 })
    );
    this.timeOrb.position.copy(this.rigNodes[0].pos);
    this.rigGroup.add(this.timeOrb);

    const camOffset = new THREE.Vector3(scale * 2.4, scale * 1.6, scale * 3.1 + 8);
    this.rigAnchor = { center, scale, offset: camOffset, compact: this.compactLabels };
    this.flyTo(center, center.clone().add(camOffset));
  }

  frameRig({left,top,right,bottom}, keepPointVisible = false, compactChat = false) {
    const w=window.innerWidth,h=window.innerHeight;
    const camera=this.camera;
    camera.clearViewOffset();
    camera.zoom=1;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const compactRig = compactChat && this.rigNodes.length > 0 && bottom - top >= 32;
    const pin = keepPointVisible && compactRig;
    this.pointFraming = compactRig ? { x: centerX, y: centerY + (pin ? 5 : 0), selected: pin,
      halfWidth: (right-left)/2, halfHeight: (bottom-top)/2 } : null;
    this.labelsContainer.classList.toggle('is-point-framed', compactRig);
    if(right-left<100 || bottom-top<(compactChat?30:60))return;
    if(!this.rigNodes.length) {
      camera.setViewOffset(w,h,(w-left-right)/2,(h-top-bottom)/2,w,h);
      return;
    }
    // Medir la extensión proyectada sin modificar el zoom elegido con el ratón.
    const measure=camera.clone();
    measure.position.copy(this.rigAnchor.center).add(this.rigAnchor.offset);
    measure.lookAt(this.rigAnchor.center);
    measure.updateMatrixWorld();
    let dx=0,dy=0;
    for(const node of this.rigNodes){
      const projected=node.original.clone().project(measure);
      dx=Math.max(dx,Math.abs(projected.x)*w);
      dy=Math.max(dy,Math.abs(projected.y)*h);
    }
    const targetWidth=right-left-90, targetHeight=bottom-top-94;
    if (pin) {
      // Leave room for the label and its marker even in a narrow band above the chat.
      camera.zoom = Math.max(.08, Math.min(1, targetWidth / (dx || 1), (bottom - top - 30) / (dy || 1)));
    }else if (compactChat) {
      camera.zoom = Math.max(.03, Math.min(1, targetWidth / (dx || 1), (bottom-top-18) / (dy || 1)));
    }else if(this.rigView==='figure'){
      camera.zoom=Math.max(.25,Math.min(1,targetWidth/(dx||1),targetHeight/(dy||1)));
    }else{
      camera.zoom=Math.max(.25,Math.min(1,(right-left)/w*1.15,(bottom-top)/h*1.3));
    }
    camera.setViewOffset(w,h,(w-left-right)/2,(h-top-bottom)/2,w,h);
  }

  keepFramedPointVisible() {
    if (!this.pointFraming) return;
    const anchor = this.pointFraming.selected ? this.rigNodes[this.activeRigIdx]?.pos : this.rigAnchor?.center;
    if (!anchor) return;
    const camera = this.camera;
    camera.updateMatrixWorld();
    const point = this.projectedPoint.copy(anchor).project(camera);
    if (point.z < -1 || point.z > 1) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!this.pointFraming.selected && !this.camAnim && !this.rigMotion) {
      // Fit against the live camera so the keyboard and chat leave a touch margin.
      const x = point.x;
      const y = point.y;
      let extentX = 0, extentY = 0;
      for (const node of this.rigNodes) {
        point.copy(node.pos).project(camera);
        extentX = Math.max(extentX, Math.abs(point.x-x)*w/2);
        extentY = Math.max(extentY, Math.abs(point.y-y)*h/2);
      }
      const fit = Math.min(1,
        Math.max(8,this.pointFraming.halfWidth-18)/(extentX||1),
        Math.max(8,this.pointFraming.halfHeight-15)/(extentY||1));
      if (fit < .99) {
        camera.zoom *= fit;
        camera.updateProjectionMatrix();
      }
      point.copy(anchor).project(camera);
    }
    const dx = (point.x + 1) * w / 2 - this.pointFraming.x;
    const dy = (1 - point.y) * h / 2 - this.pointFraming.y;
    if (Math.abs(dx) < .25 && Math.abs(dy) < .25) return;
    camera.setViewOffset(w, h, (camera.view?.offsetX ?? 0) + dx, (camera.view?.offsetY ?? 0) + dy, w, h);
  }

  // Cambiar la proyección conserva los mismos nodos y el mismo índice activo.
  showRigView(view) {
    if (!this.rigNodes.length || !['figure','line','digits','nine'].includes(view) || view === this.rigView) return;
    this.rigView = view;
    const { center, scale, offset, compact } = this.rigAnchor;
    const values = this.rigNodes.map(node => toExactBigInt(node.data.number));
    const min = values.reduce((a,b)=>a<b?a:b), max = values.reduce((a,b)=>a>b?a:b);
    const rank = values.map(n=>values.filter(m=>m<n).length);
    const size = scale * 1.24;
    const targets = values.map((n,i)=>{
      if(view === 'figure')return this.rigNodes[i].original.clone();
      if(view === 'line'){
        const x = min === max ? 0 : 2 * Number(n-min) / Number(max-min) - 1;
        return center.clone().add(new THREE.Vector3(x * size,0,0));
      }
      if(view === 'digits'){
        const digit = divisor => Number(n/divisor%10n)/9 - .5;
        return center.clone().add(new THREE.Vector3(digit(1n),digit(10n),digit(100n)).multiplyScalar(size*1.5));
      }
      const angle=(misparKatan(n)-1)*2*Math.PI/9;
      const radius=size*(.35+.6*rank[i]/Math.max(1,values.length-1));
      return center.clone().add(new THREE.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius,0));
    });
    const nodeMeshes = new Set(this.rigNodes.map(node=>node.mesh));
    const edges = this.rigGroup.children.filter(o=>o.isLineSegments && !nodeMeshes.has(o));
    for(const edge of edges)edge.visible=false;
    this.compactLabels = view==='figure' ? compact : true;
    this.rigMotion = {targets,starts:this.rigNodes.map(node=>node.pos.clone()),edges,
      progress:window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:0};
    const front = view==='line'||view==='nine';
    const displacement = front ? new THREE.Vector3(0,0,3.15*size/Math.min(1,this.camera.aspect))
      : offset.clone().multiplyScalar(1/Math.min(1,this.camera.aspect*1.5));
    this.flyTo(center,center.clone().add(displacement));
    if(this.rigMotion.progress===1)this.camAnim.progress=1;
    this.highlightRigStep(this.activeRigIdx || 0);
  }

  highlightRigStep(stepIdx) {
    if (!this.rigNodes.length) return null;
    const n = this.rigNodes.length;
    const idx = ((stepIdx % n) + n) % n;
    this.activeRigIdx = idx;
    const mirrorIdx = n - 1 - idx;
    this.rigNodes.forEach((node, i) => {
      const active = i === idx;
      const partner = this.compactLabels && i === mirrorIdx;
      node.labelEl.classList.toggle("is-active", active);
      node.labelEl.dataset.keepVisible = (active || partner || i === 0 || i === n - 1) ? "1" : "0";
      node.mesh.scale.setScalar(active ? 1.85 : partner ? 1.45 : 1.0);
    });
    if (this.timeOrb) this.timeOrb.position.copy(this.rigNodes[idx].pos);
    this.selectionHalo.position.copy(this.rigNodes[idx].pos);
    this.selectionHalo.visible = true;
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
    this.rigMotion = null;
    this.rigView = "figure";
    this.camera.clearViewOffset();
    this.camera.zoom=1;
    this.camera.updateProjectionMatrix();
    this.labelsContainer.innerHTML = "";
    while (this.rigGroup.children.length > 0) {
      this.rigGroup.remove(this.rigGroup.children[0]);
    }
    this.rigNodes = [];
    this.selectionHalo.visible = false;
    const dist = this.unflattenTarget < 0.2 ? 165 : 210;
    this.flyTo(new THREE.Vector3(0, 0, 0), new THREE.Vector3(38, 52, dist));
  }

  setUnflatten(val) {
    this.unflattenTarget = THREE.MathUtils.clamp(val, 0, 1);
    this.cubeWireframe.visible = this.unflattenTarget > 0.15 && this.topologyTarget < 0.5;
    if (this.numberLineGuide) {
      this.numberLineGuide.material.opacity = Math.max(0.1, 0.7 * (1 - this.unflattenTarget));
    }
  }

  setTopology(val) {
    this.topologyTarget = val;
    this.cubeWireframe.visible = this.unflattenTarget > 0.15 && val < 0.5;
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
      // Selecting from the canvas while typing should keep focus in the composer.
      if (this.pointFraming && document.activeElement?.id === 'whynot-assistant-message') {
        e.preventDefault();
      }
    });

    this.canvas.addEventListener("pointerup", (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 25) return;
      const rect = this.canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(mouse, this.camera);

      // Los vértices de la figura (incluidas las esquinas compuestas) se
      // seleccionan antes que la nube de primos que queda detrás.
      let picked = null;
      let distance = e.pointerType === 'touch' ? 22 : 14;
      for (const node of this.rigNodes) {
        const projected = node.pos.clone().project(this.camera);
        if (Math.abs(projected.z)>1)continue;
        const d = Math.hypot((projected.x-mouse.x)*rect.width/2,(projected.y-mouse.y)*rect.height/2);
        if (d<distance) { picked=node; distance=d; }
      }
      if(picked && this.onPrimePicked) {
        this.onPrimePicked(picked.data.number);
        return;
      }
      if (!this.activePrimes) return;

      let bestPrime = null;
      let bestDistSq = 3.0;
      const ray = this.raycaster.ray;
      const tmp = new THREE.Vector3();
      const len = this.activePrimes.length;
      // Paso adaptativo solo si hay > 300k puntos para que el clic sea instantáneo
      const pickStep = len > 400000 ? 3 : 1;

      for (let k = 0; k < len; k += pickStep) {
        const pos = this.getCurrentPointPosition(k);
        tmp.copy(pos).sub(ray.origin);
        if (tmp.dot(ray.direction) <= 0) continue;
        const dSq = ray.distanceSqToPoint(pos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestPrime = this.activePrimes[k];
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
      if (this.pointFraming?.selected ? node !== this.rigNodes[this.activeRigIdx]
        : (this.compactLabels && node.labelEl.dataset.keepVisible !== "1")
        || ((this.rigView!=='figure' || (w<620 && this.rigNodes.length>8)) && !node.labelEl.classList.contains('is-active') && !node.labelEl.classList.contains('is-broken'))) {
        node.labelEl.style.display = "none";
        continue;
      }
      v.copy(node.pos).project(this.camera);
      if (v.z > 1.0) {
        node.labelEl.style.display = "none";
        continue;
      }
      const padding = w < 620 ? 47 : 16;
      const x = Math.min(w-padding,Math.max(padding,(v.x * 0.5 + 0.5) * w));
      const y = (-v.y * 0.5 + 0.5) * h;
      node.labelEl.style.display = "inline-flex";
      node.labelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - 18).toFixed(1)}px, 0) translateX(-50%)`;
    }
  }

  tick(dt) {
    if(this.rigMotion){
      const motion=this.rigMotion;
      motion.progress=Math.min(1,motion.progress+dt*1.9);
      const t=motion.progress*motion.progress*(3-2*motion.progress);
      this.rigNodes.forEach((node,i)=>{
        node.pos.lerpVectors(motion.starts[i],motion.targets[i],t);
        node.mesh.position.copy(node.pos);
      });
      const active=this.rigNodes[this.activeRigIdx];
      if(active && this.timeOrb) {
        this.timeOrb.position.copy(active.pos);
        this.selectionHalo.position.copy(active.pos);
      }
      if(t===1){
        if(this.rigView==='figure')for(const edge of motion.edges)edge.visible=true;
        this.rigMotion=null;
      }
    }
    this.unflattenCurrent += (this.unflattenTarget - this.unflattenCurrent) * Math.min(1, dt * 4.2);
    this.topologyCurrent += (this.topologyTarget - this.topologyCurrent) * Math.min(1, dt * 4.0);

    this.material.uniforms.uUnflatten.value = this.unflattenCurrent;
    this.material.uniforms.uTopology.value = this.topologyCurrent;

    if (this.camAnim) {
      this.camAnim.progress = Math.min(1, this.camAnim.progress + dt * 1.65);
      const ease = 1 - Math.pow(1 - this.camAnim.progress, 3);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, ease);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, ease);
      if (this.camAnim.progress >= 1) this.camAnim = null;
    }

    this.controls.update();
    this.keepFramedPointVisible();
    this.updateLabelsProjection();
    this.renderer.render(this.scene, this.camera);
  }
}
