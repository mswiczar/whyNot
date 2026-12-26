// app.js — Coordinador del Observatorio whyNot (1 a 9 Cifras · 50.847.534 primos · Cero Mentiras)

import { ALEFBET_KEYS, PrimeCosmosDB, misparKatan, parseUserQuery, terminalFamily, digitCount } from "./gematria.js?v=2.0.1";
import { HarmonicEngine } from "./audio.js?v=2.0.1";
import { Planetarium4D } from "./planetarium.js?v=2.0.1";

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
    this.guidedActive = true;
    this.guidedIdx = 0;
  }

  async start() {
    const t0 = performance.now();
    this.db.init();
    const elapsed = (performance.now() - t0).toFixed(0);

    const resp = await fetch("./data/discoveries.json?v=2.0.1");
    this.discoveries = await resp.json();

    for (const entries of Object.values(this.discoveries.lexicon)) {
      for (const item of entries) {
        this.wordMap.set(item.word, item);
      }
    }

    const canvas = document.getElementById("cosmosCanvas");
    const labels = document.getElementById("holoLabels");
    this.planetarium = new Planetarium4D(canvas, labels, this.db, (pickedNumber) => {
      this.inspectValue(pickedNumber, null, null, true);
    });

    document.getElementById("statusCounter").textContent =
      `Base rápida lista en ${elapsed} ms (78.498 primos) · Archivo de 9 cifras (50.847.534 primos) listo en disco`;

    this.renderFeaturedList();
    this.renderAlefBetKeyboard();
    this.renderTowerTable();
    this.bindUI();
    this.initGuidedTour();
    this.updateAxesFormulaText();

    this.inspectValue(
      97,
      "זמן",
      "Cero posiciones inventadas: cada coordenada (X, Y, Z) sale de una fórmula exacta del propio número primo."
    );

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

  ensureWorker() {
    if (this.worker9d) return this.worker9d;
    this.worker9d = new Worker("./primes9dWorker.js?v=2.0.1", { type: "module" });
    this.worker9d.onmessage = (ev) => {
      const msg = ev.data;
      const status = document.getElementById("statusCounter");
      const badge = document.getElementById("visibleCountBadge");
      if (msg.type === "progress") {
        status.textContent = msg.text;
      } else if (msg.type === "ready") {
        this.planetarium.uploadWorkerBuffers(msg);
        this.updateAxesFormulaText();
        if (msg.stride === 1) {
          status.textContent = `${msg.totalVerified.toLocaleString("es-ES")} primos exactos leídos de disco (100% dibujados en GPU)`;
          badge.textContent = `${msg.renderedCount.toLocaleString("es-ES")} en GPU`;
        } else {
          status.textContent = `${msg.totalVerified.toLocaleString("es-ES")} primos leídos de disco · dibujando 1 de cada ${msg.stride} exacto (${msg.renderedCount.toLocaleString("es-ES")} en GPU, cero azar)`;
          badge.textContent = `${msg.totalVerified.toLocaleString("es-ES")} (1/${msg.stride} GPU)`;
        }
      } else if (msg.type === "error") {
        status.textContent = `Error leyendo disco 9 cifras: ${msg.message}`;
      }
    };
    return this.worker9d;
  }

  selectDigitScale(digits) {
    this.activeDigits = digits;
    document.querySelectorAll("#digitScaleRow .chip").forEach((c) => {
      c.classList.toggle("is-selected", Number(c.dataset.digits) === digits);
    });

    const badge = document.getElementById("visibleCountBadge");
    const status = document.getElementById("statusCounter");

    if (digits <= 6) {
      const count = this.planetarium.rebuildLocalScale(digits, this.activeFilter);
      badge.textContent = `${count.toLocaleString("es-ES")} primos`;
      status.textContent = `Mostrando el 100% de los ${count.toLocaleString("es-ES")} primos reales hasta ${digits} cifras (cero azar)`;
      this.updateAxesFormulaText();
    } else {
      // Filtros locales (Puentes ת / Solitarios preindexados) se resetean a Todos al leer stream de 7..9 cifras
      if (this.activeFilter !== 0) {
        this.activeFilter = 0;
        document.querySelectorAll("#filterModeRow .chip-filter").forEach((b) => {
          b.classList.toggle("is-selected", Number(b.dataset.filter) === 0);
        });
      }
      badge.textContent = `Cargando ${DIGIT_CUMULATIVE[digits].toLocaleString("es-ES")}…`;
      const w = this.ensureWorker();
      w.postMessage({ digits });
    }
  }

  updateAxesFormulaText() {
    const box = document.getElementById("axesFormulaBox");
    if (!box) return;
    if (this.planetarium.unflattenTarget < 0.25) {
      box.textContent = "Recta 1D Real: X = valor exacto proporcional del número (sin escala logarítmica oculta), Y = 0, Z = 0.";
      return;
    }
    if (this.planetarium.topologyTarget > 0.5) {
      box.textContent = "9 Hojas Reales: Ángulo = columna exacta 1..9 (cero ancho artificial; 3, 6 y 9 vacíos) · Radio = ∛valor · Altura = hermandad/magnitud real.";
      return;
    }
    if (this.activeDigits <= 3) {
      box.textContent = "Cubo Real 10×10×10: X = Unidades (0..9, solo se encienden 1,3,7,9) · Y = Decenas (0..9) · Z = Centenas (0..9).";
    } else if (this.activeDigits <= 6) {
      box.textContent = "Espacio Real 4–6 cifras: X = Unidades (0..999) · Z = Miles ׳ (0..999) · Y = Cantidad exacta de primos hermanos por permutación.";
    } else {
      box.textContent = "Cubo Real de las 3 Vueltas (7–9 cifras): X = Unidades (0..999) · Z = Miles ׳ (0..999) · Y = Millones ״ (0..999).";
    }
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
      btnPlayTime.textContent = this.timePlaying ? "▶ Tiempo Vivo" : "⏸ Tiempo Pausado";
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
      document.querySelectorAll(".feat-card").forEach((c) => c.classList.remove("is-active"));
      this.planetarium.resetCameraOverview();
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

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isDialogContent) dialog.close();
      });
    }
  }

  renderFeaturedList() {
    const list = document.getElementById("featuredList");
    list.innerHTML = "";
    const wrapHeb = (txt) => txt.replace(/([\u0590-\u05FF׳״]+)/g, '<bdi dir="rtl">$1</bdi>');
    for (const feat of this.discoveries.featured) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "feat-card";
      btn.dataset.id = feat.id;
      btn.innerHTML = `
        <span class="feat-cat">${wrapHeb(feat.category)}</span>
        <span class="feat-title">${wrapHeb(feat.title)}</span>
        <span class="feat-sub">${wrapHeb(feat.subtitle)}</span>
      `;
      btn.addEventListener("click", () => this.selectFeaturedConstellation(feat));
      list.appendChild(btn);
    }
  }

  selectFeaturedConstellation(feat) {
    this.selectedFeaturedId = feat.id;
    document.querySelectorAll(".feat-card").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.id === feat.id);
    });

    const maxP = Math.max(...feat.primes);
    const d = digitCount(maxP);
    if (d === 6 && this.activeDigits < 6) {
      this.selectDigitScale(6);
    }

    this.setUnflattenUI(1.0);
    this.planetarium.focusConstellation(feat);
    this.inspectValue(feat.primes[0], null, feat.insight, false, feat);
  }

  renderAlefBetKeyboard() {
    const pad = document.getElementById("alefbetPad");
    const input = document.getElementById("oracleInput");
    pad.innerHTML = "";

    for (const k of ALEFBET_KEYS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "heb-key";
      btn.title = `${k.name} = ${k.val}`;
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
    gershayimBtn.title = "Guershayim de millones (×1.000.000)";
    gershayimBtn.innerHTML = `<strong>״</strong><small>×1M</small>`;
    gershayimBtn.addEventListener("click", () => {
      input.value += "״";
      input.focus();
    });
    pad.appendChild(gershayimBtn);

    const gereshBtn = document.createElement("button");
    gereshBtn.type = "button";
    gereshBtn.className = "heb-key";
    gereshBtn.title = "Gueresh de miles (×1.000)";
    gereshBtn.innerHTML = `<strong>׳</strong><small>×1000</small>`;
    gereshBtn.addEventListener("click", () => {
      input.value += "׳";
      input.focus();
    });
    pad.appendChild(gereshBtn);

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "heb-key";
    clearBtn.title = "Borrar";
    clearBtn.innerHTML = `<strong>⌫</strong><small>borrar</small>`;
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

  inspectValue(n, hebrewTyped = null, customInsight = null, focus3D = false, explicitFeat = null) {
    const info = this.db.inspectNumber(n);
    const lexEntries = this.discoveries.lexicon[String(n)] || [];

    if (focus3D) {
      const combinedPrimes = Array.from(new Set([
        ...(info.isPrime ? [n] : []),
        ...info.digitSiblings,
        ...info.hiddenBridges
      ]));
      this.planetarium.focusConstellation({
        primes: combinedPrimes,
        missing: info.isPrime ? info.compositeGaps.slice(0, 2) : [{
          number: n,
          gematria: info.gematria,
          gematriaSofit: info.gematriaSofit,
          factors: info.factors.join(" × ")
        }],
        anchorNumber: n
      });
    }

    if (this.planetarium.rigNodes.length > 0) {
      this.activeSequence = this.planetarium.rigNodes.map((rn) => rn.data);
    } else {
      this.activeSequence = [{
        number: n,
        isPrime: info.isPrime,
        isBridge: false,
        gematria: info.gematria
      }];
    }
    this.activeTzerufim = hebrewTyped ? [hebrewTyped, ...info.tzerufim.filter((x) => x !== hebrewTyped)] : info.tzerufim;
    this.seqCursor = Math.max(0, this.activeSequence.findIndex((x) => x.number === n));
    this.tzerufCursor = 0;

    const container = document.getElementById("inspectorBody");
    const statusBadge = info.isPrime
      ? `<span class="status-pill prime">✦ PRIMO · Columna ${info.terminal}</span>`
      : `<span class="status-pill composite">◇ COMPUESTO · ${info.factors.join(" × ")}</span>`;

    const sofitNote = info.gematria !== info.gematriaSofit
      ? `Matriz 27 letras (Sofit): <strong dir="rtl">${info.gematriaSofit}</strong>`
      : `Letras base: <strong dir="rtl">${info.hebrewLetters}</strong>`;

    const sibCountLabel = info.siblingsTruncated
      ? `${info.digitSiblings.length}+ hallados`
      : `${info.digitSiblings.length} ${info.digitSiblings.length === 1 && info.isPrime ? "(Solitario)" : "en familia"}`;

    let html = `
      <div class="insp-hero">
        <div>
          <div class="insp-heb-big" dir="rtl">${hebrewTyped ? `${hebrewTyped} · ${info.gematria}` : info.gematria}</div>
          <div class="insp-sofit-sub">${sofitNote}</div>
        </div>
        <div class="insp-num-col">
          <div class="insp-num-big">${n.toLocaleString("es-ES")}</div>
          ${statusBadge}
        </div>
      </div>

      <div class="insp-meta-row">
        <div class="meta-box">
          <span>Columna (1..9)</span>
          <strong>Casillero ${info.misparKatan}</strong>
        </div>
        <div class="meta-box">
          <span>Hermanos Primos</span>
          <strong>${sibCountLabel}</strong>
        </div>
        <div class="meta-box">
          <span>Bloques (״ · ׳ · U)</span>
          <strong>${Math.floor(n / 1000000)} · ${Math.floor(n / 1000) % 1000} · ${n % 1000}</strong>
        </div>
      </div>
    `;

    if (customInsight) {
      const safeInsight = customInsight.replace(/([\u0590-\u05FF׳״]+)/g, '<bdi dir="rtl">$1</bdi>');
      html += `<div class="insight-banner">${safeInsight}</div>`;
    } else if (!info.isPrime) {
      const factorChips = Array.from(new Set(info.factors))
        .map((f) => `<button type="button" class="sib-chip" data-jump="${f}"><span>${f.toLocaleString("es-ES")}</span><span class="h" dir="rtl">${this.db.inspectNumber(f).gematria}</span></button>`)
        .join("");
      html += `
        <div class="sub-block">
          <h3>Factores Primos Exactos de ${n.toLocaleString("es-ES")}</h3>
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
          <h3>Resonancia en Guematría (valor ${n})</h3>
          ${lexHtml}
        </div>
      `;
    }

    if (this.activeTzerufim.length > 1) {
      const tzHtml = this.activeTzerufim
        .map((tz, idx) => {
          const hit = this.wordMap.get(tz);
          const cls = `tz-pill ${hit ? "has-meaning" : ""} ${idx === 0 ? "is-now" : ""}`;
          const title = hit ? `${tz}: ${hit.meaning}` : `Permutación temporal #${idx + 1}`;
          return `<span class="${cls}" data-tz-idx="${idx}" title="${title}">${tz}</span>`;
        })
        .join("");
      html += `
        <div class="sub-block">
          <h3>Tzerufim · Giros internos en el Tiempo (mismo valor ${n.toLocaleString("es-ES")})</h3>
          <div class="tzeruf-wheel" id="tzerufWheelBox">${tzHtml}</div>
        </div>
      `;
    }

    if (info.digitSiblings.length > 0) {
      const shown = info.digitSiblings.slice(0, 32);
      const chips = shown.map((p) => {
        const g = this.db.primeToIdx.has(p)
          ? this.db.gematriaCache[this.db.primeToIdx.get(p)]
          : this.db.inspectNumber(p).gematria;
        return `<button type="button" class="sib-chip ${p === n ? "is-current" : ""}" data-jump="${p}"><span>${p.toLocaleString("es-ES")}</span><span class="h" dir="rtl">${g}</span></button>`;
      }).join("");
      const more = info.siblingsTruncated
        ? `<small style="color:var(--text-muted)">Mostrando las primeras ${shown.length} permutaciones primas reales ordenadas</small>`
        : (info.digitSiblings.length > 32 ? `<small style="color:var(--text-muted)">+${info.digitSiblings.length - 32} primos más en esta familia</small>` : "");
      html += `
        <div class="sub-block">
          <h3>Hermanos Reales por Permutación (raíz ${info.digitKey})</h3>
          <div class="sibling-grid">${chips}</div>
          ${more}
        </div>
      `;
    }

    if (info.hiddenBridges.length > 0) {
      const bChips = info.hiddenBridges.slice(0, 20).map((p) => {
        const g = this.db.gematriaCache[this.db.primeToIdx.get(p)];
        return `<button type="button" class="sib-chip is-bridge" data-jump="${p}" title="Mismas letras hebreas exactas, cifras decimales distintas"><span>${p.toLocaleString("es-ES")}</span><span class="h" dir="rtl">${g}</span></button>`;
      }).join("");
      html += `
        <div class="sub-block">
          <h3>⚡ Puentes Ocultos de Guematría (mismas letras ${info.hebrewLetters})</h3>
          <div class="sibling-grid">${bChips}</div>
        </div>
      `;
    }

    const missingList = explicitFeat?.missing?.length ? explicitFeat.missing : info.compositeGaps.slice(0, 3);
    if (missingList.length > 0) {
      const gChips = missingList.map((m) => `
        <button type="button" class="sib-chip is-gap" data-jump="${m.number}" title="Compuesto: ${m.factors}">
          <span>◇ ${m.number.toLocaleString("es-ES")}</span>
          <small>(${m.factors})</small>
        </button>
      `).join("");
      html += `
        <div class="sub-block">
          <h3>Vértices Rotos / Permutaciones Compuestas</h3>
          <div class="sibling-grid">${gChips}</div>
        </div>
      `;
    }

    container.innerHTML = html;

    container.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetN = Number(btn.dataset.jump);
        this.inspectValue(targetN, null, null, true);
      });
    });

    document.getElementById("tlTitle").textContent = explicitFeat
      ? explicitFeat.title
      : `Constelación ${info.gematria} (${n.toLocaleString("es-ES")}) · ${this.activeSequence.length} estados`;

    this.updateTimelineReadout(false);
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
      const tag = curNode.isPrime ? (curNode.isBridge ? "⚡ Puente ת" : "✦ Primo") : "◇ Hueco";
      readout.innerHTML = `<bdi dir="rtl">${tzText}</bdi> · <span>${curNode.number.toLocaleString("es-ES")}</span> <small>(${tag})</small>`;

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

  initGuidedTour() {
    const steps = [
      {
        title: "Paso 1 de 5 · La Recta Numérica Real (sin comprimir ni trucar)",
        text: "Aquí están los primos sobre la recta 1D con escala lineal 100% real (la distancia entre 0 y 50.000 mide exactamente lo mismo que entre 50.000 y 100.000; cero logaritmo oculto). Pulsa «Desaplanar al Cubo Real» para abrir sus coordenadas verdaderas.",
        nextLabel: "Desaplanar al Cubo Real →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(0.0);
          this.setTopologyUI(0);
        }
      },
      {
        title: "Paso 2 de 5 · El Espacio Real del Número (cero esfera inventada)",
        text: "Eliminamos la esfera artificial. Ahora cada punto está clavado en su coordenada exacta: Eje X = bloque Unidades (0..999), Eje Z = bloque Miles ׳ (0..999), y Eje Y (altura) = cuántos primos hermanos reales tiene al permutarse (los solitarios rojos quedan todos abajo en el piso). Y si activas 7, 8 o 9 cifras, el Eje Y pasa a ser el bloque Millones ״ (0..999), armando el cubo real de las 3 vueltas de Guematría.",
        nextLabel: "Ver las 9 Hojas sin cuadrados falsos →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(0);
        }
      },
      {
        title: "Paso 3 de 5 · Las 9 Hojas Finas del Alef-Bet (cero cuadrados falsos)",
        text: "Sacamos todo el desparramo artificial: ahora cada primo cae clavado exactamente en el ángulo de su casillero del 1 al 9. Por eso ves 6 hojas finas como cuchillas de luz (1, 2, 4, 5, 7 y 8) y 3 vacíos totales en 3, 6 y 9. La distancia al centro es la raíz cúbica del número y la altura mide cuántos primos hermanos tiene.",
        nextLabel: "Ver el Cubo 2×2×2 y el Tiempo →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(1);
        }
      },
      {
        title: "Paso 4 de 5 · El Cubo Real 7/8 y el Tiempo permutando",
        text: "3 parejas de letras hebreas ({ק,ן}, {י,ל}, {א,ג}) intercambiándose de lado forman de verdad las 8 esquinas de un cubo 2×2×2. 7 esquinas son primos y 1 sola falla (cajita roja 713.131 = 47 × 15.173, donde 47 = אולי, «tal vez»). Activa el sonido abajo para oír cómo salta el Tiempo.",
        nextLabel: "Subir hasta las 9 Cifras (50,8M) →",
        enter: () => {
          this.setTopologyUI(0);
          const cubeFeat = this.discoveries.featured.find((f) => f.id === "broken_cube_47");
          if (cubeFeat) this.selectFeaturedConstellation(cubeFeat);
        }
      },
      {
        title: "Paso 5 de 5 · Las 9 Cifras en Disco (50.847.534 primos) y Puentes de Guematría",
        text: "Ya están guardados en disco los 50.847.534 primos hasta 999.999.999 (3 vueltas enteras CDU״CDU׳CDU). Puedes cargar el cubo completo de 9 cifras con el botón de abajo, o abrir el Modo Avanzado para explorar cualquier número de 1 a 9 cifras.",
        nextLabel: "🎛 Abrir Modo Avanzado",
        has9DLoader: true,
        enter: () => {
          this.setTopologyUI(0);
          const bridgeFeat = this.discoveries.featured.find((f) => f.id === "t_bridge_12");
          if (bridgeFeat) this.selectFeaturedConstellation(bridgeFeat);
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

    const setGuidedMode = (on) => {
      this.guidedActive = on;
      hudGrid.classList.toggle("is-guided", on);
      if (on) card.removeAttribute("hidden");
      else card.setAttribute("hidden", "");
      btnToggle.classList.toggle("is-on", on);
      btnToggle.textContent = on ? "🧭 Guía Activa" : "🧭 Guía Paso a Paso";
      if (on) renderStep(this.guidedIdx);
    };

    const renderStep = (idx) => {
      this.guidedIdx = Math.max(0, Math.min(steps.length - 1, idx));
      const st = steps[this.guidedIdx];

      dotsBox.innerHTML = "";
      steps.forEach((_, i) => {
        const p = document.createElement("button");
        p.type = "button";
        p.className = `g-step-pill ${i === this.guidedIdx ? "is-current" : ""}`;
        p.textContent = `Paso ${i + 1}`;
        p.addEventListener("click", () => renderStep(i));
        dotsBox.appendChild(p);
      });

      document.getElementById("guidedTitle").textContent = st.title;
      document.getElementById("guidedText").textContent = st.text;
      btnPrev.disabled = this.guidedIdx === 0;
      btnNext.textContent = st.nextLabel;

      const extra = document.getElementById("guidedExtra");
      extra.innerHTML = "";
      if (st.has9DLoader) {
        extra.innerHTML = `
          <button type="button" id="btnLoad9DNow" class="btn-go" style="padding:0.52rem 0.9rem">📦 Cargar Cubo Real de 9 Cifras (50.847.534 primos)</button>
          <input type="text" id="guidedSearchInput" placeholder="O busca hasta 9 cifras (ej: 101001001, קא״א׳א)">
          <button type="button" id="guidedSearchBtn" class="btn-ghost">Explorar</button>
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
      }

      st.enter();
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

    btnSound.addEventListener("click", () => {
      document.getElementById("btnAudio").click();
      btnSound.textContent = this.audio.enabled ? "🔊 Sonido Activado" : "🔇 Activar Sonido";
      btnSound.classList.toggle("is-on", this.audio.enabled);
    });

    renderStep(0);
  }

  setUnflattenUI(val01) {
    this.planetarium.setUnflatten(val01);
    const pct = Math.round(val01 * 100);
    document.getElementById("sliderUnflatten").value = String(pct);
    document.getElementById("unflattenPct").textContent = `${pct}%`;
    document.getElementById("btnToggleUnflatten").textContent =
      pct < 50 ? "✦ Desaplanar la Recta" : "― Aplanar a Recta 1D";
    this.updateAxesFormulaText();
  }

  setTopologyUI(topo) {
    document.querySelectorAll("[data-topology]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.topology) === topo);
    });
    this.planetarium.setTopology(topo);
    this.updateAxesFormulaText();
  }
}

const app = new WhyNotApp();
app.start().catch((err) => {
  console.error("Error iniciando whyNot:", err);
  document.getElementById("statusCounter").textContent = `Error al cargar: ${err.message}`;
});
