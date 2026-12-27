// Mantener los enlaces publicados y el observatorio separados de la portada.
const query = new URLSearchParams(location.search);
const demo = document.getElementById("observatory");
const home = document.getElementById("mobileHome");
if (query.get("demo") === "1" || query.has("feat") || query.has("q")) {
  document.title = "whyNot · Observatorio 4D de Primos, Guematría y Permutaciones";
  home.remove();
  demo.replaceWith(demo.content);
  const { ready } = await import("./app.js?v=3.3.0");
  const app = await ready;
  if (app) {
    const { installObservatory } = await import("./observatory.js");
    installObservatory(app);
    await import("./assistant-entry.js");
  }
} else {
  demo.remove();
  document.documentElement.classList.add("presentation");
  const { installMobileHome } = await import("./mobile-home.js");
  installMobileHome(home);
  import("./story.js").then(({ installStory }) => installStory(home));
  await import("./assistant-entry.js");
}
