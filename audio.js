// audio.js — Sintetizador Armónico Pitagórico para Permutaciones y Guematría

// Ratios armónicos justos (inspirados en la serie armónica y las 4 columnas finales א, ג, ז, ט)
const TERMINAL_RATIOS = {
  "א": 1.0,       // Fundamental (1/1)
  "ב": 9 / 8,     // Segunda mayor (chispa 2)
  "ג": 5 / 4,     // Tercera mayor luminosa (3)
  "ה": 4 / 3,     // Cuarta justa (chispa 5)
  "ז": 3 / 2,     // Quinta justa (7)
  "ט": 15 / 8     // Séptima mayor etérea (9)
};

// Micro-coloración según el arquetipo Mispar Katán (1..9)
const ARCHETYPE_RATIOS = [1, 1, 9/8, 6/5, 5/4, 4/3, 45/32, 3/2, 8/5, 5/3];

export class HarmonicEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.master = null;
    this.delay = null;
  }

  ensureContext() {
    if (!this.enabled) return false;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.24;

      // Eco espacial suave para sensación de planetario cósmico
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.32;
      const damp = this.ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 1800;

      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);

      this.master.connect(this.ctx.destination);
      this.master.connect(delay);
      delay.connect(this.ctx.destination);
      this.delay = delay;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return true;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (flag) this.ensureContext();
  }

  playPrime(prime, termChar, digits, misparKatanVal, isBridge = false) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Octava base según cantidad de cifras (1..6), centrada en un registro cálido (144 Hz - 576 Hz)
    const baseHz = 144 * Math.pow(2, Math.max(0, Math.min(3, (6 - digits) * 0.45)));
    const termRatio = TERMINAL_RATIOS[termChar] || 1.0;
    const archRatio = ARCHETYPE_RATIOS[misparKatanVal] || 1.0;
    const freq = Math.min(1320, Math.max(110, baseHz * termRatio * (0.75 + 0.25 * archRatio)));

    const voiceGain = this.ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.exponentialRampToValueAtTime(isBridge ? 0.34 : 0.25, now + 0.025);
    voiceGain.gain.exponentialRampToValueAtTime(0.0008, now + (isBridge ? 1.35 : 0.95));

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.9);

    const osc1 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = isBridge ? "triangle" : "sine";
    osc2.frequency.setValueAtTime(freq * (isBridge ? 1.5 : 2.0), now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = isBridge ? 0.28 : 0.14;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(this.master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  playBrokenGap() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Pulso hueco y grave para las esquinas compuestas ("silencio roto" del cubo 7/8)
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.26);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}
