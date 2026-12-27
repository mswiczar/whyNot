// Mantener los enlaces publicados y el observatorio separados de la portada.
const query = new URLSearchParams(location.search);
const demo = document.getElementById("observatory");
const home = document.getElementById("mobileHome");
if (query.get("demo") === "1" || query.has("feat") || query.has("q")) {
  const [{ initialLanguage }, { prepareDemoLanguage }, { localizeCatalog }] = await Promise.all([
    import("./mobile-home.js"), import("./demo-language.js"), import("./demo-catalog-en.js")
  ]);
  document.documentElement.lang = initialLanguage();
  home.remove();
  demo.replaceWith(demo.content);
  const renderLabels = prepareDemoLanguage();
  const { ready } = await import("./app.js?v=3.3.1");
  const app = await ready;
  if (app) {
    app.renderLanguage(localizeCatalog);
    new MutationObserver(() => {
      renderLabels();
      app.renderLanguage(localizeCatalog);
    }).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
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
