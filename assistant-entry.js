// Las rutas son relativas a la raíz del proyecto, incluso en los artículos /en/.
const base = new URL("./", import.meta.url);
const topic = document.body.dataset.article || "home";
const overview = document.querySelector("[data-overview]");
const readButton = document.querySelector("[data-read-paper]");
if (overview && readButton) {
  const en = document.documentElement.lang === "en";
  const original = readButton.textContent;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  readButton.parentElement.after(status);
  let speaking;
  const stop = () => {
    if (!speaking) return;
    speaking = null;
    window.speechSynthesis.cancel();
    readButton.textContent = original;
  };
  const unavailable = () => {
    stop();
    status.textContent = en ? "This device has no English voice available." : "No hay una voz en español disponible en este dispositivo.";
  };
  window.addEventListener("whynot:assistant-open", stop);
  window.addEventListener("pagehide", stop);
  readButton.addEventListener("click", () => {
    if (speaking) return stop();
    const synth = window.speechSynthesis;
    const voice = synth?.getVoices().find(v => v.localService && v.lang.startsWith(en ? "en" : "es"));
    if (!voice) return unavailable();
    status.textContent = "";
    speaking = new SpeechSynthesisUtterance(overview.textContent.trim());
    speaking.voice = voice;
    speaking.lang = voice.lang;
    const utterance = speaking;
    speaking.onend = () => { if (utterance === speaking) stop(); };
    speaking.onerror = () => { if (utterance === speaking) unavailable(); };
    readButton.textContent = en ? "Stop" : "Detener";
    synth.speak(speaking);
  });
}
for (const name of ["assistant-ui.css", "assistant-games.css"]) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL(name, base);
  document.head.append(link);
}

try {
  const { installAssistant } = await import("./assistant-ui.js");
  if (topic === "hypercube") {
    const { describeAxes } = await import("./assistant-games.js");
    describeAxes();
    new MutationObserver(describeAxes).observe(document.getElementById("readoutNumber"),
      { childList: true, subtree: true, characterData: true });
  }
  const scene = topic === 'observatory' ? (await import('./observatory.js')).scene : null;
  installAssistant({ topic, base, scene });
} catch (error) {
  // La presentación y los enlaces a los estudios siguen funcionando.
  console.error("whyNot assistant", error);
  document.querySelectorAll("[data-assistant]").forEach(button => { button.hidden = true; });
}
