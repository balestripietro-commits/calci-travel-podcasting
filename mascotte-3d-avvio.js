/* Arrivo della mascotte 3D: scarica subito il modello e tiene nascosta l'immagine ferma, così la mascotte entra una volta sola.
   Se il 3D tarda, dopo poco compare l'immagine. Gira prima del resto della pagina: non importa nulla. */
(function () {
  var radice = document.documentElement;
  var v = "?v=" + (radice.dataset.vMascotte || "");
  var ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ridotto || !window.WebGL2RenderingContext || (navigator.connection && navigator.connection.saveData) || navigator.deviceMemory <= 2) return;
  [["modulepreload", "three-ridotto.js"], ["modulepreload", "bocca-disegnata.js"], ["preload", "mascotte.glb"]].forEach(function (x) {
    var l = document.createElement("link");
    l.rel = x[0];
    l.href = "assets/mascotte-3d/" + x[1] + v;
    if (x[0] === "preload") { l.as = "fetch"; l.crossOrigin = "anonymous"; }
    document.head.appendChild(l);
  });
  radice.classList.add("arrivo-3d");
  setTimeout(function () {
    if (radice.classList.contains("mascotte-3d")) return;
    radice.classList.remove("arrivo-3d");
    radice.classList.add("arrivo-fermo");
  }, 1800);
})();
