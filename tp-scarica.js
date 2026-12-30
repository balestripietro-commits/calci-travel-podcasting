/* Ascolto senza rete: un pulsante scarica sul telefono il percorso nella lingua scelta (pagina, audio, sottotitoli, mappa ferma,
   mascotte e lingua dei segni). Senza rete li serve sw.js. Quando il sito cambia, i file nuovi si scaricano da soli alla visita dopo. */
(function () {
  "use strict";
  var radice = document.documentElement;
  if (!("serviceWorker" in navigator) || !window.caches || !window.isSecureContext || !window.fetch) return;
  if (!window.matchMedia("(pointer: coarse)").matches) return; // si cammina con il telefono o il tablet, non con il computer

  var SITO = window.TP_SITE || {};
  var CARTELLA = new URL("./", location.href).pathname;
  var CASSA = "tp:" + CARTELLA + ":percorso";
  var CHIAVE = (SITO.slug || "sito") + "-scaricato";
  var T = {
    it: { titolo: "Ascolta anche senza rete", testo: "Scarica il percorso prima di partire: {mb} MB.", scarica: "Scarica", corso: "Scarico… {p}%", ferma: "Annulla", fatto: "Percorso scaricato: funziona anche senza rete.", togli: "Elimina dal telefono", errore: "Scaricamento interrotto. Riprova quando hai campo.", riprova: "Riprova", spazio: "Sul telefono non c’è abbastanza spazio.", senza: "Sei senza rete: stai usando il percorso scaricato." },
    en: { titolo: "Listen without a connection", testo: "Download the trail before you set off: {mb} MB.", scarica: "Download", corso: "Downloading… {p}%", ferma: "Cancel", fatto: "Trail downloaded: it also works offline.", togli: "Remove from phone", errore: "Download interrupted. Try again when you have signal.", riprova: "Try again", spazio: "There isn’t enough space on your phone.", senza: "You are offline: you’re using the downloaded trail." },
    de: { titolo: "Auch ohne Netz anhören", testo: "Lade die Route vor dem Start herunter: {mb} MB.", scarica: "Herunterladen", corso: "Wird geladen… {p} %", ferma: "Abbrechen", fatto: "Route geladen: Sie funktioniert auch ohne Netz.", togli: "Vom Handy löschen", errore: "Download unterbrochen. Versuche es mit besserem Empfang erneut.", riprova: "Erneut versuchen", spazio: "Auf dem Handy ist nicht genug Speicherplatz.", senza: "Du bist offline und nutzt die geladene Route." },
    fr: { titolo: "Écouter même sans réseau", testo: "Téléchargez le parcours avant de partir : {mb} Mo.", scarica: "Télécharger", corso: "Téléchargement… {p} %", ferma: "Annuler", fatto: "Parcours téléchargé : il fonctionne aussi sans réseau.", togli: "Supprimer du téléphone", errore: "Téléchargement interrompu. Réessayez quand vous aurez du réseau.", riprova: "Réessayer", spazio: "Il n’y a pas assez d’espace sur le téléphone.", senza: "Vous êtes hors ligne : vous utilisez le parcours téléchargé." },
    es: { titolo: "Escuchar también sin conexión", testo: "Descarga el recorrido antes de salir: {mb} MB.", scarica: "Descargar", corso: "Descargando… {p} %", ferma: "Cancelar", fatto: "Recorrido descargado: también funciona sin conexión.", togli: "Eliminar del móvil", errore: "Descarga interrumpida. Inténtalo de nuevo cuando tengas cobertura.", riprova: "Reintentar", spazio: "No hay suficiente espacio en el móvil.", senza: "Estás sin conexión: usas el recorrido descargado." },
    pt: { titolo: "Ouvir também sem rede", testo: "Descarregue o percurso antes de partir: {mb} MB.", scarica: "Descarregar", corso: "A descarregar… {p}%", ferma: "Cancelar", fatto: "Percurso descarregado: funciona também sem rede.", togli: "Eliminar do telemóvel", errore: "Descarga interrompida. Tente de novo quando tiver rede.", riprova: "Tentar de novo", spazio: "Não há espaço suficiente no telemóvel.", senza: "Está sem rede: está a usar o percurso descarregado." },
    ru: { titolo: "Слушайте и без интернета", testo: "Скачайте маршрут перед прогулкой: {mb} МБ.", scarica: "Скачать", corso: "Загрузка… {p}%", ferma: "Отмена", fatto: "Маршрут скачан: он работает и без интернета.", togli: "Удалить с телефона", errore: "Загрузка прервана. Повторите, когда появится связь.", riprova: "Повторить", spazio: "На телефоне недостаточно места.", senza: "Нет сети: вы слушаете скачанный маршрут." },
    zh: { titolo: "没有网络也能听", testo: "出发前先下载路线：{mb} MB。", scarica: "下载", corso: "正在下载… {p}%", ferma: "取消", fatto: "路线已下载，没有网络也能使用。", togli: "从手机中删除", errore: "下载中断。有信号时请重试。", riprova: "重试", spazio: "手机存储空间不足。", senza: "当前没有网络，正在使用已下载的路线。" },
    ar: { titolo: "استمعوا حتى من دون شبكة", testo: "حمّلوا المسار قبل الانطلاق: {mb} ميغابايت.", scarica: "تحميل", corso: "جارٍ التحميل… {p}%", ferma: "إلغاء", fatto: "تم تحميل المسار: يعمل أيضًا من دون شبكة.", togli: "حذف من الهاتف", errore: "انقطع التحميل. أعيدوا المحاولة عند توفر الشبكة.", riprova: "إعادة المحاولة", spazio: "لا توجد مساحة كافية على الهاتف.", senza: "أنتم من دون شبكة: تستخدمون المسار المحمّل." }
  };
  /* Domanda del pop-up: titolo, testo, sì, no, chiudi mentre scarica, chiudi alla fine. */
  var P = {
    it: ["Scarichi il percorso sul telefono?", "Così lo ascolti anche dove non c’è rete. Sono {mb} MB: meglio con il Wi‑Fi.", "Sì, scarica", "No, grazie", "Continua, scarico intanto", "Va bene"],
    en: ["Download the trail to your phone?", "You can then listen even where there is no signal. It is {mb} MB: Wi‑Fi is best.", "Yes, download", "No, thanks", "Carry on while it downloads", "OK"],
    de: ["Route auf das Handy laden?", "So hörst du sie auch ohne Netz. Es sind {mb} MB, am besten im WLAN.", "Ja, herunterladen", "Nein, danke", "Weiter, es lädt nebenbei", "In Ordnung"],
    fr: ["Télécharger le parcours sur le téléphone ?", "Vous pourrez l’écouter même sans réseau. Il pèse {mb} Mo : mieux vaut le Wi‑Fi.", "Oui, télécharger", "Non, merci", "Continuer pendant le téléchargement", "D’accord"],
    es: ["¿Descargas el recorrido en el teléfono?", "Así lo escuchas también donde no hay cobertura. Son {mb} MB: mejor con wifi.", "Sí, descargar", "No, gracias", "Seguir mientras se descarga", "De acuerdo"],
    pt: ["Descarregar o percurso para o telemóvel?", "Assim pode ouvi-lo mesmo onde não há rede. São {mb} MB: de preferência com Wi‑Fi.", "Sim, descarregar", "Não, obrigado", "Continuar enquanto descarrega", "Está bem"],
    ru: ["Скачать маршрут на телефон?", "Его можно будет слушать даже без связи. Размер {mb} МБ, лучше через Wi‑Fi.", "Да, скачать", "Нет, спасибо", "Продолжить, пока скачивается", "Хорошо"],
    zh: ["要把路线下载到手机吗？", "这样没有信号的地方也能听。大小为 {mb} MB，建议使用 Wi‑Fi。", "好，下载", "不用，谢谢", "继续浏览，后台下载", "好的"],
    ar: ["هل تريدون تحميل المسار على الهاتف؟", "هكذا يمكنكم الاستماع حتى من دون شبكة. الحجم {mb} ميغابايت، ويُفضَّل استخدام الواي فاي.", "نعم، تحميل", "لا، شكرًا", "المتابعة أثناء التحميل", "حسنًا"],
  };
  var lingua = function () { return String((typeof currentLanguage !== "undefined" ? currentLanguage : radice.lang) || "it").toLowerCase(); };
  var testi = function () { return T[lingua()] || T.it; };

  /* Lingue già scaricate su questo telefono. */
  var salvate = [];
  try { salvate = JSON.parse(localStorage.getItem(CHIAVE) || "[]"); } catch (e) { /* senza memoria locale */ }
  var segna = function () { try { localStorage.setItem(CHIAVE, JSON.stringify(salvate)); } catch (e) { /* ignora */ } };

  var elencoFile = null; // percorso.json: peso di ogni file pubblicato e file citati da pagina e stili
  function pesi() {
    if (!elencoFile) elencoFile = fetch("percorso.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("percorso.json " + r.status); return r.json(); });
    elencoFile.catch(function () { elencoFile = null; });
    return elencoFile;
  }

  /* Tutti i file che servono in una lingua, con lo stesso indirizzo (e la stessa versione) con cui li chiede il sito. */
  function elenco(l, dati) {
    var L = l.toUpperCase(), v = "?v=" + (radice.dataset.vMascotte || ""), m = "assets/mascotte-3d/", telefono = radice.dataset.modello === "telefono";
    var modello = function (nome) { return m + (telefono ? "telefono/" + nome + ".gz" : nome) + v; };
    var file = dati.citati.concat( Object.values(MASCOT_FRAME_PATHS), Object.values(STOP_ARTWORKS), [TRANSITION_ARTWORK_PATH, m + "three-ridotto.js" + v, m + "bocca-disegnata.js" + v, modello("mascotte.glb")]);
    if (telefono) file.push(m + "decodifica.js" + v);
    if (typeof mappaDiRiserva !== "undefined") file.push(withContentVersion(mappaDiRiserva.file));
    var traccia = function (cue) {
      if (!cue) return;
      var nome = cue.split("/").pop().split("?")[0].replace(/\.json$/, ""), base = nome.replace(/_(en|fr|de|es|pt|ru|zh|ar)$/, "");
      var segni = l === "it" ? "lis/" + nome : "is/" + base;
      file.push(withContentVersion(cue), m + "voce/" + nome + ".json" + v, modello(segni + ".glb"), m + segni + ".json" + v);
    };
    tappe.forEach(function (t) {
      var o = getAudioOptions(t).find(function (x) { return x.codice === L; });
      if (!o || !o.fileAudio) return;
      var s = MAP_TRANSCRIPT_SOURCES.find(function (x) { return x.stop === t.numero && x.language === L; });
      file.push(withContentVersion(o.fileAudio), withContentVersion("assets/lock/tappa-" + t.numero + ".png"));
      if (s) file.push(withContentVersion(s.source));
      traccia(getMouthCuePath(o.fileAudio));
    });
    var fra = l === "it" ? intermezziItaliani : multilingualCatalog.interludes[L] || {};
    Object.keys(fra).forEach(function (k) { if (fra[k].audio) { file.push(withContentVersion(fra[k].audio)); traccia(fra[k].cues); } });
    if (l !== "it") file.push(m + "is/nomi.json" + v);
    /* Si tengono solo i file che il sito pubblica davvero (non ogni traccia ha i segni, per esempio). */
    return Array.from(new Set(file)).filter(function (u) { return dati.pesi[u.split("?")[0]]; });
  }
  var peso = function (file, dati) { return file.reduce(function (s, u) { return s + dati.pesi[u.split("?")[0]]; }, 0); };
  var chiave = function (u) { return new URL(u, document.baseURI).href; };

  async function mancanti(cassa, file) {
    var presenti = new Set((await cassa.keys()).map(function (r) { return r.url; }));
    return file.filter(function (u) { return !presenti.has(chiave(u)); });
  }

  var lavoro = null; // scaricamento in corso
  async function scarica(l, avanti) {
    var dati = await pesi(), cassa = await caches.open(CASSA), stop = new AbortController();
    var mio = (lavoro = { stop: stop, lingua: l });
    try {
      var file = elenco(l, dati), coda = await mancanti(cassa, file), totale = peso(file, dati), fatti = totale - peso(coda, dati);
      avanti(fatti / totale);
      if (navigator.storage && navigator.storage.estimate) {
        var s = await navigator.storage.estimate();
        if (s.quota && s.quota - s.usage < (totale - fatti) * 1.1) throw new DOMException("spazio", "QuotaExceededError");
      }
      var lavora = async function () {
        for (var u = coda.shift(); u; u = coda.shift()) {
          var r = await fetch(u, { signal: stop.signal, cache: u.indexOf("?v=") > 0 ? "default" : "no-cache" });
          if (r.status !== 200) throw new Error(u + ": " + r.status);
          await cassa.put(chiave(u), r);
          fatti += dati.pesi[u.split("?")[0]];
          avanti(fatti / totale);
        }
      };
      await Promise.all([lavora(), lavora(), lavora(), lavora()]);
      /* La pagina per ultima: finché non c'è lei, senza rete non si usa una copia a metà. */
      var pagina = await fetch("./", { signal: stop.signal, cache: "no-cache" });
      if (pagina.status !== 200) throw new Error("pagina: " + pagina.status);
      await cassa.put(new URL("./", document.baseURI).href, pagina);
      if (salvate.indexOf(l) < 0) salvate.push(l);
      segna();
      await pulisci(cassa, dati);
    } catch (errore) {
      stop.abort();
      throw errore;
    } finally {
      if (lavoro === mio) lavoro = null;
    }
  }
  /* Via i file di versioni passate o di lingue tolte. */
  async function pulisci(cassa, dati) {
    var servono = new Set([new URL("./", document.baseURI).href]);
    salvate.forEach(function (l) { elenco(l, dati).forEach(function (u) { servono.add(chiave(u)); }); });
    for (var r of await cassa.keys()) if (!servono.has(r.url)) await cassa.delete(r);
  }

  /* --- riquadro sopra l'elenco delle tappe --- */
  var box = null, stato = "invito", parte = 0;
  var pronto = function (l) { return salvate.indexOf(l || lingua()) >= 0; };
  function mostra() {
    disegnaDomanda();
    if (!box) return;
    var t = testi(), l = lingua();
    if (stato !== "corso" || !lavoro || lavoro.lingua !== l) stato = pronto() ? "fatto" : stato === "errore" || stato === "spazio" ? stato : "invito";
    box.dataset.stato = stato;
    box.querySelector("strong").textContent = t.titolo;
    var riga = box.querySelector("p"), b = box.querySelector("button"), barra = box.querySelector("progress");
    barra.hidden = stato !== "corso";
    barra.value = parte;
    b.textContent = { invito: t.scarica, corso: t.ferma, fatto: t.togli, errore: t.riprova, spazio: t.riprova }[stato];
    if (stato === "corso") riga.textContent = t.corso.replace("{p}", Math.floor(parte * 100));
    else if (stato !== "invito") riga.textContent = t[stato];
    else pesi().then(function (dati) {
      if (stato !== "invito" || l !== lingua()) return;
      riga.textContent = t.testo.replace("{mb}", Math.max(1, Math.round(peso(elenco(l, dati), dati) / 1e6)));
      box.hidden = false;
    }).catch(function () { box.hidden = !salvate.length; });
    if (stato !== "invito") box.hidden = false;
  }
  function vai() {
    var l = lingua();
    stato = "corso"; parte = 0; mostra();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    navigator.serviceWorker.register("sw.js").then(function () {
      return scarica(l, function (p) { parte = p; if (stato === "corso") mostra(); });
    }).then(function () { stato = "fatto"; mostra(); }, function (e) {
      stato = e && e.name === "QuotaExceededError" ? "spazio" : e && e.name === "AbortError" ? "invito" : "errore";
      if (stato === "errore") console.info("Scaricamento interrotto:", e);
      mostra();
    });
  }
  async function togli() {
    salvate = salvate.filter(function (x) { return x !== lingua(); });
    segna();
    stato = "invito";
    if (salvate.length) await pulisci(await caches.open(CASSA), await pesi());
    else await caches.delete(CASSA);
    mostra();
  }
  function crea() {
    var lista = document.getElementById("stops-list");
    if (!lista || typeof tappe === "undefined") return;
    box = document.createElement("div");
    box.className = "tp-scarica";
    box.hidden = true;
    box.innerHTML = '<div><strong></strong><p role="status"></p><progress max="1" value="0" hidden></progress></div><button type="button"></button>';
    box.querySelector("button").addEventListener("click", function () {
      if (stato === "corso") { if (lavoro) lavoro.stop.abort(); } else if (stato === "fatto") togli().catch(function () {}); else vai();
    });
    lista.parentNode.insertBefore(box, lista.parentNode.querySelector(".stop-collection") || lista);
    mostra();
    new MutationObserver(mostra).observe(radice, { attributes: true, attributeFilter: ["lang"] });
  }

  /* --- pop-up: chi non ha ancora scaricato il percorso se lo sente proporre, dopo le domande iniziali e mai sopra un ascolto.
     Una volta ogni 12 ore: con i QR ogni tappa apre una pagina nuova, e chiederlo otto volte in una passeggiata sarebbe troppo. --- */
  var domanda = null, CHIESTO = (SITO.slug || "sito") + "-scarica-chiesto";
  function chiestoDaPoco() {
    try { return Date.now() - Number(localStorage.getItem(CHIESTO) || 0) < 12 * 36e5; } catch (e) { return false; }
  }
  function libero() {
    var aperto = function (id) { var e = document.getElementById(id); return e && !e.classList.contains("is-hidden"); };
    var lettore = document.getElementById("player-overlay"), voce = typeof getActiveAudio === "function" && getActiveAudio();
    return document.visibilityState === "visible" && !radice.classList.contains("tp-splash-lock") && !radice.classList.contains("lis-in-corso")
      && !aperto("onboarding-overlay") && !aperto("guide-layer") && !document.querySelector(".language-unavailable-modal:not(.is-hidden), dialog[open]")
      && !(lettore && lettore.getAttribute("aria-hidden") === "false") && !(voce && !voce.paused);
  }
  function disegnaDomanda() {
    if (!domanda || !domanda.open) return;
    var p = P[lingua()] || P.it, t = testi(), s = stato === "fatto" && !pronto() ? "invito" : stato, si = domanda.querySelector(".si"), no = domanda.querySelector(".no"), barra = domanda.querySelector("progress");
    domanda.dataset.stato = s;
    domanda.querySelector("h2").textContent = s === "invito" ? p[0] : t.titolo;
    domanda.querySelector("p").textContent = s === "invito" ? p[1].replace("{mb}", domanda.dataset.mb) : s === "corso" ? t.corso.replace("{p}", Math.floor(parte * 100)) : t[s];
    barra.hidden = s !== "corso";
    barra.value = parte;
    si.hidden = s === "corso" || s === "fatto";
    si.textContent = s === "invito" ? p[2] : t.riprova;
    no.textContent = s === "corso" ? p[4] : s === "fatto" ? p[5] : p[3];
  }
  async function proponi() {
    if (typeof HTMLDialogElement === "undefined" || pronto() || lavoro || !navigator.onLine || chiestoDaPoco()) return;
    var calma = 0; // la pagina dev'essere libera per due secondi di fila: prima la mascotte arriva e saluta
    while (calma < 5) {
      await new Promise(function (r) { setTimeout(r, 400); });
      calma = libero() ? calma + 1 : 0;
    }
    if (pronto() || lavoro || chiestoDaPoco()) return;
    var dati = await pesi().catch(function () { return null; });
    if (!dati || !libero()) return dati && proponi();
    domanda = document.createElement("dialog");
    domanda.className = "tp-scarica-domanda";
    domanda.setAttribute("aria-labelledby", "tp-scarica-titolo");
    domanda.innerHTML = '<h2 id="tp-scarica-titolo"></h2><p role="status"></p><progress max="1" value="0" hidden></progress><div><button type="button" class="si"></button><button type="button" class="no"></button></div>';
    domanda.dataset.mb = Math.max(1, Math.round(peso(elenco(lingua(), dati), dati) / 1e6));
    domanda.querySelector(".si").addEventListener("click", vai);
    domanda.querySelector(".no").addEventListener("click", function () { domanda.close(); });
    domanda.addEventListener("click", function (e) { if (e.target === domanda) domanda.close(); }); // tocco fuori
    domanda.addEventListener("close", function () { domanda.remove(); domanda = null; });
    document.body.append(domanda);
    try { localStorage.setItem(CHIESTO, String(Date.now())); } catch (e) { /* ignora */ }
    domanda.showModal();
    disegnaDomanda();
  }

  /* app.js chiede che cosa dire quando manca la rete. */
  window.TPSenzaRete = { pronto: pronto, avviso: function () { return testi().senza; } };

  async function parti() {
    crea();
    proponi();
    await navigator.serviceWorker.register("sw.js").catch(function () {});
    if (!salvate.length) return;
    /* Il telefono può aver liberato spazio da solo: meglio saperlo prima di partire. */
    var cassa = await caches.open(CASSA);
    if (!(await cassa.match(new URL("./", document.baseURI).href))) { salvate = []; segna(); mostra(); proponi(); return; }
    if (!navigator.onLine || (navigator.connection && navigator.connection.saveData)) return;
    /* Sito aggiornato: si scarica solo ciò che è cambiato, senza disturbare. */
    for (var l of salvate.slice()) if (!lavoro) await scarica(l, function () {}).catch(function () {});
  }
  if (document.readyState === "complete") setTimeout(parti, 1500);
  else window.addEventListener("load", function () { setTimeout(parti, 1500); });
})();
