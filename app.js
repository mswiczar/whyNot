// app.js — Coordinador del Observatorio 4D whyNot (Espacio + Tiempo + Guematría)

import { ALEFBET_KEYS, PrimeCosmosDB, misparKatan, parseUserQuery, terminalFamily, digitCount } from "./gematria.js";
import { HarmonicEngine } from "./audio.js";
import { Planetarium4D } from "./planetarium.js";

const DIGIT_CUMULATIVE = { 3: 168, 4: 1229, 5: 9592, 6: 78498 };

class WhyNotApp {
  constructor() {
    this.db = new PrimeCosmosDB();
    this.audio = new HarmonicEngine();
    this.audio.setEnabled(false); // Se activa con clic explícito para respetar autoplay del navegador
    this.discoveries = null;
    this.wordMap = new Map(); // palabra hebrea exacta -> significado

    this.planetarium = null;
    this.activeSequence = []; // Nodos de la rueda temporal actual
    this.activeTzerufim = [];
    this.seqCursor = 0;
    this.tzerufCursor = 0;
    this.stepAccumulator = 0;
    this.tempo = 4; // pasos por bloque de tiempo
    this.timePlaying = true;
    this.selectedFeaturedId = null;
    this.guidedActive = true;
    this.guidedIdx = 0;
  }

  async start() {
    const t0 = performance.now();
    this.db.init();
    const elapsed = (performance.now() - t0).toFixed(0);

    const resp = await fetch("./data/discoveries.json");
    this.discoveries = await resp.json();

    for (const entries of Object.values(this.discoveries.lexicon)) {
      for (const item of entries) {
        this.wordMap.set(item.word, item);
      }
    }

    const canvas = document.getElementById("cosmosCanvas");
    const labels = document.getElementById("holoLabels");
    this.planetarium = new Planetarium4D(canvas, labels, this.db, (pickedNumber) => {
      this.inspectValue(pickedNumber, null, null);
    });

    document.getElementById("statusCounter").textContent =
      `78.498 primos indexados en ${elapsed} ms · 4.515 familias · 1 a 6 cifras`;

    this.renderFeaturedList();
    this.renderAlefBetKeyboard();
    this.renderTowerTable();
    this.bindUI();
    this.initGuidedTour();

    // Mostrar inicialmente el hallazgo de bienvenida (97 = זמן Tiempo / Espejos 2 cifras) sin forzar aún el desaplanado
    this.inspectValue(97, "זמן", "Arrancas viendo la recta numérica 1D aplanada. Pulsa «✦ Desaplanar la Recta» arriba o elige cualquier constelación a la izquierda para desplegar el espacio-tiempo.");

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

  bindUI() {
    const sliderUnflatten = document.getElementById("sliderUnflatten");
    const unflattenPct = document.getElementById("unflattenPct");
    const btnToggleUnflatten = document.getElementById("btnToggleUnflatten");

    const applyUnflatten = (val01) => {
      this.planetarium.setUnflatten(val01);
      const pct = Math.round(val01 * 100);
      sliderUnflatten.value = String(pct);
      unflattenPct.textContent = `${pct}%`;
      btnToggleUnflatten.textContent = pct < 50 ? "✦ Desaplanar la Recta" : "― Aplanar a Recta 1D";
    };

    btnToggleUnflatten.addEventListener("click", () => {
      const target = this.planetarium.unflattenTarget < 0.5 ? 1.0 : 0.0;
      applyUnflatten(target);
    });

    sliderUnflatten.addEventListener("input", (e) => {
      const v = Number(e.target.value) / 100;
      applyUnflatten(v);
    });

    // Topología: Constelaciones vs Torre 9 Arquetipos
    document.querySelectorAll("[data-topology]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-topology]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const topo = Number(btn.dataset.topology);
        if (this.planetarium.unflattenTarget < 0.25) applyUnflatten(1.0);
        this.planetarium.setTopology(topo);
      });
    });

    // Tiempo Vivo Play/Pause
    const btnPlayTime = document.getElementById("btnPlayTime");
    btnPlayTime.addEventListener("click", () => {
      this.timePlaying = !this.timePlaying;
      this.planetarium.setTimePlaying(this.timePlaying);
      btnPlayTime.classList.toggle("is-on", this.timePlaying);
      btnPlayTime.setAttribute("aria-pressed", String(this.timePlaying));
      btnPlayTime.textContent = this.timePlaying ? "▶ Tiempo Vivo" : "⏸ Tiempo Pausado";
    });

    // Audio Armónico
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

    // Vista Global
    document.getElementById("btnResetView").addEventListener("click", () => {
      this.selectedFeaturedId = null;
      document.querySelectorAll(".feat-card").forEach((c) => c.classList.remove("is-active"));
      this.planetarium.resetCameraOverview();
    });

    // Escala de cifras (1-3, 1-4, 1-5, 1-6)
    const badge = document.getElementById("visibleCountBadge");
    document.querySelectorAll("#digitScaleRow .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#digitScaleRow .chip").forEach((c) => c.classList.remove("is-selected"));
        chip.classList.add("is-selected");
        const d = Number(chip.dataset.digits);
        this.planetarium.setMaxDigits(d);
        badge.textContent = `${DIGIT_CUMULATIVE[d].toLocaleString("es-ES")} primos`;
      });
    });

    // Filtros (Todos, Puentes ת, Solitarios)
    document.querySelectorAll("#filterModeRow .chip-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#filterModeRow .chip-filter").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        this.planetarium.setFilterMode(Number(btn.dataset.filter));
        if (this.planetarium.unflattenTarget < 0.25) applyUnflatten(1.0);
      });
    });

    // Oráculo
    const form = document.getElementById("oracleForm");
    const input = document.getElementById("oracleInput");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const parsed = parseUserQuery(input.value);
      if (!parsed) return;
      if (parsed.value >= 100000) this.ensureDigitLayer(6);
      else if (parsed.value >= 10000) this.ensureDigitLayer(5);
      applyUnflatten(1.0);
      this.inspectValue(parsed.value, parsed.hebrewInput, null, true);
    });

    // Botones semilla rápida
    document.querySelectorAll(".seed-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        input.value = pill.dataset.query;
        form.requestSubmit();
      });
    });

    // Teclado Alef-Bet
    const btnKb = document.getElementById("btnToggleKeyboard");
    const pad = document.getElementById("alefbetPad");
    btnKb.addEventListener("click", () => {
      const open = pad.hasAttribute("hidden");
      if (open) pad.removeAttribute("hidden");
      else pad.setAttribute("hidden", "");
      btnKb.setAttribute("aria-expanded", String(open));
    });

    // Controles manuales de paso temporal
    document.getElementById("btnPrevStep").addEventListener("click", () => this.stepPermutation(-1, true));
    document.getElementById("btnNextStep").addEventListener("click", () => this.stepPermutation(1, true));
    document.getElementById("sliderTempo").addEventListener("input", (e) => {
      this.tempo = Number(e.target.value);
    });

    // Modal Torre 1-6 cifras con fallback de light-dismiss (Modern Web Guidance)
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

  ensureDigitLayer(minDigits) {
    const currentBtn = document.querySelector("#digitScaleRow .chip.is-selected");
    const curD = currentBtn ? Number(currentBtn.dataset.digits) : 5;
    if (curD < minDigits) {
      const targetBtn = document.querySelector(`#digitScaleRow .chip[data-digits="${minDigits}"]`);
      if (targetBtn) targetBtn.click();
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
    if (maxP >= 100000) this.ensureDigitLayer(6);
    else if (maxP >= 10000) this.ensureDigitLayer(5);

    const sliderUnflatten = document.getElementById("sliderUnflatten");
    sliderUnflatten.value = "100";
    document.getElementById("unflattenPct").textContent = "100%";
    document.getElementById("btnToggleUnflatten").textContent = "― Aplanar a Recta 1D";
    this.planetarium.setUnflatten(1.0);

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
        // Si el input tenía dígitos, limpiarlo para escribir en hebreo
        if (/^\d+$/.test(input.value.trim())) input.value = "";
        input.value += k.char;
        input.focus();
      });
      pad.appendChild(btn);
    }

    const gereshBtn = document.createElement("button");
    gereshBtn.type = "button";
    gereshBtn.className = "heb-key";
    gereshBtn.title = "Gueresh de millares (×1000)";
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
      const ends = `${row.ends["1"]} / ${row.ends["3"]} / ${row.ends["7"]} / ${row.ends["9"]}`;
      tr.innerHTML = `
        <td><strong>${row.digits} ${row.digits === 1 ? "cifra" : "cifras"}</strong></td>
        <td><code>${row.pattern}</code></td>
        <td><strong>${row.count.toLocaleString("es-ES")}</strong></td>
        <td>${row.families.toLocaleString("es-ES")}</td>
        <td>${row.max_cluster}</td>
        <td>${row.solitaires}</td>
        <td><small>${ends}</small></td>
      `;
      tbody.appendChild(tr);
    }
  }

  inspectValue(n, hebrewTyped = null, customInsight = null, focus3D = false, explicitFeat = null) {
    const info = this.db.inspectNumber(n);
    const lexEntries = this.discoveries.lexicon[String(n)] || [];

    // Construir constelación 3D si fue buscado desde el Oráculo o clicado en el espacio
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

    // Sincronizar secuencia de la Rueda del Tiempo con los nodos del holograma activo (o permutaciones del número)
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

    // Renderizar panel del Inspector
    const container = document.getElementById("inspectorBody");
    const statusBadge = info.isPrime
      ? `<span class="status-pill prime">✦ PRIMO · Columna ${info.terminal}</span>`
      : `<span class="status-pill composite">◇ COMPUESTO · ${info.factors.join(" × ")}</span>`;

    const sofitNote = info.gematria !== info.gematriaSofit
      ? `Matriz 27 letras (Sofit): <strong dir="rtl">${info.gematriaSofit}</strong>`
      : `Letras base: <strong dir="rtl">${info.hebrewLetters}</strong>`;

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
          <span>Arquetipo (1..9)</span>
          <strong>Columna ${info.misparKatan}</strong>
        </div>
        <div class="meta-box">
          <span>Hermanos Primos</span>
          <strong>${info.digitSiblings.length} ${info.digitSiblings.length === 1 && info.isPrime ? "(Solitario)" : "en familia"}</strong>
        </div>
        <div class="meta-box">
          <span>Puentes ת</span>
          <strong>${info.hiddenBridges.length} ocultos</strong>
        </div>
      </div>
    `;

    if (customInsight) {
      const safeInsight = customInsight.replace(/([\u0590-\u05FF׳״]+)/g, '<bdi dir="rtl">$1</bdi>');
      html += `<div class="insight-banner">${safeInsight}</div>`;
    } else if (!info.isPrime) {
      const factorChips = Array.from(new Set(info.factors))
        .map((f) => `<button type="button" class="sib-chip" data-jump="${f}"><span>${f}</span><span class="h" dir="rtl">${this.db.inspectNumber(f).gematria}</span></button>`)
        .join("");
      html += `
        <div class="sub-block">
          <h3>Raíces Primas que componen a ${n.toLocaleString("es-ES")}</h3>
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

    // Rueda de Tzerufim (permutaciones temporales de las letras del propio número)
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
          <h3>Tzerufim · Giros internos en el Tiempo (mismo valor ${n})</h3>
          <div class="tzeruf-wheel" id="tzerufWheelBox">${tzHtml}</div>
        </div>
      `;
    }

    // Hermanos de permutación entre escalas
    if (info.digitSiblings.length > 0) {
      const shown = info.digitSiblings.slice(0, 32);
      const chips = shown.map((p) => {
        const g = this.db.gematriaCache[this.db.primeToIdx.get(p)];
        return `<button type="button" class="sib-chip ${p === n ? "is-current" : ""}" data-jump="${p}"><span>${p.toLocaleString("es-ES")}</span><span class="h" dir="rtl">${g}</span></button>`;
      }).join("");
      const more = info.digitSiblings.length > 32 ? `<small style="color:var(--text-muted)">+${info.digitSiblings.length - 32} primos más en esta constelación</small>` : "";
      html += `
        <div class="sub-block">
          <h3>Constelación de Permutación (raíz ${info.digitKey})</h3>
          <div class="sibling-grid">${chips}</div>
          ${more}
        </div>
      `;
    }

    // Puentes ocultos de la ת (mismas letras hebreas, distintas cifras decimales!)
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

    // Huecos compuestos (como la 8ª esquina rota del cubo 7/8)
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
          <h3>Vértices Rotos / Silencios Compuestos</h3>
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

    // Actualizar resaltado en rueda de Tzerufim si está visible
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
        title: "Paso 1 de 5 · Así vemos los números hoy: aplastados en una línea",
        text: "Esa línea horizontal que cruza la pantalla es la recta numérica tradicional con los primeros 9.592 números primos puestos en fila india. Arrastra con el mouse para moverla o usa la rueda para acercarte. Pulsa «Siguiente paso» para soltarlos al espacio.",
        nextLabel: "Desaplanar la recta →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(0.0);
          this.setTopologyUI(0);
        }
      },
      {
        title: "Paso 2 de 5 · Los números se agrupan por Permutaciones",
        text: "¡La línea se abrió en 3D! Aquí ya no se agrupan por tamaño ni por multiplicación: se juntaron en constelaciones los primos que se escriben permutando las mismas cifras/letras. Los puntos rojizos del borde son los «solitarios» (ninguna permutación suya da otro primo).",
        nextLabel: "Ver los 3 cañones vacíos →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(0);
        }
      },
      {
        title: "Paso 3 de 5 · La Torre del Alef-Bet y el vacío en 3, 6 y 9",
        text: "Si los enrollamos en las 9 columnas de la guematría reducida (del 1 al 9), gira la cámara con el mouse y mira esos 3 pasillos oscuros totalmente vacíos: ningún primo (salvo el 3) cae jamás en las columnas 3, 6 ni 9. Todos suben por 6 pilares luminosos.",
        nextLabel: "Meter el Tiempo en un Cubo →",
        enter: () => {
          this.planetarium.resetCameraOverview();
          this.setUnflattenUI(1.0);
          this.setTopologyUI(1);
        }
      },
      {
        title: "Paso 4 de 5 · El Tiempo = cambiar el orden de las letras",
        text: "Aquí vemos de cerca 8 números hechos con las mismas letras hebreas (ק, ן, י, ל, א, ג) formando un cubo. La esfera blanca es el Tiempo: salta de esquina en esquina permutando las letras. 7 esquinas son primos, pero 1 está rota (cajita roja 713.131): la rompe el primo 47 (אולי = «tal vez»). ¡Activa el sonido abajo para escucharlo!",
        nextLabel: "Ver el Puente Invisible en Guematría →",
        enter: () => {
          this.setTopologyUI(0);
          const cubeFeat = this.discoveries.featured.find((f) => f.id === "broken_cube_47");
          if (cubeFeat) this.selectFeaturedConstellation(cubeFeat);
        }
      },
      {
        title: "Paso 5 de 5 · Lo que es invisible en decimal pero real en Guematría",
        text: "Mira 347.969 (שמז׳תתקסט) y 547.769 (תקמז׳תשסט): en nuestros números normales tienen cifras distintas, pero en guematría tienen exactamente las mismas 8 letras hebreas (solo saltó una ת = 400 de lado), uniendo estos 12 primos. Prueba buscar cualquier número o palabra abajo, o pasa al Modo Avanzado.",
        nextLabel: "🎛 Pasar a Modo Avanzado",
        hasSearch: true,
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
      if (st.hasSearch) {
        extra.innerHTML = `
          <input type="text" id="guidedSearchInput" placeholder="Prueba un número o palabra hebrea (ej: 97, 281, 137, זמן, רפא)">
          <button type="button" id="guidedSearchBtn" class="btn-go" style="padding:0.5rem 0.9rem">Ver en 3D</button>
        `;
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
  }

  setTopologyUI(topo) {
    document.querySelectorAll("[data-topology]").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.topology) === topo);
    });
    this.planetarium.setTopology(topo);
  }
}

const app = new WhyNotApp();
app.start().catch((err) => {
  console.error("Error iniciando whyNot:", err);
  document.getElementById("statusCounter").textContent = `Error al cargar: ${err.message}`;
});
