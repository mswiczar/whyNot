// Mantener los enlaces publicados y el observatorio separados de la portada.
const query = new URLSearchParams(location.search);
const demo = document.getElementById("observatory");
const home = document.getElementById("mobileHome");
if (query.get("demo") === "1" || query.has("feat") || query.has("q")) {
  // The first visible question must already have a listener, even on a slow connection.
  for (const name of ['assistant-ui','assistant-games','scene-key']) {
    const link = document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('./'+name+'.css',import.meta.url);
    document.head.append(link);
  }
  const [{ initialLanguage }, { prepareDemoLanguage }, { localizeCatalog }, observatory, { installAssistant }] = await Promise.all([
    import("./mobile-home.js?v=3.3.20"), import("./demo-language.js"), import("./demo-catalog-en.js"),
    import("./observatory.js"), import("./assistant-ui.js")
  ]);
  document.documentElement.lang = initialLanguage();
  home.remove();
  demo.replaceWith(demo.content);
  const renderLabels = prepareDemoLanguage();
  const { ready } = await import("./app.js?v=3.3.17");
  const app = await ready;
  if (app) {
    app.renderLanguage(localizeCatalog);
    new MutationObserver(() => {
      renderLabels();
      app.renderLanguage(localizeCatalog);
    }).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
    observatory.installObservatory(app);
    installAssistant({topic:'observatory',scene:observatory.scene});
  }
} else {
  demo.remove();
  document.documentElement.classList.add("presentation");
  const { installMobileHome } = await import("./mobile-home.js?v=3.3.20");
  installMobileHome(home);
  import("./sumas-disjuntas/explorer.js?v=3.3.18");
  import("./story.js").then(({ installStory }) => installStory(home));
  await import("./assistant-entry.js");
}
