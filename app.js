// app.js — Coordinador del Observatorio whyNot (1 a 23 Cifras · 50.847.534 primos en disco · 4D 16/16 · 5D 26/32 · Cero Mentiras)

import {
  ALEFBET_KEYS,
  MAX_SAFE_N,
  PrimeCosmosDB,
  digitCount,
  enumerateVerticalFloor,
  formatExactInt,
  misparKatan,
  parseUserQuery,
  terminalFamily,
  toExactBigInt,
  toGematria,
  toMinimalGematria
} from "./gematria.js?v=3.0.0";
import { pick, english, grouped, count as displayCount, workerStatus, axisLabel, letterName } from "./demo-language.js";
import { HarmonicEngine } from "./audio.js?v=3.0.0";
import { Planetarium4D } from "./planetarium.js?v=3.3.15";

function normalizeExactVal(raw) {
  const b = toExactBigInt(raw);
  return b <= BigInt(MAX_SAFE_N) ? Number(b) : b.toString();
}

const DIGIT_CUMULATIVE = {
  3: 168,
  4: 1229,
  5: 9592,
  6: 78498,
  7: 664579,
  8: 5761455,
  9: 50847534
};

class WhyNotApp {
  constructor() {
    this.db = new PrimeCosmosDB();
    this.audio = new HarmonicEngine();
    this.audio.setEnabled(false);
    this.discoveries = null;
    this.wordMap = new Map();

    this.planetarium = null;
    this.worker9d = null;
    this.activeDigits = 5;
    this.activeFilter = 0;

    this.activeSequence = [];
    this.activeTzerufim = [];
    this.seqCursor = 0;
    this.tzerufCursor = 0;
    this.stepAccumulator = 0;
    this.tempo = 4;
    this.timePlaying = true;
    this.selectedFeaturedId = null;
    this.visibleFeatureId = '';
    this.guidedActive = true;
    this.guidedIdx = 0;
  }

  async start() {
    const t0 = performance.now();
    this.db.init();
    const elapsed = (performance.now() - t0).toFixed(0);

    const resp = await fetch("./data/discoveries.json?v=3.3.15");
    this.discoveries = await resp.json();
    this.displayCatalog = this.discoveries;

    for (const entries of Object.values(this.discoveries.lexicon)) {
      for (const item of entries) {
        this.wordMap.set(item.word, item);
      }
    }

    const canvas = document.getElementById("cosmosCanvas");
    const labels = document.getElementById("holoLabels");
    this.planetarium = new Planetarium4D(canvas, labels, this.db, (pickedNumber) => {
      if(this.onPointPicked?.(pickedNumber)) return;
      this.inspectValue(pickedNumber, null, null, true);
    });

    this.status(`Base rápida lista en ${elapsed} ms (78.498 primos) · Archivo de 9 cifras (50.847.534 primos) listo en disco`,
      `78,498 primes ready in ${elapsed} ms · 50,847,534 primes available up to 9 digits`);
    this.badge("9.592 primos","9,592 primes");

    this.renderFeaturedList();
    this.renderAlefBetKeyboard();
    this.renderTowerTable();
    this.renderResearchModal();
    this.initVertical22Explorer();
    this.bindUI();
    this.initGuidedTour();
    this.updateAxesFormulaText();

    this.inspectValue(
      97,
      "זמן",
      "Cero posiciones inventadas: cada coordenada (X, Y, Z) sale de una fórmula exacta del propio número primo."
    );

    const urlParams = new URLSearchParams(window.location.search);
    const featParam = urlParams.get("feat");
    const qParam = urlParams.get("q");
    if (featParam) {
      const feat = this.discoveries.featured.find((f) => f.id === featParam);
      if (feat) {
        if (this.guidedActive) document.getElementById("btnExitGuide")?.click();
        this.selectFeaturedConstellation(feat);
      }
    } else if (qParam) {
      const parsed = parseUserQuery(qParam);
      if (parsed && toExactBigInt(parsed.value) > 0n) {
        if (this.guidedActive) document.getElementById("btnExitGuide")?.click();
        this.setUnflattenUI(1.0);
        const qStr = toExactBigInt(parsed.value).toString();
        const hcFeat = this.discoveries.featured.find((f) =>
          ["hypercube_5d", "hypercube_4d", "magic_square_3x3"].includes(f.layout) &&
          ((Array.isArray(f.primes) && f.primes.some((p) => String(p) === qStr)) ||
           (Array.isArray(f.vertices5d) && f.vertices5d.some((v) => String(v.val) === qStr)))
        );
        if (hcFeat) {
          this.selectedFeaturedId = hcFeat.id;
          document.querySelectorAll(".feat-card").forEach((c) => c.classList.toggle("is-active", c.dataset.id === hcFeat.id));
          this.planetarium.focusConstellation(hcFeat);
          this.inspectValue(parsed.value, null, hcFeat.insight, false, hcFeat);
        } else {
          this.inspectValue(parsed.value, parsed.hebrewInput || null, null, true);
        }
      }
    }

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.planetarium.tick(dt);
      this.tickTimeWheel(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  status(es,en) {
    this.statusLabels=[es,en];
    document.getElementById('statusCounter').textContent=pick(es,en);
  }

  badge(es,en) {
    this.badgeLabels=[es,en];
    document.getElementById('visibleCountBadge').textContent=pick(es,en);
  }

  renderLanguage(localizeCatalog) {
    // Translate the view only. The math, the active point and the camera keep their state.
    this.displayCatalog=localizeCatalog(this.discoveries,document.documentElement.lang);
    this.wordMap.clear();
    for(const group of Object.values(this.displayCatalog.lexicon)){
      for(const word of group)this.wordMap.set(word.word,word);
    }
    this.status(...this.statusLabels);
    this.badge(...this.badgeLabels);
    this.renderFeaturedList();
    this.renderAlefBetKeyboard();
    this.updateAxesFormulaText();
    this.renderTimeControl();
    this.renderUnflattenLabel();
    this.renderInspector();
    this.updateTimelineReadout(false);
    this.planetarium.refreshLabelLanguage();
  }

  renderTimeControl() {
    document.getElementById('btnPlayTime').textContent=this.timePlaying ?
      pick('▶ Tiempo Vivo','▶ Playing') : pick('⏸ Tiempo Pausado','⏸ Paused');
  }

  renderUnflattenLabel() {
    document.getElementById('btnToggleUnflatten').textContent=this.planetarium.unflattenTarget<.5 ?
      pick('✦ Desaplanar la Recta','✦ Unfold the line') : pick('― Aplanar a Recta 1D','― Back to the line');
  }

  ensureWorker() {
    if (this.worker9d) return this.worker9d;
    this.worker9d = new Worker("./primes9dWorker.js?v=3.0.0", { type: "module" });
    this.worker9d.onmessage = (ev) => {
      const msg = ev.data;
      if (msg.type === "progress") {
        this.status(msg.text,workerStatus(msg.text));
      } else if (msg.type === "ready") {
        this.planetarium.uploadWorkerBuffers(msg);
        this.updateAxesFormulaText();
        const total = msg.totalVerified.toLocaleString("es-ES");
        const shown = msg.renderedCount.toLocaleString("es-ES");
        const totalEn = msg.totalVerified.toLocaleString("en-US");
        const shownEn = msg.renderedCount.toLocaleString("en-US");
        if (msg.stride === 1) {
          this.status(`${total} primos exactos leídos de disco (100% dibujados en GPU)`,`All ${totalEn} primes are shown`);
          this.badge(`${shown} en GPU`,`${shownEn} on GPU`);
        } else {
          this.status(`${total} primos leídos de disco · dibujando 1 de cada ${msg.stride} (${shown} en GPU)`,
            `${totalEn} primes loaded · showing every ${msg.stride}th prime (${shownEn} on GPU)`);
          this.badge(`${total} (1/${msg.stride} GPU)`,`${totalEn} (1/${msg.stride} GPU)`);
        }
      } else if (msg.type === "error") {
        this.status(`Error leyendo disco 9 cifras: ${msg.message}`,"Could not load the nine-digit prime table. Try again.");
      }
    };
    return this.worker9d;
  }

  selectDigitScale(digits) {
    this.activeDigits = digits;
    document.querySelectorAll("#digitScaleRow .chip").forEach((c) => {
      c.classList.toggle("is-selected", Number(c.dataset.digits) === digits);
    });

    if (digits <= 6) {
      const count = this.planetarium.rebuildLocalScale(digits, this.activeFilter);
      this.badge(`Fondo · ${count.toLocaleString("es-ES")} primos`,`Background · ${count.toLocaleString("en-US")} primes`);
      this.status(count ? `Fondo con ${count.toLocaleString("es-ES")} primos de hasta ${digits} cifras` : 'Ningún primo del fondo pasa el filtro. Las constelaciones se muestran aparte.',
        count ? `Background with ${count.toLocaleString("en-US")} primes up to ${digits} digits` : 'No background primes match. Constellations are shown separately.');
      this.updateAxesFormulaText();
    } else {
      // Filtros locales (Puentes ת / Solitarios preindexados) se resetean a Todos al leer stream de 7..9 cifras
      if (this.activeFilter !== 0) {
        this.activeFilter = 0;
        document.querySelectorAll("#filterModeRow .chip-filter").forEach((b) => {
          b.classList.toggle("is-selected", Number(b.dataset.filter) === 0);
        });
      }
      this.badge(`Cargando ${DIGIT_CUMULATIVE[digits].toLocaleString("es-ES")}…`,`Loading ${DIGIT_CUMULATIVE[digits].toLocaleString("en-US")}…`);
      const w = this.ensureWorker();
      w.postMessage({ digits });
    }
  }

  updateAxesFormulaText() {
    const box = document.getElementById("axesFormulaBox");
    if (box) box.textContent = axisLabel(this.planetarium,this.activeDigits);
  }

  bindUI() {
    const sliderUnflatten = document.getElementById("sliderUnflatten");
    const btnToggleUnflatten = document.getElementById("btnToggleUnflatten");

    btnToggleUnflatten.addEventListener("click", () => {
      const target = this.planetarium.unflattenTarget < 0.5 ? 1.0 : 0.0;
      this.setUnflattenUI(target);
    });

    sliderUnflatten.addEventListener("input", (e) => {
      this.setUnflattenUI(Number(e.target.value) / 100);
    });

    document.querySelectorAll("[data-topology]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const topo = Number(btn.dataset.topology);
        if (this.planetarium.unflattenTarget < 0.25) this.setUnflattenUI(1.0);
        this.setTopologyUI(topo);
      });
    });

    const btnPlayTime = document.getElementById("btnPlayTime");
    btnPlayTime.addEventListener("click", () => {
      this.timePlaying = !this.timePlaying;
      this.planetarium.setTimePlaying(this.timePlaying);
      btnPlayTime.classList.toggle("is-on", this.timePlaying);
      btnPlayTime.setAttribute("aria-pressed", String(this.timePlaying));
      this.renderTimeControl();
    });

    const btnAudio = document.getElementById("btnAudio");
    btnAudio.addEventListener("click", () => {
      const next = !this.audio.enabled;
      this.audio.setEnabled(next);
      btnAudio.classList.toggle("is-on", next);
      btnAudio.setAttribute("aria-pressed", String(next));
      btnAudio.textContent = next ? "🔊 Audio On" : "🔇 Audio";
      if (next && this.activeSequence.length) {
        const cur = this.activeSequence[this.seqCursor % this.activeSequence.length];
        if (cur && cur.isPrime) {
          this.audio.playPrime(cur.number, terminalFamily(cur.number), digitCount(cur.number), misparKatan(cur.number), cur.isBridge);
        }
      }
    });

    document.getElementById("btnResetView").addEventListener("click", () => {
      this.selectedFeaturedId = null;
      this.visibleFeatureId = '';
      document.querySelectorAll(".feat-card").forEach((c) => c.classList.remove("is-active"));
      this.planetarium.resetCameraOverview();
      this.onSceneChange?.();
    });

    document.querySelectorAll("#digitScaleRow .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        this.selectDigitScale(Number(chip.dataset.digits));
      });
    });

    document.querySelectorAll("#filterModeRow .chip-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = Number(btn.dataset.filter);
        this.activeFilter = f;
        document.querySelectorAll("#filterModeRow .chip-filter").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        if (this.activeDigits > 6 && f !== 0) {
          this.selectDigitScale(6);
        } else if (this.activeDigits <= 6) {
          this.selectDigitScale(this.activeDigits);
        }
        if (this.planetarium.unflattenTarget < 0.25) this.setUnflattenUI(1.0);
      });
    });

    const form = document.getElementById("oracleForm");
    const input = document.getElementById("oracleInput");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const parsed = parseUserQuery(input.value);
      if (!parsed) return;
      const neededDigits = digitCount(parsed.value);
      if (neededDigits > this.activeDigits && neededDigits <= 7) {
        this.selectDigitScale(neededDigits);
      }
      this.setUnflattenUI(1.0);
      if (!parsed.hebrewInput) {
        const qStr = toExactBigInt(parsed.value).toString();
        const originFeat = this.discoveries?.featured?.find((f) =>
          (
            (["hypercube_5d", "hypercube_4d"].includes(f.layout) &&
             String(f.vertices5d?.[0]?.val ?? f.primes?.[0]) === qStr) ||
            (f.layout === "magic_square_3x3" && f.primes?.some((p) => String(p) === qStr))
          )
        );
        if (originFeat) {
          this.selectFeaturedConstellation(originFeat);
          return;
        }
      }
      this.inspectValue(parsed.value, parsed.hebrewInput, null, true);
    });

    document.querySelectorAll(".seed-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        input.value = pill.dataset.query;
        form.requestSubmit();
      });
    });

    const btnKb = document.getElementById("btnToggleKeyboard");
    const pad = document.getElementById("alefbetPad");
    btnKb.addEventListener("click", () => {
      const open = pad.hasAttribute("hidden");
      if (open) pad.removeAttribute("hidden");
      else pad.setAttribute("hidden", "");
      btnKb.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("btnPrevStep").addEventListener("click", () => this.stepPermutation(-1, true));
    document.getElementById("btnNextStep").addEventListener("click", () => this.stepPermutation(1, true));
    document.getElementById("sliderTempo").addEventListener("input", (e) => {
      this.tempo = Number(e.target.value);
    });

    const dialog = document.getElementById("towerModal");
    document.getElementById("btnOpenTowerModal").addEventListener("click", () => {
      dialog.showModal();
    });

    const researchDialog = document.getElementById("researchModal");
    document.getElementById("btnOpenResearchModal").addEventListener("click", () => {
      researchDialog.showModal();
    });

    const verticalDialog = document.getElementById("vertical22Modal");
    document.getElementById("btnOpenVerticalModal").addEventListener("click", () => {
      verticalDialog.showModal();
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      for (const dlg of [dialog, researchDialog, verticalDialog]) {
        dlg.addEventListener("click", (event) => {
          if (event.target !== dlg) return;
          const rect = dlg.getBoundingClientRect();
          const isDialogContent = (
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width
          );
          if (!isDialogContent) dlg.close();
        });
      }
    }
  }

  renderFeaturedList() {
    const list = document.getElementById("featuredList");
    list.innerHTML = "";
    const wrapHeb = (txt) => txt.replace(/([\u0590-\u05FF׳״]+)/g, '<bdi dir="rtl">$1</bdi>');
    for (const feat of this.displayCatalog.featured) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "feat-card";
      btn.dataset.id = feat.id;
      btn.innerHTML = `
        <span class="feat-cat">${wrapHeb(feat.category)}</span>
        <span class="feat-title">${wrapHeb(feat.title)}</span>
        <span class="feat-sub">${wrapHeb(feat.subtitle)}</span>
      `;
      btn.classList.toggle("is-active",feat.id===this.visibleFeatureId);
      btn.addEventListener("click", () => this.selectFeaturedConstellation(this.discoveries.featured.find(item=>item.id===feat.id)));
      list.appendChild(btn);
    }
  }

  selectFeaturedConstellation(feat) {
    this.selectedFeaturedId = feat.id;
    document.querySelectorAll(".feat-card").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.id === feat.id);
    });

    const allVals = Array.isArray(feat.vertices5d)
      ? feat.vertices5d.map((v) => toExactBigInt(v.val))
      : feat.primes.map((p) => toExactBigInt(p));
    const maxB = allVals.reduce((acc, v) => (v > acc ? v : acc), 0n);
    const d = digitCount(maxB);
    if (d === 6 && this.activeDigits < 6) {
      this.selectDigitScale(6);
    }

    const firstVal = normalizeExactVal(feat.vertices5d?.[0]?.val ?? feat.primes[0]);
    this.setUnflattenUI(1.0);
    if (feat.layout === "vertical_22_floor") {
      this.setTopologyUI(2);
    }
    this.planetarium.focusConstellation(feat);
    this.inspectValue(firstVal, null, feat.insight, false, feat);
  }

  renderAlefBetKeyboard() {
    const pad = document.getElementById("alefbetPad");
    const input = document.getElementById("oracleInput");
    pad.innerHTML = "";

    for (const k of ALEFBET_KEYS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "heb-key";
      btn.title = `${letterName(k.name)} = ${k.val}`;
      btn.innerHTML = `<strong>${k.char}</strong><small>${k.val}</small>`;
      btn.addEventListener("click", () => {
        if (/^[\d.,\s]+$/.test(input.value.trim())) input.value = "";
        input.value += k.char;
        input.focus();
      });
      pad.appendChild(btn);
    }

    const gershayimBtn = document.createElement("button");
    gershayimBtn.type = "button";
    gershayimBtn.className = "heb-key";
    gershayimBtn.title = pick("Guershayim de millones (×1.000.000)","Gershayim for millions (×1,000,000)");
    gershayimBtn.innerHTML = `<strong>״</strong><small>×1M</small>`;
    gershayimBtn.addEventListener("click", () => {
      input.value += "״";
      input.focus();
    });
    pad.appendChild(gershayimBtn);

    const gereshBtn = document.createElement("button");
    gereshBtn.type = "button";
    gereshBtn.className = "heb-key";
    gereshBtn.title = pick("Gueresh de miles (×1.000)","Geresh for thousands (×1,000)");
    gereshBtn.innerHTML = `<strong>׳</strong><small>×1000</small>`;
    gereshBtn.addEventListener("click", () => {
      input.value += "׳";
      input.focus();
    });
    pad.appendChild(gereshBtn);

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "heb-key";
    clearBtn.title = pick("Borrar","Clear");
    clearBtn.innerHTML = `<strong>⌫</strong><small>${clearBtn.title}</small>`;
    clearBtn.addEventListener("click", () => {
      input.value = "";
      input.focus();
    });
    pad.appendChild(clearBtn);
  }

  renderTowerTable() {
    const tbody = document.getElementById("towerTableBody");
    tbody.innerHTML = "";
    for (const row of this.discoveries.tower) {
      const tr = document.createElement("tr");
      const ends = `${Number(row.ends["1"]).toLocaleString("es-ES")} / ${Number(row.ends["3"]).toLocaleString("es-ES")} / ${Number(row.ends["7"]).toLocaleString("es-ES")} / ${Number(row.ends["9"]).toLocaleString("es-ES")}`;
      tr.innerHTML = `
        <td><strong>${row.digits} ${row.digits === 1 ? "cifra" : "cifras"}</strong></td>
        <td><code>${row.pattern}</code></td>
        <td><strong>${row.count.toLocaleString("es-ES")}</strong></td>
        <td>${row.families.toLocaleString("es-ES")}</td>
        <td>${row.max_cluster.toLocaleString("es-ES")}</td>
        <td>${row.solitaires.toLocaleString("es-ES")}</td>
        <td><small>${ends}</small></td>
      `;
      tbody.appendChild(tr);
    }
  }

  inspectValue(rawN, hebrewTyped = null, customInsight = null, focus3D = false, explicitFeat = null) {
    const n = normalizeExactVal(rawN);
    this.visibleFeatureId = explicitFeat?.id || '';
    this.inspectedValue = n;
    const bn = toExactBigInt(n);
    const nFmt = formatExactInt(bn);
    const info = this.db.inspectNumber(n);


    if (focus3D) {
      const seenKeys = new Set();
      const combinedPrimes = [];
      for (const cand of [...(info.isPrime ? [n] : []), ...info.digitSiblings, ...info.hiddenBridges]) {
        const k = toExactBigInt(cand).toString();
        if (!seenKeys.has(k)) {
          seenKeys.add(k);
          combinedPrimes.push(normalizeExactVal(cand));
        }
      }
      this.planetarium.focusConstellation({
        primes: combinedPrimes,
        missing: info.isPrime ? info.compositeGaps.slice(0, 2) : [{
          number: n,
          gematria: info.gematria,
          gematriaSofit: info.gematriaSofit,
          factors: info.factors.map((f) => formatExactInt(f)).join(" × ")
        }],
        anchorNumber: n
      });
    }

    if (this.planetarium.rigNodes.length > 0) {
      this.activeSequence = this.planetarium.rigNodes.map((rn) => rn.data);
    } else {
      this.activeSequence = [{
        number: n,
        formatted: nFmt,
        isPrime: info.isPrime,
        isBridge: false,
        gematria: info.gematria
      }];
    }
    this.activeTzerufim = hebrewTyped ? [hebrewTyped, ...info.tzerufim.filter((x) => x !== hebrewTyped)] : info.tzerufim;
    this.seqCursor = Math.max(0, this.activeSequence.findIndex((x) => toExactBigInt(x.number) === bn));
    this.tzerufCursor = 0;

    this.inspection = {bn,info,hebrewTyped,customInsight,explicitFeat};
    this.renderInspector();
    this.updateTimelineReadout(false);
    this.onSceneChange?.();
  }

  renderInspector() {
    if(!this.inspection)return;
    const {bn,info,hebrewTyped,explicitFeat}=this.inspection;
    const nFmt=displayCount(bn);
    const lexEntries=this.displayCatalog.lexicon[bn.toString()] || [];
    const feature=this.displayCatalog.featured.find(card=>card.id===explicitFeat?.id)
      || (english() && explicitFeat?.en ? {...explicitFeat,...explicitFeat.en} : explicitFeat);
    const customInsight=feature?.insight || (this.inspection.customInsight && pick(this.inspection.customInsight,
      "Every coordinate (X, Y, Z) comes from a formula applied to the number itself."));
    const container = document.getElementById("inspectorBody");
    const statusBadge = info.isPrime
      ? `<span class="status-pill prime">${pick('✦ PRIMO · Columna','✦ PRIME · Column')} ${info.terminal}</span>`
      : `<span class="status-pill composite">${pick('◇ COMPUESTO','◇ COMPOSITE')} · ${info.factors.map((f) => grouped(formatExactInt(f))).join(" × ")}</span>`;

    const sofitNote = info.gematria !== info.gematriaSofit
      ? `${pick('Matriz 27 letras (Sofit):','27 letters (Sofit)')} <strong dir="rtl">${info.gematriaSofit}</strong>`
      : `${pick('Letras base:','Base letters')} <strong dir="rtl">${info.hebrewLetters}</strong>`;

    const sibCountLabel = info.siblingsTruncated
      ? `${info.digitSiblings.length}+ ${pick('hallados','found')}`
      : `${info.digitSiblings.length} ${info.digitSiblings.length === 1 && info.isPrime ? pick("(Solitario)","(solitary)") : pick("en familia","in this family")}`;

    const num9 = bn <= 999999999n ? Number(bn) : null;
    const blocksDisplay = num9 !== null
      ? `${Math.floor(num9 / 1000000)} · ${Math.floor(num9 / 1000) % 1000} · ${num9 % 1000}`
      : nFmt.replace(/[.,]/g, " · ");

    let html = `
      <div class="insp-hero">
        <div>
          <div class="insp-heb-big" dir="rtl">${hebrewTyped ? `${hebrewTyped} · ${info.gematria}` : info.gematria}</div>
          <div class="insp-sofit-sub">${sofitNote}</div>
        </div>
        <div class="insp-num-col">
          <div class="insp-num-big">${nFmt}</div>
          ${statusBadge}
        </div>
      </div>

      <div class="insp-meta-row">
        <div class="meta-box">
          <span>${pick('Columna (1..9)','Column (1–9)')}</span>
          <strong>${pick('Casillero','Position')} ${info.misparKatan}</strong>
        </div>
        <div class="meta-box">
          <span>${pick('Hermanos Primos','Prime permutations')}</span>
          <strong>${sibCountLabel}</strong>
        </div>
        <div class="meta-box">
          <span>${pick('Bloques de Miles','Thousands blocks')}</span>
          <strong>${blocksDisplay}</strong>
        </div>
      </div>
    `;

    if (info.minimal) {
      const m = info.minimal;
      const colsHtml = m.activeCols
        .map((c) => c.isTav ? `<bdi dir="rtl">${c.char}</bdi>×${grouped(c.countFormatted)}` : `<bdi dir="rtl">${c.char}</bdi>(${c.val})`)
        .join(" + ");
      const altHtml = m.altMinimalForms
        ? (m.altMinimalForms.length === 1
          ? ` · <strong>${pick('Combinación única','Only combination')}</strong> ${pick("en","in")} ${grouped(m.floorFormatted)} ${pick("letras","letters")}`
          : ` · ${m.altMinimalForms.length} ${pick('formas mínimas:','shortest spellings')} <strong dir="rtl">${m.altMinimalForms.join(" · ")}</strong>`)
        : "";
      html += `
        <div class="min-gem-banner">
          <div class="min-gem-top">
            <span><strong>${pick('Espacio Vertical 22L (Sin Base):','22 letter columns ·')}</strong> ${pick("Piso","Floor")} <code>L = ${grouped(m.floorFormatted)}</code> · <strong>${pick(m.shapeCode,m.shapeCode.replace("Semilla","Seed").replace("Forma","Form").replace("Sin unidad","No units digit"))}</strong> (<code>${pick(m.shapeFormula,m.shapeFormula.replace("1 letra","1 letter").replace("compuesto","composite"))}</code>)</span>
            <button type="button" class="link-btn" data-open-floor="${m.floorBig.toString()}">${pick('🏛 Ver Piso','🏛 View floor')} ${grouped(m.floorFormatted)} →</button>
          </div>
          <div>${pick('Fichas activas en las 22 columnas:','Letters used across the 22 columns')} <strong dir="rtl">${grouped(m.hebCompact)}</strong> [${colsHtml}]${altHtml}</div>
        </div>
      `;
    }

    if (info.tavThree) {
      const t3 = info.tavThree;
      const lettersStr = t3.letters.map((l) => `${l.char} (${l.val})`).join(" + ");
      const hebOnly = t3.letters.map((l) => l.char).join(" ");
      const prefixLabel = toExactBigInt(t3.k) > 0n
        ? `<strong>${grouped(t3.kFormatted)} × <bdi dir="rtl">ת</bdi></strong> (${grouped(t3.prefixFormatted)}) + `
        : `<strong>0 × <bdi dir="rtl">ת</bdi></strong> + `;
      html += `
        <div class="tav3-banner">
          ${pick('Escritura','Spelling')} <code dir="ltr">k·<bdi dir="rtl">ת</bdi> + 3 ${pick('letras','letters')}</code> · ${prefixLabel}<strong dir="rtl">${hebOnly}</strong> [${lettersStr} = ${t3.suffixSum}]
        </div>
      `;
    }

    if (customInsight) {
      const safeInsight = customInsight.replace(/([\u0590-\u05FF׳״]+)/g, '<bdi dir="rtl">$1</bdi>');
      html += `<div class="insight-banner">${safeInsight}</div>`;
    }
    if (!info.isPrime) {
      const uniqFactors = Array.from(new Set(info.factors.map((f) => toExactBigInt(f).toString())));
      const factorChips = uniqFactors
        .map((fStr) => `<button type="button" class="sib-chip" data-jump="${fStr}"><span>${grouped(formatExactInt(fStr))}</span><span class="h" dir="rtl">${toGematria(fStr, false)}</span></button>`)
        .join("");
      html += `
        <div class="sub-block">
          <h3>${pick('Factores Primos Exactos de','Prime factors of')} ${nFmt}</h3>
          <div class="sibling-grid">${factorChips}</div>
        </div>
      `;
    }

    if (lexEntries.length > 0) {
      const lexHtml = lexEntries
        .map((e) => `<div class="lex-item"><span>${e.meaning}</span><span class="w" dir="rtl">${e.word}</span></div>`)
        .join("");
      html += `
        <div class="sub-block">
          <h3>${pick('Resonancia en Guematría (valor','Gematria matches (value')} ${nFmt})</h3>
          ${lexHtml}
        </div>
      `;
    }

    if (this.activeTzerufim.length > 1) {
      const tzHtml = this.activeTzerufim
        .map((tz, idx) => {
          const hit = this.wordMap.get(tz);
          const cls = `tz-pill ${hit ? "has-meaning" : ""} ${idx === 0 ? "is-now" : ""}`;
          const title = hit ? `${tz}: ${hit.meaning}` : `${pick('Permutación temporal #','Permutation #')}${idx + 1}`;
          return `<span class="${cls}" data-tz-idx="${idx}" title="${title}">${tz}</span>`;
        })
        .join("");
      html += `
        <div class="sub-block">
          <h3>${pick('Tzerufim · Giros internos en el Tiempo (mismo valor','Tzerufim · Letter arrangements (same value')} ${nFmt})</h3>
          <div class="tzeruf-wheel" id="tzerufWheelBox">${tzHtml}</div>
        </div>
      `;
    }

    if (info.digitSiblings.length > 0) {
      const shown = info.digitSiblings.slice(0, 32);
      const chips = shown.map((p) => {
        const bp = toExactBigInt(p);
        const g = (bp < 1000000n && this.db.primeToIdx.has(Number(bp)))
          ? this.db.gematriaCache[this.db.primeToIdx.get(Number(bp))]
          : toGematria(bp, false);
        return `<button type="button" class="sib-chip ${bp === bn ? "is-current" : ""}" data-jump="${bp.toString()}"><span>${grouped(formatExactInt(bp))}</span><span class="h" dir="rtl">${g}</span></button>`;
      }).join("");
      const more = info.siblingsTruncated
        ? `<small style="color:var(--text-muted)">${pick('Mostrando las primeras','Showing the first')} ${shown.length} ${pick('permutaciones primas reales ordenadas','prime permutations in order')}</small>`
        : (info.digitSiblings.length > 32 ? `<small style="color:var(--text-muted)">+${info.digitSiblings.length - 32} ${pick('primos más en esta familia','more primes in this family')}</small>` : "");
      html += `
        <div class="sub-block">
          <h3>${pick('Hermanos Reales por Permutación (raíz','Prime permutations (digit family')} ${info.digitKey})</h3>
          <div class="sibling-grid">${chips}</div>
          ${more}
        </div>
      `;
    }

    if (info.hiddenBridges.length > 0) {
      const bChips = info.hiddenBridges.slice(0, 20).map((p) => {
        const g = this.db.gematriaCache[this.db.primeToIdx.get(p)];
        return `<button type="button" class="sib-chip is-bridge" data-jump="${p}" title="${pick('Mismas letras hebreas exactas, cifras decimales distintas','Same Hebrew letters, different decimal digits')}"><span>${grouped(formatExactInt(p))}</span><span class="h" dir="rtl">${g}</span></button>`;
      }).join("");
      html += `
        <div class="sub-block">
          <h3>${pick('⚡ Puentes Ocultos de Guematría (mismas letras','⚡ Hidden gematria bridges (same letters')} ${info.hebrewLetters})</h3>
          <div class="sibling-grid">${bChips}</div>
        </div>
      `;
    }

    const missingList = feature?.missing?.length ? feature.missing : info.compositeGaps.slice(0, 3);
    if (missingList.length > 0) {
      const gChips = missingList.map((m) => {
        const bm = toExactBigInt(m.number);
        return `
        <button type="button" class="sib-chip is-gap" data-jump="${bm.toString()}" title="${pick('Compuesto:','Composite')} ${grouped(m.factors)}">
          <span>◇ ${grouped(formatExactInt(bm))}</span>
          <small>(${grouped(m.factors)})</small>
        </button>
      `;
      }).join("");
      html += `
        <div class="sub-block">
          <h3>${pick('Vértices Rotos / Permutaciones Compuestas','Missing vertices and composite permutations')}</h3>
          <div class="sibling-grid">${gChips}</div>
        </div>
      `;
    }

    container.innerHTML = html;

    container.querySelectorAll("[data-open-floor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.openVerticalFloorModal) {
          this.openVerticalFloorModal(btn.dataset.openFloor);
        }
      });
    });

    container.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetN = normalizeExactVal(btn.dataset.jump);
        const targetStr = toExactBigInt(targetN).toString();
        const keepFeat = explicitFeat && (
          (Array.isArray(explicitFeat.primes) && explicitFeat.primes.some((p) => String(p) === targetStr)) ||
          (Array.isArray(explicitFeat.vertices5d) && explicitFeat.vertices5d.some((v) => String(v.val) === targetStr)) ||
          (Array.isArray(explicitFeat.missing) && explicitFeat.missing.some((m) => String(m.number) === targetStr))
        );
        if (keepFeat) {
          this.inspectValue(targetN, null, explicitFeat.insight, false, explicitFeat);
        } else {
          this.inspectValue(targetN, null, null, true);
        }
      });
    });

    document.getElementById("tlTitle").textContent = feature
      ? feature.title
      : `${pick('Constelación ','Constellation ')}${info.gematria} (${nFmt}) · ${this.activeSequence.length}${pick(' estados',' states')}`;
  }

  stepPermutation(delta, playSound = false) {
    if (this.activeSequence.length > 0) {
      this.seqCursor = (this.seqCursor + delta + this.activeSequence.length) % this.activeSequence.length;
    }
    if (this.activeTzerufim.length > 0) {
      this.tzerufCursor = (this.tzerufCursor + delta + this.activeTzerufim.length) % this.activeTzerufim.length;
    }
    this.updateTimelineReadout(playSound);
  }

  updateTimelineReadout(triggerAudio = false) {
    const highlighted = this.planetarium.highlightRigStep(this.seqCursor);
    const curNode = highlighted || this.activeSequence[this.seqCursor];
    this.onTimelineChange?.();

    const wheel = document.getElementById("tzerufWheelBox");
    if (wheel && this.activeTzerufim.length > 0) {
      wheel.querySelectorAll(".tz-pill").forEach((el, idx) => {
        el.classList.toggle("is-now", idx === this.tzerufCursor);
      });
    }

    const readout = document.getElementById("tlCurrentReadout");
    if (curNode) {
      const tzText = this.activeTzerufim.length > 1 && this.activeSequence.length === 1
        ? this.activeTzerufim[this.tzerufCursor]
        : curNode.gematria;
      const tag = curNode.isPrime ? (curNode.isBridge ? pick("⚡ Puente ת","⚡ Bridge ת") : pick("✦ Primo","✦ Prime")) : pick("◇ Hueco","◇ Gap");
      const curFmt = displayCount(toExactBigInt(curNode.number));
      readout.innerHTML = `<bdi dir="rtl">${tzText}</bdi> · <span>${curFmt}</span> <small>(${tag})</small>`;

      if (triggerAudio && this.audio.enabled) {
        if (curNode.isPrime) {
          this.audio.playPrime(
            curNode.number,
            terminalFamily(curNode.number),
            digitCount(curNode.number),
            misparKatan(curNode.number),
            curNode.isBridge
          );
        } else {
          this.audio.playBrokenGap();
        }
      }
    }
  }

  tickTimeWheel(dt) {
    if (!this.timePlaying) return;
    if (this.activeSequence.length <= 1 && this.activeTzerufim.length <= 1) return;

    const interval = 1.9 / (0.45 + this.tempo * 0.25);
    this.stepAccumulator += dt;
    if (this.stepAccumulator >= interval) {
      this.stepAccumulator = 0;
      this.stepPermutation(1, true);
    }
  }

  renderResearchModal() {
    const res = this.discoveries?.research;
    if (!res) return;

    const dialog = document.getElementById("researchModal");
    const tabs = Array.from(dialog.querySelectorAll('[role="tab"]'));
    const panels = Array.from(dialog.querySelectorAll('[role="tabpanel"]'));

    const activateTab = (targetTab, moveFocus = false) => {
      tabs.forEach((tab, idx) => {
        const selected = tab === targetTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panel = panels[idx];
        if (selected) {
          panel.removeAttribute("hidden");
          panel.tabIndex = 0;
        } else {
          panel.setAttribute("hidden", "until-found");
          panel.removeAttribute("tabindex");
        }
      });
      if (moveFocus) {
        targetTab.focus();
      }
      targetTab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
      panels[idx].addEventListener("beforematch", () => activateTab(tab, false));
    });

    const jumpToPrimeFromModal = (rawNum) => {
      const num = normalizeExactVal(rawNum);
      dialog.close();
      if (this.guidedActive) {
        document.getElementById("btnExitGuide").click();
      }
      this.setUnflattenUI(1.0);
      this.inspectValue(num, null, null, true);
    };

    const projectFeatFromModal = (featId) => {
      const feat = this.discoveries.featured.find((f) => f.id === featId);
      if (!feat) return;
      dialog.close();
      if (this.guidedActive) {
        document.getElementById("btnExitGuide").click();
      }
      this.selectFeaturedConstellation(feat);
    };

    // Panel 0: Nuevos Hallazgos (Récords 5D 26/32 y 25/32, Teseracto 4D puro en k=1, Caja 32 primos en k=1, Techos 5D/6D y 4 Letras)
    const nb = res.newBreakthroughs;
    const r18 = res.records12to18;
    const pNewBody = document.getElementById("researchPanelNewBody");
    if (nb && pNewBody) {
      const kt = nb.k1PureTesseract;
      const dimRows = nb.dimensionCeilings3L.map((d) => `
        <tr>
          <td><strong>${d.dim}</strong></td>
          <td>${d.geom}</td>
          <td>${d.admAll.toLocaleString("es-ES")}</td>
          <td>${d.admNoTav.toLocaleString("es-ES")}</td>
          <td>${d.status}</td>
        </tr>
      `).join("");

      const flRows = nb.fourLetters.map((f) => `
        <tr>
          <td><strong>${f.primes} primos</strong> (${f.quartets} cuartetos)</td>
          <td>${f.admissible.toLocaleString("es-ES")}</td>
        </tr>
      `).join("");

      const k1Chips = kt.vertices.slice().sort((a, b) => a - b).map((p) =>
        `<button type="button" class="prime-cell-btn" data-jump-prime="${p}">${p} (${p - 570 > 0 ? "+" : ""}${p - 570})</button>`
      ).join(" ");

      const rec5Rows = (r18?.fiveDRecords || []).map((rec) => `
        <tr>
          <td><strong>${rec.label}</strong><br><small style="color:var(--text-muted)">${rec.rule} · ${rec.digits} cifras</small></td>
          <td><strong>${rec.primesCount}</strong></td>
          <td><button type="button" class="prime-cell-btn" data-jump-prime="${rec.originRaw}">${rec.originFmt}</button></td>
          <td><button type="button" class="prime-cell-btn" data-jump-prime="${rec.maxVertexRaw}">${rec.maxVertexFmt}</button></td>
          <td><strong dir="rtl">${rec.bag}</strong> (${rec.lettersCount}L · ${rec.base10Families} base 10)</td>
        </tr>
      `).join("");

      const rec5Block = rec5Rows ? `
        <div class="research-lead" style="margin-bottom:0.9rem">
          <p>
            <strong>Nuevos Récords 5D en Bloques Posicionales (11 a 17 cifras · DOI <code>10.5281/zenodo.25675080</code>):</strong>
            mediante búsqueda <em>meet-in-the-middle</em> en C++17 sobre las 10.000 bolsas más densas <code>&lt; 10¹²</code> superamos el techo de 10 cifras (<code>24/32</code>), alcanzando
            <strong>26/32 primos (81,25 %) con 5/5 movimientos fijos de letras</strong> desde <code>21.619.742.597</code>, <strong>25/32 primos dentro de 4 bloques (&lt; 10¹²)</strong> acoplando <bdi dir="rtl">ת</bdi> + <bdi dir="rtl">{א,ט}</bdi> en <code>11.023.959.677</code>, y <strong>11 teseractos 4D uniformes 16/16 estrictos en 12 cifras</strong>.
            La ley de Hardy–Littlewood demuestra por qué no aparece un <code>32/32</code> a escala de laptop: debajo de <code>10²⁴</code> la esperanza global es <code>1,3 × 10⁻⁸</code> y el umbral de transición de fase donde nace el primer <code>32/32</code> se sitúa recién en <strong>33–34 cifras (11–12 bloques)</strong>.
          </p>
          <div class="research-actions-row">
            <button type="button" class="btn-accent" data-proj-feat="magic_square_3x3_8letters">✦ Cuadrado Mágico 3×3 (8L · 271.336.623)</button>
            <button type="button" class="btn-ghost" data-proj-feat="penteract_5d_26_32">✦ Penteracto 5D Récord 26/32</button>
            <button type="button" class="btn-ghost" data-proj-feat="hypercube_4d_uniform12_123831797179">✦ 1er Teseracto 4D Uniforme 12c</button>
            <a href="./cuadrado-magico/" class="btn-ghost" style="text-decoration:none;display:inline-flex;align-items:center">⊞ Publicación Mágico 3×3</a>
          </div>
        </div>

        <div tabindex="0" role="region" aria-label="Récords constructivos 5D entre 11 y 17 cifras" class="table-wrap">
          <table class="tower-table">
            <thead>
              <tr>
                <th>Escala y regla</th>
                <th>Primos / 32</th>
                <th>Origen P</th>
                <th>Vértice mayor</th>
                <th>Bolsa de letras</th>
              </tr>
            </thead>
            <tbody>${rec5Rows}</tbody>
          </table>
        </div>
      ` : "";

      pNewBody.innerHTML = `
        ${rec5Block}
        <div class="research-lead">
          <p>
            Al estudiar las <strong>215 sumas de 3 letras finales</strong> sin atarlas a cuartetos rígidos <code>{1,3,7,9}</code>, aparecen
            <strong>142.502 hipercubos aditivos 4D admisibles sin ninguna <bdi dir="rtl">ת</bdi> extra</strong>. ¡El primero nace en <strong>k = 1</strong>
            (<code>457 + 22e₁ + 30e₂ + 84e₃ + 90e₄</code>): <strong>16 primos entre 457 y 683</strong> perfectamente simétricos alrededor de <code>570</code>!
            Además, en el mismo <code>k = 1</code>, 8 rectángulos paralelos de pasos <code>(+18, +42)</code> forman una <strong>caja 8×2×2 de 32 primos simultáneos</strong>.
          </p>
          <div class="research-actions-row">
            <button type="button" class="btn-accent" data-proj-feat="tesseract_k1_pure_570">✦ Ver Teseracto k=1 (Centro 570) en 3D</button>
            <button type="button" class="btn-ghost" data-proj-feat="box32_k1_3letters">✦ Ver Caja 32 Primos (k=1) en 3D</button>
          </div>
        </div>

        <div class="tav3-banner">
          <strong>Los 16 primos del Teseracto k = 1 (<bdi dir="rtl">ת</bdi> + 3 letras &lt; 400, reflejados en 570):</strong><br>
          <div style="display:flex;flex-wrap:wrap;gap:0.3rem;margin-top:0.35rem">${k1Chips}</div>
        </div>

        <div tabindex="0" role="region" aria-label="Techo global de dimensión para hipercubos aditivos en tres letras" class="table-wrap">
          <table class="tower-table">
            <thead>
              <tr>
                <th>Dimensión</th>
                <th>Cubos geométricos</th>
                <th>Admisibles (con <bdi dir="rtl">ת</bdi>)</th>
                <th>Admisibles (sin <bdi dir="rtl">ת</bdi>)</th>
                <th>Resultado demostrado</th>
              </tr>
            </thead>
            <tbody>${dimRows}</tbody>
          </table>
        </div>

        <div class="modal-insights">
          <div class="insight-card">
            <h3>Cuatro Letras Finales (k·ת + 4L)</h3>
            <p>12.650 combinaciones → 93 bases de cuartetos. El primo <code>13</code> clava el techo máximo en <strong>9 cuartetos = 36 primos</strong> (5 familias admisibles; 13.130 para 20 primos; 0 para 40).</p>
          </div>
          <div class="insight-card">
            <h3>Optimalidad Global 5D (&lt; 10⁹ y &lt; 10¹⁰)</h3>
            <p>Demostramos por censo exhaustivo que con letras fijas en bloques el máximo global es <strong>22/32 primos en 9 cifras</strong> (solo 3 estrictos, nuevo mínimo <code>21.584.533</code>) y <strong>24/32 en 10 cifras</strong>.</p>
          </div>
          <div class="insight-card">
            <h3>Cotas 32/32 Bajadas a 129 y 294 Cifras</h3>
            <p>Estratificando Cauchy–Schwarz módulo <code>111 = 3 × 37</code> bajamos con fracciones exactas la existencia garantizada de 32/32 primos de <code>135 → 129</code> cifras (letras fijas) y de <code>300 → 294</code> cifras (22 letras).</p>
          </div>
        </div>

        <div tabindex="0" role="region" aria-label="Familias admisibles con cuatro letras después de tav" class="table-wrap">
          <table class="tower-table">
            <thead>
              <tr>
                <th>Cuartetos con 4 letras finales</th>
                <th>Familias matemáticamente admisibles</th>
              </tr>
            </thead>
            <tbody>${flRows}</tbody>
          </table>
        </div>
      `;
    }

    // Panel 1: 16 Primos (k·ת + 3 Letras)
    const p16 = res.sixteenPrimes;
    const rows16Html = p16.rows.map((r) => `
      <tr>
        <th><bdi dir="rtl">${r.letters}</bdi> (${r.val})</th>
        ${r.primes.map((p) => `<td><button type="button" class="prime-cell-btn" data-jump-prime="${p}">${p.toLocaleString("es-ES")}</button></td>`).join("")}
      </tr>
    `).join("");

    const admHtml = p16.admissibility.map((a) => `
      <tr>
        <td><strong>${a.primes} primos</strong> (${a.quartets} cuartetos)</td>
        <td>${a.admissible.toLocaleString("es-ES")}</td>
        <td>${a.scannedK}</td>
        <td>${a.result}</td>
      </tr>
    `).join("");

    const p16Body = document.getElementById("researchPanel16Body");
    p16Body.innerHTML = `
      <div class="research-lead">
        <p>
          Con <strong>k = ${p16.k.toLocaleString("es-ES")}</strong> letras <bdi dir="rtl">ת</bdi> (prefijo <code>${p16.prefix400.toLocaleString("es-ES")}</code>) y tres letras finales aparecen
          <strong>16 primos simultáneos en 4 cuartetos completos</strong> (y 30 primos en toda la fila). Los primeros 12 primos (<code>20, 140, 260</code>, paso <code>+120</code>) son simétricos alrededor de <code>${p16.symmetryCenter12.toLocaleString("es-ES")}</code>; la cuarta fila salta <code>+210</code> (<code>470 = ע + ת</code>, equivalente a un puente hacia <code>k + 1</code> letras <bdi dir="rtl">ת</bdi> + dos letras).
        </p>
        <div class="research-actions-row">
          <button type="button" class="btn-accent" data-proj-feat="sixteen_primes_3letters">✦ Ver los 16 Primos en 3D</button>
          <button type="button" class="btn-ghost" data-proj-feat="twelve_primes_k39">Ver 12 Primos en k = 39</button>
          <button type="button" class="btn-ghost" data-proj-feat="mirror_23_pairs_1050">Ver 23 Parejas Espejo (1.050)</button>
        </div>
      </div>

      <div tabindex="0" role="region" aria-label="Tabla de los 16 primos simultáneos" class="table-wrap">
        <table class="tower-table">
          <thead>
            <tr>
              <th>Dos letras (Base)</th>
              <th><bdi dir="rtl">א</bdi> (+1)</th>
              <th><bdi dir="rtl">ג</bdi> (+3)</th>
              <th><bdi dir="rtl">ז</bdi> (+7)</th>
              <th><bdi dir="rtl">ט</bdi> (+9)</th>
            </tr>
          </thead>
          <tbody>${rows16Html}</tbody>
        </table>
      </div>

      <div tabindex="0" role="region" aria-label="Límites matemáticos por divisibilidad para tres letras" class="table-wrap">
        <table class="tower-table">
          <thead>
            <tr>
              <th>Objetivo</th>
              <th>Familias admisibles</th>
              <th>Prefijos k explorados</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>${admHtml}</tbody>
        </table>
      </div>

      <div class="modal-insights">
        <div class="insight-card">
          <h3>Teorema de Representación (&gt; 401)</h3>
          <p>Todo número primo mayor que <strong>401</strong> se escribe con <code>k ≥ 1</code> copias de <bdi dir="rtl">ת</bdi> seguidas de exactamente 3 letras hebreas (y con <code>k = 0</code> entran todos los primos impares desde el 3). Puedes verlo en vivo en el panel derecho al tocar cualquier primo.</p>
        </div>
        <div class="insight-card">
          <h3>Por qué las 3 letras solas no filtran compuestos</h3>
          <p>Para cualquier entero <code>&gt; 1.200</code>, las colas posibles de 3 letras dependen solo del resto módulo <code>400</code>. Por el Teorema de Dirichlet, cada una de las 215 colas produce infinitos primos e infinitos compuestos al variar <code>k</code>.</p>
        </div>
        <div class="insight-card">
          <h3>Por qué sí disparan primos simultáneos</h3>
          <p>En <code>k = 2</code>, 46 primos forman 23 parejas alrededor de <code>1.050</code> (suma <code>2.100 = 10 × 210</code>): si un miembro esquiva <code>2, 3, 5 y 7</code>, su espejo también los esquiva gratis. En <code>k = 1</code> aparecen 80 primos sueltos (cota universal: 98).</p>
        </div>
      </div>
    `;

    // Panel 2: 12 Primos (k·ת + 2 Letras · 7 casos = 84 primos)
    const p12 = res.twelvePrimes;
    const p12Body = document.getElementById("researchPanel12Body");
    let activeCaseIdx = 0;

    const render12Case = (idx) => {
      activeCaseIdx = idx;
      const c = p12.cases[idx];
      const pills = p12.cases.map((item, i) => `
        <button type="button" class="case-pill ${i === idx ? "is-selected" : ""}" data-case12-idx="${i}">
          Caso ${item.caseNum} (<bdi dir="rtl">${item.familyLetters}</bdi>)
        </button>
      `).join("");

      const rowsHtml = c.bases.map((b) => `
        <tr>
          <th><bdi dir="rtl">${b.letter}</bdi> (${b.val})</th>
          ${b.primes.map((p) => `<td><button type="button" class="prime-cell-btn" data-jump-prime="${p}">${p.toLocaleString("es-ES")}</button></td>`).join("")}
        </tr>
      `).join("");

      p12Body.innerHTML = `
        <div class="research-lead">
          <p>
            Con dos letras después de <bdi dir="rtl">ת</bdi>, módulo 21 demuestra que <strong>3 cuartetos simultáneos (12 primos) es el máximo absoluto posible</strong> (solo sobreviven <code>k ≡ 0, 4, 15 mod 21</code>).
            Hasta 20 billones de <bdi dir="rtl">ת</bdi> aparecen exactamente <strong>7 casos (84 primos verificados</strong>, máximo <code>${p12.maxPrime.toLocaleString("es-ES")}</code>).
          </p>
          <button type="button" class="btn-accent" id="btnProjectCurrent12Case">✦ Proyectar Caso ${c.caseNum} en 3D</button>
        </div>

        <div class="case-pill-row" role="group" aria-label="Seleccionar uno de los 7 casos verificados">
          ${pills}
        </div>

        <div class="tav3-banner">
          <strong>Caso ${c.caseNum}</strong> · Prefijo: <strong>${c.k.toLocaleString("es-ES")} × <bdi dir="rtl">ת</bdi></strong> = <code>${c.prefix400.toLocaleString("es-ES")}</code> · Familia: <strong dir="rtl">${c.familyLetters}</strong>
        </div>

        <div tabindex="0" role="region" aria-label="Matriz de 12 primos del caso seleccionado" class="table-wrap">
          <table class="tower-table">
            <thead>
              <tr>
                <th>1ª Letra</th>
                <th><bdi dir="rtl">א</bdi> (+1)</th>
                <th><bdi dir="rtl">ג</bdi> (+3)</th>
                <th><bdi dir="rtl">ז</bdi> (+7)</th>
                <th><bdi dir="rtl">ט</bdi> (+9)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;

      p12Body.querySelectorAll("[data-case12-idx]").forEach((btn) => {
        btn.addEventListener("click", () => render12Case(Number(btn.dataset.case12Idx)));
      });
      p12Body.querySelectorAll("[data-jump-prime]").forEach((btn) => {
        btn.addEventListener("click", () => jumpToPrimeFromModal(btn.dataset.jumpPrime));
      });
      document.getElementById("btnProjectCurrent12Case").addEventListener("click", () => {
        dialog.close();
        if (this.guidedActive) document.getElementById("btnExitGuide").click();
        const customFeat = {
          id: `twelve_case_${c.caseNum}`,
          en: {
            title: `12 primes · Case ${c.caseNum} (${c.k.toLocaleString("en-US")} × ת + ${c.familyLetters})`,
            insight: `Case ${c.caseNum} of seven found up to 20 trillion tavs. Start at 400k = ${c.prefix400.toLocaleString("en-US")} and use ${c.bases.map(b=>b.letter+"="+b.val).join(", ")}. All 12 numbers were verified by trial division.`
          },
          title: `12 Primos · Caso ${c.caseNum} (${c.k.toLocaleString("es-ES")} × ת + ${c.familyLetters})`,
          layout: "quartet_grid",
          prefix400: c.prefix400,
          primes: c.primes,
          missing: [],
          insight: `Caso ${c.caseNum} de los 7 hallados hasta 20 billones de ת: prefijo 400k = ${c.prefix400.toLocaleString("es-ES")} con bases ${c.bases.map((b) => `${b.letter}=${b.val}`).join(", ")}. Los 12 números son primos comprobados por división exacta.`
        };
        this.setUnflattenUI(1.0);
        this.planetarium.focusConstellation(customFeat);
        this.inspectValue(c.primes[0], null, customFeat.insight, false, customFeat);
      });
    };
    render12Case(activeCaseIdx);

    // Panel Álef, Bet y Simetrías de Primalidad (929 vs 1.729 y los 12 compuestos hasta 100M)
    const ab = res.alefBetSymmetry;
    const pAlefBody = document.getElementById("researchPanelAlefBody");
    if (ab && pAlefBody) {
      const abRows = ab.twelveAlefComposites.map((c) => `
        <tr>
          <td>${c.segment}</td>
          <td><button type="button" class="prime-cell-btn" data-jump-prime="${c.n}">${c.n.toLocaleString("es-ES")}</button></td>
          <td><code>${c.factors}</code></td>
          <td>${c.forms} (${c.formsWithAlef} con <bdi dir="rtl">א</bdi>)</td>
          <td><code>${c.bases}</code></td>
          <td>${c.passesFermat2 ? "1 (pasa Fermat base 2)" : c.fermat2Rem.toLocaleString("es-ES")}</td>
        </tr>
      `).join("");

      pAlefBody.innerHTML = `
        <div class="research-lead">
          <p>
            Síntesis de <code>simetria-tres-letras</code> y <code>alef-y-bet</code>: el primo <strong>929</strong> y el número de Carmichael
            <strong>1.729 = 7 × 13 × 19</strong> comparten exactamente las mismas cinco ternas posibles (como <bdi dir="rtl">ט כ ק</bdi> = 9 + 20 + 100), pero elevar al cuadrado la base 20 certifica <code>1.065² ≡ 1 (mod 1.729)</code> sin buscar divisores.
            Entre 403 y 100.000.000 solo <strong>12 compuestos</strong> superan la prueba fuerte de Miller–Rabin en todas las letras de sus ternas: <strong>12 de 12 llevan <bdi dir="rtl">א</bdi> = 1 en todas sus escrituras</strong> (incluido <code>25.326.001</code> con 3 ternas distintas).
          </p>
          <div class="research-actions-row">
            <button type="button" class="prime-cell-btn" data-jump-prime="929">Inspeccionar 929 (Primo)</button>
            <button type="button" class="prime-cell-btn" data-jump-prime="1729">Inspeccionar 1.729 (7×13×19)</button>
            <button type="button" class="prime-cell-btn" data-jump-prime="25326001">Inspeccionar 25.326.001</button>
          </div>
        </div>

        <div class="modal-insights">
          <div class="insight-card">
            <h3>Por qué aparece <bdi dir="rtl">א</bdi> (1) en los 12 casos</h3>
            <p>Como <code>1ᵐ = 1</code> siempre, <bdi dir="rtl">א</bdi> no aporta una base informativa de potencia: deja menos bases mayores que 1 para detectar pseudoprimos fuertes, sin implicar que llevar <bdi dir="rtl">א</bdi> haga compuesto al número.</p>
          </div>
          <div class="insight-card">
            <h3>El papel de <bdi dir="rtl">ב</bdi> (2) y Sorenson–Webster</h3>
            <p>Agregar <code>2ⁿ⁻¹ mod n</code> (<bdi dir="rtl">ב</bdi> = 2) descarta de inmediato 8 de los 12 casos (incluidos los 5 primeros hasta 10⁶). Para certeza total bajo <code>2⁶⁴</code> bastan las 12 bases primas fijas de 2 a 37.</p>
          </div>
          <div class="insight-card">
            <h3>Identidad polinómica exacta</h3>
            <p>Para <code>gcd(n, abc) = 1</code>, la identidad coeficiente a coeficiente <code>(aX + bY + cZ)ⁿ ≡ aXⁿ + bYⁿ + cZⁿ (mod n)</code> caracteriza exactamente a los primos de cualquier tamaño.</p>
          </div>
        </div>

        <div tabindex="0" role="region" aria-label="Los 12 compuestos hasta 100 millones que pasan la prueba fuerte en todas sus letras" class="table-wrap">
          <table class="tower-table">
            <thead>
              <tr>
                <th>Tramo</th>
                <th>Compuesto n</th>
                <th>Factorización exacta</th>
                <th>Ternas</th>
                <th>Bases &gt; 1</th>
                <th>Resto <code>2ⁿ⁻¹ mod n</code></th>
              </tr>
            </thead>
            <tbody>${abRows}</tbody>
          </table>
        </div>
      `;
    }

    // Panel 3: Teseracto 4D (823.251.199 -> 1.999.020.253) y 5D (32 primos)
    const hc = res.hypercube4D;
    const hcPairsHtml = [];
    for (let i = 0; i < 8; i++) {
      const v0 = hc.vertices[i];
      const v1 = hc.vertices[i + 8];
      hcPairsHtml.push(`
        <tr>
          <td><code>A=${v0.A} B=${v0.B} C=${v0.C}</code></td>
          <td><button type="button" class="prime-cell-btn" data-jump-prime="${v0.number}">${v0.number.toLocaleString("es-ES")}</button></td>
          <td><button type="button" class="prime-cell-btn" data-jump-prime="${v1.number}">${v1.number.toLocaleString("es-ES")}</button></td>
        </tr>
      `);
    }
    const strict12Rows = (r18?.strict4DTesseracts12D || []).filter((t) => t.uniform).map((t) => `
      <tr>
        <td><button type="button" class="prime-cell-btn" data-jump-prime="${t.originRaw}">${t.originFmt}</button></td>
        <td><button type="button" class="prime-cell-btn" data-jump-prime="${t.maxVertexRaw}">${t.maxVertexFmt}</button></td>
        <td>${t.lettersCount} (<strong dir="rtl">${t.bag}</strong>)</td>
        <td>${t.base10Families}</td>
      </tr>
    `).join("");

    const strict12Block = strict12Rows ? `
      <div class="tav3-banner" style="margin-top:0.85rem">
        <strong>Resuelto en 12 cifras: 11 teseractos 16/16 uniformes con 4/4 movimientos fijos</strong> (primer origen uniforme: <code>123.831.797.179 → 729.173.591.437</code>; menor vértice máximo uniforme: <code>271.593.364.817 → 591.667.714.073</code>; y un mixto 9–12 cifras desde <code>661.779.197</code>).
      </div>
      <div tabindex="0" role="region" aria-label="Los 11 teseractos 4D uniformes de 12 cifras con 4 movimientos fijos" class="table-wrap">
        <table class="tower-table">
          <thead>
            <tr>
              <th>Menor vértice (12 cifras)</th>
              <th>Mayor vértice (12 cifras)</th>
              <th>Bolsa de letras</th>
              <th>Familias base 10</th>
            </tr>
          </thead>
          <tbody>${strict12Rows}</tbody>
        </table>
      </div>
    ` : "";

    const p4DBody = document.getElementById("researchPanel4DBody");
    p4DBody.innerHTML = `
      <div class="research-lead">
        <p>
          Al agrupar en bloques posicionales de tres cifras, el origen <strong>823.251.199</strong> genera un <strong>hipercubo aditivo 4D perfecto de 16 primos</strong> usando exactamente las mismas 10 letras hebreas (<strong dir="rtl">${hc.letters}</strong>) en sus 16 vértices. Al subir a 12 cifras nacen los primeros <strong>11 teseractos 16/16 de longitud uniforme con 4/4 ejes fijos</strong>, y por el teorema de Erdős (1964) existen <strong>infinitos hipercubos de <code>2ᵈ</code> primos con las mismas letras para toda dimensión <code>d ≥ 1</code></strong>.
        </p>
        <div class="research-actions-row">
          <button type="button" class="btn-accent" data-proj-feat="hypercube_4d_823251199">✦ Teseracto 10L (823.251.199)</button>
          <button type="button" class="btn-ghost" data-proj-feat="hypercube_4d_uniform12_123831797179">✦ 1er Uniforme 12c (123.831.797.179)</button>
          <a href="./hipercubo/" class="btn-ghost" style="text-decoration:none;display:inline-flex;align-items:center">📄 Hipercubo 16p (/hipercubo/)</a>
          <a href="./dimension-arbitraria/" class="btn-ghost" style="text-decoration:none;display:inline-flex;align-items:center">∞ Teorema Dimensión d (/dimension-arbitraria/)</a>
        </div>
      </div>

      <div tabindex="0" role="region" aria-label="Los 16 vértices primos del teseracto de diez letras fijas" class="table-wrap">
        <table class="tower-table">
          <thead>
            <tr>
              <th>Decisiones A · B · C</th>
              <th>Eje D = 0 (9 cifras · <bdi dir="rtl">א</bdi> en miles)</th>
              <th>Eje D = 1 (10 cifras · +999.999.000)</th>
            </tr>
          </thead>
          <tbody>${hcPairsHtml.join("")}</tbody>
        </table>
      </div>
      ${strict12Block}
    `;

    // Panel 4: Cuarteto 8.032 & Síntesis Honesta
    const q8 = res.quartet8032;
    const p8032Body = document.getElementById("researchPanel8032Body");
    p8032Body.innerHTML = `
      <div class="research-lead">
        <p>
          Auditoría independiente de los cuartetos <code>400k + {1, 3, 7, 9}</code> (ensayo #8.032 en <code>k = ${q8.k.toLocaleString("es-ES")}</code>, centro <code>400k + 5 = ${q8.center.toLocaleString("es-ES")}</code>) y separación estricta entre lo que es estructura aritmética real y lo que no predice primos.
        </p>
        <div class="research-actions-row">
          ${q8.primes.map((p) => `<button type="button" class="prime-cell-btn" data-jump-prime="${p}">${p.toLocaleString("es-ES")}</button>`).join("")}
        </div>
      </div>

      <div class="modal-insights">
        <div class="insight-card">
          <h3>Simetría del Centro (400k + 5)</h3>
          <p>Filtrar <code>k mod 21 ∈ {1, 10, 16}</code> descarta 6 de cada 7 posiciones, y evaluar un solo resto en el centro <code>C = 400k + 5</code> frente a <code>±2, ±4</code> acelera la búsqueda exacta a <code>0,34 ms</code> en Python con criba modular.</p>
        </div>
        <div class="insight-card">
          <h3>Control Ciego (200 tramos)</h3>
          <p>A igualdad de información modular, el inventario de letras no adivina dónde cae el próximo primo aislado en la recta: en bloques de 3 cifras las letras fijan la suma de bloques y por lo tanto <code>N mod 999</code> (<code>27 × 37</code>).</p>
        </div>
        <div class="insight-card">
          <h3>Lo que SÍ sobrevive y vale oro</h3>
          <p>1) Los <strong>hipercubos por movimiento de letras entre bloques</strong> (8, 16 y 32 primos invisibles en base 10), y 2) Las <strong>constelaciones simultáneas</strong> sincronizadas por saltos múltiplos de <code>30</code> y <code>210</code> (12 y 16 primos simultáneos).</p>
        </div>
      </div>
    `;

    for (const container of [pNewBody, p16Body, pAlefBody, p4DBody, p8032Body]) {
      if (!container) continue;
      container.querySelectorAll("[data-jump-prime]").forEach((btn) => {
        btn.addEventListener("click", () => jumpToPrimeFromModal(btn.dataset.jumpPrime));
      });
      container.querySelectorAll("[data-proj-feat]").forEach((btn) => {
        btn.addEventListener("click", () => projectFeatFromModal(btn.dataset.projFeat));
      });
    }
  }

  initVertical22Explorer() {
    const dialog = document.getElementById("vertical22Modal");
    if (!dialog) return;
    const form = document.getElementById("v22FloorForm");
    const input = document.getElementById("v22FloorInput");
    const btnPrev = document.getElementById("btnV22PrevFloor");
    const btnNext = document.getElementById("btnV22NextFloor");
    const btnProj = document.getElementById("btnV22Project3D");
    const summaryEl = document.getElementById("v22FloorSummary");
    const matrixEl = document.getElementById("v22MatrixGrid");
    const filterRowEl = document.getElementById("v22ShapeFilterRow");
    const primesGridEl = document.getElementById("v22PrimesGrid");

    let currentFloorData = null;
    let activeShapeFilter = "all"; // "all" | "1" | "2" | "3" | "4" | "unique"
    const FORBIDDEN_INDICES = new Set([3, 5, 7]); // ד=4, ו=6, ח=8 (0-indexed)

    const renderFloor = (rawFloor) => {
      const clean = String(rawFloor).replace(/[.,\s]/g, "");
      if (!/^\d+$/.test(clean) || BigInt(clean) < 1n) return;
      const data = enumerateVerticalFloor(clean, this.db);
      if (!data) return;
      currentFloorData = data;
      input.value = data.floorFormatted;

      dialog.querySelectorAll("[data-v22-preset]").forEach((p) => {
        p.classList.toggle("is-selected", p.dataset.v22Preset === data.floorBig.toString());
      });

      const quartetBadge = data.byShape[1] === 4
        ? ` · <strong>★ ¡Cuarteto completo 4/4 en Forma I!</strong>`
        : "";
      summaryEl.innerHTML =
        `<strong>Piso Vertical L = ${data.floorFormatted}</strong> · Rango sin base: <code>[${data.minIntFormatted} .. ${data.maxIntFormatted}]</code> · ` +
        `<strong>${data.totalIntegers}</strong> enteros (<strong>${data.candidateSlots}</strong> ${data.floorBig === 1n ? 'candidatos, incluidos 2 y 5' : 'candidatos coprimos con 10'}) → ` +
        `<strong>${data.primes.length} números primos verificados</strong>${quartetBadge}`;

      // Render 22 horizontal columns (א=1 .. ת=400)
      const maxColCnt = Math.max(1, ...data.colOccupancy);
      matrixEl.innerHTML = ALEFBET_KEYS.map((k, idx) => {
        const cnt = data.colOccupancy[idx];
        const isForb = FORBIDDEN_INDICES.has(idx);
        const isTav = idx === 21;
        const pct = cnt > 0 ? Math.max(12, Math.round((cnt / maxColCnt) * 100)) : 0;
        const cls = [
          "v22-col",
          cnt > 0 ? "is-active-col" : "",
          isForb ? "is-forbidden" : "",
          isTav ? "is-tav" : ""
        ].filter(Boolean).join(" ");
        const title = isForb
          ? `Columna ${idx + 1}: ${k.char} (${k.val}) — Cañón prohibido eterno (0 primos en todo el universo)`
          : `Columna ${idx + 1}: ${k.char} (${k.name} = ${k.val}) — presente en ${cnt} primo(s) de este piso`;
        return `
          <div class="${cls}" title="${title}">
            <span class="v22-idx">#${idx + 1}</span>
            <div class="v22-bar-track"><div class="v22-bar-fill" style="height:${pct}%"></div></div>
            <span class="v22-heb" dir="rtl">${k.char}</span>
            <span class="v22-val">${k.val}</span>
            <span class="v22-cnt">${cnt}</span>
          </div>
        `;
      }).join("");

      const hasUniquenessInfo = data.floorBig === 2n || data.floorBig === 3n;
      const uniqueCount = hasUniquenessInfo
        ? data.primes.filter((p) => p.altMinimalForms && p.altMinimalForms.length === 1).length
        : 0;

      const filters = [
        { id: "all", label: `Todas (${data.primes.length})` },
        ...(data.byShape[0] > 0 ? [{ id: "0", label: `Semillas (${data.byShape[0]})` }] : []),
        { id: "1", label: `Forma I ת+U (${data.byShape[1]})` },
        { id: "2", label: `Forma II ת+D+U (${data.byShape[2]})` },
        { id: "3", label: `Forma III ת+C+U (${data.byShape[3]})` },
        { id: "4", label: `Forma IV ת+C+D+U (${data.byShape[4]})` },
        ...(hasUniquenessInfo ? [{ id: "unique", label: `Combinación única (${uniqueCount})` }] : [])
      ];
      if (!filters.some((f) => f.id === activeShapeFilter)) activeShapeFilter = "all";

      filterRowEl.innerHTML = filters.map((f) => `
        <button type="button" class="case-pill ${activeShapeFilter === f.id ? "is-selected" : ""}" data-v22-shape="${f.id}">
          ${f.label}
        </button>
      `).join("");

      filterRowEl.querySelectorAll("[data-v22-shape]").forEach((b) => {
        b.addEventListener("click", () => {
          activeShapeFilter = b.dataset.v22Shape;
          renderFloor(data.floorBig.toString());
        });
      });

      const shownPrimes = data.primes.filter((p) => {
        if (activeShapeFilter === "all") return true;
        if (activeShapeFilter === "unique") return p.altMinimalForms && p.altMinimalForms.length === 1;
        return String(p.shapeId) === activeShapeFilter;
      });

      primesGridEl.innerHTML = shownPrimes.length === 0
        ? `<div style="color:var(--text-muted);font-size:0.78rem;padding:0.4rem">0 primos en esta forma dentro del Piso L = ${data.floorFormatted}.</div>`
        : shownPrimes.map((p) => {
          const altNote = p.altMinimalForms
            ? (p.altMinimalForms.length === 1 ? " · Única" : ` · ${p.altMinimalForms.length} pares/ternas (${p.altMinimalForms.join(" / ")})`)
            : "";
          return `
            <button type="button" class="v22-prime-card" data-v22-jump="${p.exactStr}">
              <div class="v22-prime-top">
                <span class="v22-prime-num">${p.formatted}</span>
                <span class="v22-prime-heb" dir="rtl">${p.hebCompact}</span>
              </div>
              <div class="v22-prime-meta">${p.shapeCode} · Col #${p.leadColIdx}${altNote}</div>
            </button>
          `;
        }).join("");

      primesGridEl.querySelectorAll("[data-v22-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetVal = normalizeExactVal(btn.dataset.v22Jump);
          dialog.close();
          if (this.guidedActive) document.getElementById("btnExitGuide")?.click();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(2);
          this.inspectValue(targetVal, null, null, true);
        });
      });
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      renderFloor(input.value);
    });

    btnPrev.addEventListener("click", () => {
      if (!currentFloorData || currentFloorData.floorBig <= 1n) return;
      renderFloor((currentFloorData.floorBig - 1n).toString());
    });

    btnNext.addEventListener("click", () => {
      if (!currentFloorData) return;
      renderFloor((currentFloorData.floorBig + 1n).toString());
    });

    dialog.querySelectorAll("[data-v22-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeShapeFilter = "all";
        renderFloor(btn.dataset.v22Preset);
      });
    });

    btnProj.addEventListener("click", () => {
      if (!currentFloorData || currentFloorData.primes.length === 0) return;
      const d = currentFloorData;
      dialog.close();
      if (this.guidedActive) document.getElementById("btnExitGuide")?.click();
      const customFeat = {
        id: `vertical_floor_${d.floorBig.toString()}`,
        en: {
          title: `Floor L = ${d.floorBig.toLocaleString("en-US")} (${d.primes.length} primes · 22 letter columns)`,
          insight: `Each number on this floor needs at least ${d.floorBig.toLocaleString("en-US")} letters. The ${d.primes.length} primes span four forms, I (${d.byShape[1]}), II (${d.byShape[2]}), III (${d.byShape[3]}) and IV (${d.byShape[4]}). Columns ד (4), ו (6) and ח (8) stay empty.`
        },
        title: `Piso Vertical L = ${d.floorFormatted} (${d.primes.length} primos · 22 Columnas Sin Base)`,
        layout: "vertical_22_floor",
        useMinimalLabels: true,
        primes: d.primes.map((p) => p.val),
        missing: [],
        insight: `Piso Vertical L = ${d.floorFormatted} en guematría aditiva mínima sin base ([${d.minIntFormatted} .. ${d.maxIntFormatted}]): ${d.primes.length} primos reales distribuidos en Forma I (${d.byShape[1]}), Forma II (${d.byShape[2]}), Forma III (${d.byShape[3]}) y Forma IV (${d.byShape[4]}). Las columnas ד (4), ו (6) y ח (8) permanecen en cero absoluto.`
      };
      this.setUnflattenUI(1.0);
      this.setTopologyUI(2);
      this.planetarium.focusConstellation(customFeat);
      this.inspectValue(d.primes[0].val, null, customFeat.insight, false, customFeat);
    });

    this.openVerticalFloorModal = (floorStr) => {
      activeShapeFilter = "all";
      renderFloor(floorStr);
      dialog.showModal();
    };

    renderFloor("3");
  }

  initGuidedTour() {
    const steps = [
      {
        es: {
          title: "Un cielo en la recta numérica",
          text: "Acercate a la recta. Entre 0 y 100 brillan 25 primos. Tocá el 97 o el 79 y seguí el hilo de sus cifras. ¿Qué cambia al darles vuelta?",
          nextLabel: "Desaplanar al Cubo Real →"
        },
        en: {
          title: "A sky on the number line",
          text: "Look closer at the line. Between 0 and 100, 25 primes light up. Tap 97 or 79 and follow their digits. What changes when you reverse them?",
          nextLabel: "Unfold into a cube →"
        },
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(0.0);
          this.setTopologyUI(0);
        }
      },
      {
        es: {
          title: "Las cifras dibujan un cubo",
          text: "La recta se abre y los puntos toman sus coordenadas. En números de 4 a 6 cifras, las últimas tres marcan X y el bloque de miles marca Z. Girá el cubo y preguntá qué tienen en común los puntos más bajos.",
          nextLabel: "Ver las 9 hojas →"
        },
        en: {
          title: "Digits draw a cube",
          text: "The line unfolds and the dots find their coordinates. For 4–6 digit numbers, the last three digits give X and the thousands block gives Z. Rotate the cube and ask what the lowest dots have in common.",
          nextLabel: "See all 9 sheets →"
        },
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(0);
        }
      },
      {
        es: {
          title: "¿Por qué brillan seis hojas?",
          text: "Girá la vista y mirá cómo se abren las nueve hojas. Para seguir el rastro del 97, sumá sus cifras hasta que quede una sola. ¿En qué hoja cae? Buscá también las hojas con menos puntos.",
          nextLabel: "Explorar el cubo 7/8 →"
        },
        en: {
          title: "Why do six sheets light up?",
          text: "Rotate the view and watch the nine sheets open around you. To follow 97, add its digits until one digit remains. Which sheet does it land on? Look for the sheets with the fewest dots, too.",
          nextLabel: "Explore the 7/8 cube →"
        },
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(1);
        }
      },
      {
        es: {
          title: "El misterio de la esquina roja",
          text: "Tres pares de letras hebreas pueden intercambiarse, lo que da ocho esquinas. Siete son primas. Girá el cubo, tocá la esquina roja y preguntá qué la hace distinta.",
          nextLabel: "Explorar hasta 9 cifras →"
        },
        en: {
          title: "The mystery of the red corner",
          text: "Three pairs of Hebrew letters can trade places, giving eight corners. Seven are prime. Rotate the cube, tap the red corner and ask what makes it different.",
          nextLabel: "Explore up to 9 digits →"
        },
        enter: () => {
          this.setTopologyUI(0);
          const cubeFeat = this.discoveries.featured.find((f) => f.id === "broken_cube_47");
          if (cubeFeat) this.selectFeaturedConstellation(cubeFeat);
        }
      },
      {
        es: {
          title: "Un puente de letras entre doce primos",
          text: "Seguí el rastro del 347.969 al 547.769. Tocá los dos puntos y compará sus cifras y las letras hebreas que los forman. ¿Qué viajó de un bloque al otro?",
          nextLabel: "Ver cuatro cuartetos de primos →"
        },
        en: {
          title: "A bridge of letters between twelve primes",
          text: "Follow the trail from 347,969 to 547,769. Tap both points and compare their digits and Hebrew letters. What moved from one block to the other?",
          nextLabel: "See four prime quartets →"
        },
        has9DLoader: true,
        enter: () => {
          this.setTopologyUI(0);
          const bridgeFeat = this.discoveries.featured.find((f) => f.id === "t_bridge_12");
          if (bridgeFeat) this.selectFeaturedConstellation(bridgeFeat);
        }
      },
      {
        es: {
          title: "Cuatro filas, dieciséis primos",
          text: "Recorré la figura fila por fila. Tocá el primer punto de cada una y compará los saltos. ¿Dónde cambia el ritmo? Buscá después una terminación que aparezca en las cuatro.",
          nextLabel: "🎛 Abrir Modo Avanzado"
        },
        en: {
          title: "Four rows, sixteen primes",
          text: "Explore the figure one row at a time. Tap the first point in each and compare the gaps. Where does the rhythm change? Then find a final digit that appears in all four rows.",
          nextLabel: "🎛 Open advanced mode"
        },
        hasResearchShortcuts: true,
        enter: () => {
          this.setTopologyUI(0);
          const f16 = this.discoveries.featured.find((f) => f.id === "sixteen_primes_3letters");
          if (f16) this.selectFeaturedConstellation(f16);
        }
      }
    ];

    this.guidedSteps = steps;
    const hudGrid = document.getElementById("hudGrid");
    const card = document.getElementById("guidedCard");
    const btnToggle = document.getElementById("btnGuidedMode");
    const btnPrev = document.getElementById("btnGuidePrev");
    const btnNext = document.getElementById("btnGuideNext");
    const btnExit = document.getElementById("btnExitGuide");
    const btnSound = document.getElementById("btnGuideSound");
    const dotsBox = document.getElementById("guidedDots");
    const extra = document.getElementById("guidedExtra");
    const stepTitle = document.getElementById("guidedTitle");
    const stepText = document.getElementById("guidedText");
    const synth = window.speechSynthesis;
    const listen = document.createElement("button");
    listen.type = "button";
    listen.id = "btnGuideListen";
    listen.className = "btn-ghost";
    btnSound.before(listen);
    let reading;
    const language = () => /^en(?:-|$)/i.test(document.documentElement.lang) ? "en" : "es";
    const localVoice = () => typeof window.SpeechSynthesisUtterance === "function"
      && synth?.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(language()));
    const updateListen = () => {
      listen.hidden = !localVoice();
      listen.setAttribute("aria-pressed", String(!!reading));
      listen.textContent = language() === "en"
        ? (reading ? "Stop reading" : "Listen")
        : (reading ? "Detener lectura" : "Escuchar");
    };
    const stopReading = () => {
      if (!reading) return;
      reading = null;
      synth.cancel();
      updateListen();
    };
    listen.addEventListener("click", () => {
      if (reading) return stopReading();
      const voice = localVoice();
      if (!voice) return updateListen();
      const text = stepTitle.textContent + ". " + stepText.textContent;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.onend = utterance.onerror = () => {
        if (reading !== utterance) return;
        reading = null;
        updateListen();
      };
      synth.cancel();
      reading = utterance;
      updateListen();
      synth.speak(utterance);
    });
    synth?.addEventListener?.("voiceschanged", updateListen);
    window.addEventListener("whynot:assistant-open", stopReading);
    window.addEventListener("whynot:assistant-speak", stopReading);
    window.addEventListener("pagehide", stopReading);

    const updateSound = () => {
      const on = this.audio.enabled;
      btnSound.textContent = language() === "en"
        ? (on ? "🔊 Tones on" : "🔇 Turn on tones")
        : (on ? "🔊 Tonos activos" : "🔇 Activar tonos");
      btnSound.classList.toggle("is-on", on);
      btnSound.setAttribute("aria-pressed", String(on));
    };
    // Translate in place so a language change keeps the selected vertex, camera,
    // step and any unfinished search, without calling the step's enter() again.
    const translateStep = () => {
      const lang = language();
      const en = lang === "en";
      const st = steps[this.guidedIdx][lang];
      const prefix = en ? "Step" : "Paso";
      btnToggle.textContent = en
        ? (this.guidedActive ? "🧭 Tour on" : "🧭 Guided tour")
        : (this.guidedActive ? "🧭 Guía Activa" : "🧭 Guía Paso a Paso");
      btnToggle.title = en ? "Switch between the guided tour and all controls" : "Alternar entre el recorrido guiado y todos los controles";
      btnToggle.setAttribute("aria-pressed", String(this.guidedActive));
      btnExit.title = en ? "Open all panels, filters and the Hebrew keyboard" : "Abrir todos los paneles, filtros y el teclado hebreo";
      btnExit.textContent = en ? "🎛 Advanced mode" : "🎛 Modo Avanzado";
      btnPrev.textContent = en ? "← Previous" : "← Anterior";
      btnNext.textContent = st.nextLabel;
      card.querySelector(".guided-mouse-tip").textContent = this.guidedIdx===0
        ? (en ? "Tap a number, then ask a question. Try 97." : "Tocá un número y hacé tu pregunta. Probá con el 97.")
        : en
        ? "Drag to rotate · Pinch or scroll to zoom · Tap a dot to see its number"
        : "Arrastrá para girar · Usá dos dedos o la rueda para el zoom · Tocá un punto para ver su número";
      [...dotsBox.children].forEach((node, i) => {
        node.textContent = `${prefix} ${i + 1}`;
        node.setAttribute("aria-label", `${prefix} ${i + 1} · ${steps[i][lang].title}`);
      });
      stepTitle.textContent = `${prefix} ${this.guidedIdx + 1} ${en ? "of" : "de"} ${steps.length} · ${st.title}`;
      stepText.textContent = st.text;
      if (steps[this.guidedIdx].has9DLoader) {
        extra.querySelector("#btnLoad9DNow").textContent = en ? "📦 Load the 9-digit cube" : "📦 Cargar cubo de 9 cifras";
        const input = extra.querySelector("#guidedSearchInput");
        input.placeholder = en ? "Up to 9 digits, e.g. 101001001" : "Hasta 9 cifras, ej. 101001001";
        input.setAttribute("aria-label", en ? "Search by number or Hebrew letters" : "Buscar por número o letras hebreas");
        extra.querySelector("#guidedSearchBtn").textContent = en ? "Explore" : "Explorar";
      } else if (steps[this.guidedIdx].hasResearchShortcuts) {
        extra.querySelectorAll("[data-g-feat]").forEach(b => { b.textContent = b.dataset[lang]; });
        extra.querySelector("#btnGuidedOpenResearch").textContent = en ? "🔬 All discoveries" : "🔬 Ver todos los hallazgos";
      }
      updateSound();
      updateListen();
    };
    new MutationObserver(() => {
      stopReading();
      translateStep();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    const setGuidedMode = (on) => {
      this.guidedActive = on;
      hudGrid.classList.toggle("is-guided", on);
      if (on) card.removeAttribute("hidden");
      else card.setAttribute("hidden", "");
      btnToggle.classList.toggle("is-on", on);
      if (on) renderStep(this.guidedIdx);
      else {
        stopReading();
        translateStep();
      }
    };

    const renderStep = (idx) => {
      stopReading();
      this.guidedIdx = Math.max(0, Math.min(steps.length - 1, idx));
      const st = steps[this.guidedIdx];

      dotsBox.innerHTML = "";
      steps.forEach((_, i) => {
        const p = document.createElement("button");
        p.type = "button";
        p.className = `g-step-pill ${i === this.guidedIdx ? "is-current" : ""}`;
        if (i === this.guidedIdx) p.setAttribute("aria-current", "step");
        p.addEventListener("click", () => renderStep(i));
        dotsBox.appendChild(p);
      });

      btnPrev.disabled = this.guidedIdx === 0;

      extra.innerHTML = "";
      if (st.has9DLoader) {
        extra.innerHTML = `
          <button type="button" id="btnLoad9DNow" class="btn-go" style="padding:0.52rem 0.9rem"></button>
          <input type="text" id="guidedSearchInput">
          <button type="button" id="guidedSearchBtn" class="btn-ghost"></button>
        `;
        document.getElementById("btnLoad9DNow").addEventListener("click", () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(0);
          this.selectDigitScale(9);
        });
        const runGuidedSearch = () => {
          const val = document.getElementById("guidedSearchInput").value;
          const parsed = parseUserQuery(val);
          if (!parsed) return;
          document.getElementById("oracleInput").value = val;
          setGuidedMode(false);
          document.getElementById("oracleForm").requestSubmit();
        };
        document.getElementById("guidedSearchBtn").addEventListener("click", runGuidedSearch);
        document.getElementById("guidedSearchInput").addEventListener("keydown", (e) => {
          if (e.key === "Enter") runGuidedSearch();
        });
      } else if (st.hasResearchShortcuts) {
        extra.innerHTML = `
          <button type="button" class="btn-go" data-g-feat="penteract_5d_26_32" style="padding:0.46rem 0.72rem" data-es="Penteracto 5D (26/32)" data-en="5D penteract (26/32)"></button>
          <button type="button" class="btn-ghost" data-g-feat="hypercube_4d_uniform12_123831797179" data-es="Teseracto 4D de 12 cifras (16/16)" data-en="12-digit tesseract (16/16)"></button>
          <button type="button" class="btn-ghost" data-g-feat="tesseract_k1_pure_570" data-es="Teseracto puro k=1" data-en="Pure tesseract k=1"></button>
          <button type="button" class="btn-ghost" data-g-feat="sixteen_primes_3letters" data-es="16 primos (4 cuartetos)" data-en="16 primes (4 quartets)"></button>
          <button type="button" class="btn-accent-outline" id="btnGuidedOpenResearch"></button>
        `;
        extra.querySelectorAll("[data-g-feat]").forEach((b) => {
          b.addEventListener("click", () => {
            const feat = this.discoveries.featured.find((f) => f.id === b.dataset.gFeat);
            if (feat) this.selectFeaturedConstellation(feat);
          });
        });
        document.getElementById("btnGuidedOpenResearch").addEventListener("click", () => {
          document.getElementById("researchModal").showModal();
        });
      }

      translateStep();
      card.scrollTop = 0;
      st.enter();
      this.onSceneChange?.();
    };

    btnToggle.addEventListener("click", () => setGuidedMode(!this.guidedActive));
    btnExit.addEventListener("click", () => setGuidedMode(false));
    btnPrev.addEventListener("click", () => renderStep(this.guidedIdx - 1));
    btnNext.addEventListener("click", () => {
      if (this.guidedIdx < steps.length - 1) {
        renderStep(this.guidedIdx + 1);
      } else {
        setGuidedMode(false);
      }
    });

    const audioControl = document.getElementById("btnAudio");
    audioControl.addEventListener("click", updateSound);
    btnSound.addEventListener("click", () => audioControl.click());

    renderStep(0);
  }

  setUnflattenUI(val01) {
    this.planetarium.setUnflatten(val01);
    const pct = Math.round(val01 * 100);
    document.getElementById("sliderUnflatten").value = String(pct);
    document.getElementById("unflattenPct").textContent = `${pct}%`;
    this.renderUnflattenLabel();
    this.updateAxesFormulaText();
    this.onTimelineChange?.();
  }

  setTopologyUI(topo) {
    document.querySelectorAll("[data-topology]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.topology) === topo);
    });
    this.planetarium.setTopology(topo);
    this.updateAxesFormulaText();
    this.onTimelineChange?.();
  }
}

const app = new WhyNotApp();
export const ready = app.start().then(() => app).catch((err) => {
  console.error("Error iniciando whyNot:", err);
  document.getElementById("statusCounter").textContent = pick(`Error al cargar: ${err.message}`,`Could not load the observatory. ${err.message}`);
});
