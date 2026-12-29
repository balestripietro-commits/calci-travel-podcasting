// Genera le pagine del sito dai modelli comuni (modello/) e dai dati del Comune (sito/dati.json, tp-sito.js, comune.js).
// Lo chiama build-static.mjs: le pagine nascono in dist/ e non si modificano a mano.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { TESTI_GUIDA } from "./testi-guida.mjs";

const leggi = (f) => readFileSync(f, "utf8");
const impronta = (dati) => createHash("sha256").update(dati).digest("hex").slice(0, 10);
const fila = (dir) => readdirSync(dir).sort().flatMap((n) => (statSync(path.join(dir, n)).isDirectory() ? fila(path.join(dir, n)) : [path.join(dir, n)]));
const improntaDi = (...percorsi) => {
  const h = createHash("sha256");
  for (const p of percorsi) if (existsSync(p)) for (const f of statSync(p).isDirectory() ? fila(p) : [p]) h.update(f).update(readFileSync(f));
  return h.digest("hex").slice(0, 10);
};
export const scappa = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugDi = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Legge i dati del Comune eseguendo i suoi file come farebbe il browser. */
export function datiSito() {
  const sito = JSON.parse(leggi("sito/dati.json"));
  const mondo = vm.createContext({ Map, console });
  mondo.window = mondo;
  for (const f of [...sito.moduliLingue, "tp-sito.js"]) vm.runInContext(leggi(f), mondo, { filename: f });
  vm.runInContext(`${leggi("comune.js")}\n;Object.assign(window, { tappe, stopTitles, stopDescriptions, creditiFoto, STOP_ARTWORKS, testiComune, intermezziItaliani });`, mondo, { filename: "comune.js" });
  if (mondo.TPLangExtra) {
    const vuoto = () => new Proxy({}, { get: (o, k) => (o[k] ??= {}) });
    mondo.TPLangExtra.apply({ siteLanguages: [], uiStrings: vuoto(), onboardingUiStrings: {}, statusMessages: {}, stopTitles: mondo.stopTitles, stopDescriptions: mondo.stopDescriptions });
  }
  const { tappe, stopTitles, stopDescriptions, creditiFoto, STOP_ARTWORKS, testiComune, intermezziItaliani, TP_SITE, TP_MULTILINGUAL } = mondo;
  if (TP_SITE.slug !== sito.slug || TP_SITE.name !== sito.nome) throw new Error("tp-sito.js e sito/dati.json non parlano dello stesso Comune.");
  const pronte = (l) => l === "it" || (TP_MULTILINGUAL?.readyLanguages || []).includes(l.toUpperCase());
  return { ...sito, lingue: sito.lingue.filter(pronte), tappe, stopTitles, stopDescriptions, creditiFoto, STOP_ARTWORKS, testiComune, intermezziItaliani, TP_SITE, tracce: TP_MULTILINGUAL?.tracks || [] };
}

export function genera(uscita) {
  const d = datiSito();
  const sito = `https://travelpodcasting.it/${d.slug}/`;
  const scrivi = (f, testo) => {
    const dove = path.join(uscita, f);
    mkdirSync(path.dirname(dove), { recursive: true });
    writeFileSync(dove, testo);
  };
  /* Ogni file porta la versione del proprio contenuto: cambia solo quando cambia il file, senza aggiornarla a mano. */
  const conVersione = (f) => `${f}?v=${impronta(readFileSync(existsSync(f) ? f : path.join(uscita, f)))}`;
  const preso = (dove, chiave) => chiave.split(".").reduce((o, k) => o?.[k], dove);
  const riempi = (modello, valori) => {
    const tutti = { ...d, sito, ...valori };
    let testo = modello;
    for (let giro = 0; giro < 2; giro += 1)
      testo = testo.replace(/\{\{(v:)?([\w./-]+)\}\}/g, (tutto, v, chiave) => {
        const valore = preso(tutti, chiave);
        if (v) return conVersione(typeof valore === "string" ? valore : chiave);
        if (valore === undefined) throw new Error(`Segnaposto sconosciuto: ${tutto}`);
        return valore;
      });
    return testo;
  };
  /* Gli elementi di schema.org sono dati, non codice: la Content Security Policy li lascia passare. */
  const schema = (o) => `    <script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>\n`;

  const versioneMascotte = improntaDi("assets/mascotte-3d", "assets/mascotte-mouth");
  const versioneContenuti = improntaDi("audio/it", "audio/cues", "audio/transcripts", "assets/lock", "assets/mappa");
  const pagina = Object.fromEntries(d.tappe.map((t) => [t.numero, `${t.numero}-${slugDi(d.stopTitles[t.numero]?.IT || t.titolo)}`]));
  const foto = (n) => d.STOP_ARTWORKS[n];
  const durata = (n) => d.TP_SITE.stopSeconds[n];
  const luogo = (t, l) => ({
    "@type": "TouristAttraction",
    name: d.stopTitles[t.numero][l.toUpperCase()],
    description: d.stopDescriptions[t.numero][l.toUpperCase()],
    image: sito + foto(t.numero),
    url: `${sito}guida/${l}/${pagina[t.numero]}/`,
    geo: { "@type": "GeoCoordinates", latitude: t.latitudine, longitude: t.longitudine },
    isAccessibleForFree: true,
  });
  const percorso = (l) => ({
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: TESTI_GUIDA[l].titolo.replace("{nome}", d.nome),
    description: d.testiComune[l.toUpperCase()]?.intro.replace(/\n/g, " ") || TESTI_GUIDA[l].sotto.replace("{n}", d.tappe.length).replace("{nome}", d.nome),
    url: l === "it" ? sito : `${sito}guida/${l}/`,
    image: `${sito}${d.anteprima}`,
    inLanguage: l,
    provider: { "@type": "Organization", name: "Travel Podcasting", url: "https://travelpodcasting.it/" },
    itinerary: { "@type": "ItemList", numberOfItems: d.tappe.length, itemListElement: d.tappe.map((t, i) => ({ "@type": "ListItem", position: i + 1, item: luogo(t, l) })) },
  });

  // Pagina principale, 404 e indirizzi corti dei QR
  scrivi("index.html", riempi(leggi("modello/index.html"), {
    versioneMascotte,
    versioneContenuti,
    anteprima: d.anteprima,
    apertura: leggi("sito/apertura.svg").trim(),
    testata: leggi("sito/testata.svg").trim(),
    introLead: scappa(d.testiComune.IT.introLead),
    intro: scappa(d.testiComune.IT.intro),
    moduliLingue: d.moduliLingue.map((f) => `    <script src="${conVersione(f)}"></script>\n`).join(""),
    schemaDati: schema(percorso("it")),
    elencoTappe: d.tappe.map((t) => `<li><a href="guida/it/${pagina[t.numero]}/">${scappa(d.stopTitles[t.numero].IT)}</a></li>`).join(""),
  }));
  scrivi("404.html", riempi(leggi("modello/404.html"), {}));
  for (const t of d.tappe)
    scrivi(`tappa/${t.numero}/index.html`, riempi(leggi("modello/tappa.html"), { n: t.numero, tappe: d.tappe.length, titolo: scappa(d.stopTitles[t.numero].IT), pagina: pagina[t.numero] }));

  // Pagine da leggere, una per tappa e per lingua
  const testoItaliano = (t) => {
    const scritto = t.audioVarianti?.find((v) => v.codice === "IT")?.trascrizione;
    if (scritto) return scritto;
    const f = t.fileAudio.replace("audio/it/", "audio/transcripts/").replace(".mp3", "_it.json");
    if (existsSync(f)) return JSON.parse(leggi(f)).segments.map((x) => x.text.trim()).join(" ");
    console.warn(`Tappa ${t.numero}: manca ${f}, la pagina da leggere usa la descrizione.`); // sito ancora in costruzione
    return d.stopDescriptions[t.numero].IT;
  };
  const voci = [];
  const alternative = (coda) => [...d.lingue.map((l) => [l === "zh" ? "zh-Hans" : l, `${sito}guida/${l}/${coda}`]), ["x-default", `${sito}guida/it/${coda}`]];
  const cornice = ({ l, coda, titolo, descrizione, immagine, dati, corpo }) => {
    const T = TESTI_GUIDA[l];
    const su = coda ? "../../../" : "../../";
    const indirizzo = `${sito}guida/${l}/${coda}`;
    voci.push([indirizzo, alternative(coda)]);
    scrivi(`guida/${l}/${coda}index.html`, `<!doctype html>
<html lang="${l}"${l === "ar" ? ' dir="rtl"' : ""} data-tp-theme="${d.slug}">
<head>
<meta charset="utf-8">
<script src="${su}${conVersione("tp-dominio.js")}"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${scappa(titolo)}</title>
<meta name="description" content="${scappa(descrizione)}">
<link rel="canonical" href="${indirizzo}">
${alternative(coda).map(([c, u]) => `<link rel="alternate" hreflang="${c}" href="${u}">`).join("\n")}
<meta name="theme-color" content="${d.colore}">
<link rel="icon" type="${d.icona.tipo}" href="${su}${d.icona.file}">
<meta property="og:type" content="article"><meta property="og:title" content="${scappa(titolo)}"><meta property="og:description" content="${scappa(descrizione)}">
<meta property="og:url" content="${indirizzo}"><meta property="og:image" content="${sito}${immagine}"><meta name="twitter:card" content="summary_large_image">
${["fonts-google.css", "design-system.css", `theme-${d.slug}.css`, "modello/guida.css"].map((f) => `<link rel="stylesheet" href="${su}${conVersione(f).replace("modello/", "")}">`).join("\n")}
${schema(dati).trim()}
</head>
<body>
<header class="g-testa"><a href="${su}?lang=${l}"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="M52 62 L30 88 Q22 100 30 112 L52 138 M82 62 L60 88 Q52 100 60 112 L82 138"/><path transform="matrix(-1 0 0 1 200 0)" d="M52 62 L30 88 Q22 100 30 112 L52 138 M82 62 L60 88 Q52 100 60 112 L82 138"/></g><circle cx="100" cy="100" r="15" fill="${d.oro}"/></svg>${scappa(T.titolo.replace("{nome}", d.nome))}</a>
${d.lingue.length > 1 ? `<nav aria-label="${scappa(T.lingue)}"><ul class="g-lingue">${d.lingue.map((x) => `<li><a href="${coda ? "../../" : "../"}${x}/${coda}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="page"' : ""}>${TESTI_GUIDA[x].lingua}</a></li>`).join("")}</ul></nav>` : ""}</header>
<main>
${corpo}
</main>
</body>
</html>
`);
  };
  for (const l of d.lingue) {
    const L = l.toUpperCase();
    const T = TESTI_GUIDA[l];
    const metti = (s, n) => s.replace("{nome}", d.nome).replace("{k}", n).replace("{n}", d.tappe.length);
    cornice({
      l, coda: "", titolo: `${metti(T.titolo)} · Travel Podcasting`, descrizione: metti(T.sotto), immagine: d.anteprima, dati: percorso(l),
      corpo: `<h1>${scappa(metti(T.titolo))}</h1>
<p>${scappa(metti(T.sotto))}</p>
<a class="g-ascolta" href="../../?lang=${l}">${scappa(T.apri)}</a>
<ol class="g-tappe">${d.tappe.map((t) => `<li><img src="../../${foto(t.numero)}" alt="" width="116" height="116" loading="lazy"><div><h2><a href="${pagina[t.numero]}/">${t.numero}. ${scappa(d.stopTitles[t.numero][L])}</a></h2><p>${scappa(d.stopDescriptions[t.numero][L])}</p></div></li>`).join("\n")}</ol>`,
    });
    d.tappe.forEach((t, i) => {
      const n = t.numero;
      const titolo = d.stopTitles[n][L];
      const traccia = l === "it" ? { text: testoItaliano(t), audio: t.fileAudio } : d.tracce.find((x) => x.stop === n && x.code === L);
      if (!titolo || !traccia?.text) throw new Error(`Guida: mancano titolo o testo della tappa ${n} in ${L}.`);
      const c = d.creditiFoto[n];
      const credito = c ? `<figcaption>${T.foto}: ${c.url ? `<a href="${scappa(c.url)}">${scappa(c.autore)}</a>` : scappa(c.autore)}${c.fonte ? `, ${scappa(c.fonte)}` : ""}${c.licenza ? `, <a href="${scappa(c.licenzaUrl)}">${scappa(c.licenza)}</a>` : ""}${c.modificata ? ` (${T.modificata})` : ""}</figcaption>` : "";
      /* Trascrizioni senza a capo: paragrafi di quattro frasi, altrimenti è un muro di testo. */
      const righe = traccia.text.includes("\n") ? traccia.text.split(/\n+/) : traccia.text.match(/[^.!?…]+[.!?…]+["»”]?\s*|[^.!?…]+$/g);
      const paragrafi = [];
      for (let k = 0; k < righe.length; k += 4) paragrafi.push(righe.slice(k, k + 4).map((r) => r.trim()).filter(Boolean).join(/zh/.test(l) ? "" : " "));
      const [prima, dopo] = [d.tappe[i - 1], d.tappe[i + 1]];
      const passo = (x, freccia) => (x ? `<a href="../${pagina[x.numero]}/">${freccia(scappa(d.stopTitles[x.numero][L]))}</a>` : "<span></span>");
      cornice({
        l, coda: `${pagina[n]}/`, titolo: `${titolo} · ${d.nome}`, descrizione: d.stopDescriptions[n][L], immagine: existsSync(`condivisione/tappa-${n}.png`) ? `condivisione/tappa-${n}.png` : d.anteprima,
        dati: { "@context": "https://schema.org", ...luogo(t, l), subjectOf: { "@type": "AudioObject", name: titolo, inLanguage: l, contentUrl: sito + (traccia.audio || t.fileAudio).split("?")[0], encodingFormat: "audio/mpeg", ...(l === "it" && durata(n) ? { duration: `PT${durata(n)}S` } : {}), isPartOf: { "@type": "TouristTrip", name: metti(T.titolo), url: `${sito}guida/${l}/` } } },
        corpo: `<p class="g-dove"><a href="../">${scappa(metti(T.tappaDi, n))}</a></p>
<h1>${scappa(titolo)}</h1>
<p>${scappa(d.stopDescriptions[n][L])}</p>
<a class="g-ascolta" href="../../../?tappa=${n}&amp;lang=${l}">${scappa(T.ascolta)}</a>
<figure class="g-foto"><img src="../../../${foto(n)}" alt="${scappa(titolo)}" width="420" height="420">${credito}</figure>
<h2>${scappa(T.racconto.replace("{narratore}", d.narratore))}</h2>
${paragrafi.map((p) => `<p>${scappa(p)}</p>`).join("\n")}
<nav class="g-altre">${passo(prima, (x) => `‹ ${x}`)}${passo(dopo, (x) => `${x} ›`)}</nav>`,
      });
    });
  }
  // Per l'ascolto senza rete (tp-scarica.js): quanto pesa ogni file e quali file citano la pagina e gli stili
  const stili = readdirSync(uscita).filter((f) => f.endsWith(".css")).flatMap((f) => [...leggi(path.join(uscita, f)).matchAll(/url\((?!["']?(?:data|https?):)["']?([^"')]+)["']?\)/g)].map((m) => m[1]));
  const citati = [...leggi(path.join(uscita, "index.html")).matchAll(/\b(?:src|href)="(?!https?:|#|\/\/|guida\/)([^"]+\.\w+(?:\?[^"]*)?)"/g)].map((m) => m[1]);
  const pesi = Object.fromEntries(fila(uscita).filter((f) => !/\/(guida|tappa|condivisione)\//.test(f)).map((f) => [path.relative(uscita, f), statSync(f).size]));
  scrivi("percorso.json", JSON.stringify({ citati: [...new Set([...citati, ...stili])], pesi }));
  scrivi("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${sito}</loc></url>
${voci.map(([u, alt]) => `<url><loc>${u}</loc>${d.lingue.length > 1 ? alt.map(([c, x]) => `<xhtml:link rel="alternate" hreflang="${c}" href="${x}"/>`).join("") : ""}</url>`).join("\n")}
</urlset>
`);
  return { pagine: voci.length + 1, dati: d };
}
