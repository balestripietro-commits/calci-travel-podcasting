/* Ascolto senza rete. Risponde solo per questo sito (la sua cartella) e solo dopo una visita da telefono.
   - tp:<cartella>:percorso  i file scaricati con il pulsante «Scarica» (li mette tp-scarica.js)
   - tp:<cartella>:modelli   la mascotte 3D già vista, così alla visita dopo non si riscarica
   Con la rete, le pagine arrivano sempre dal sito: un aggiornamento si vede subito. */
const RADICE = new URL("./", self.location).pathname;
const PERCORSO = `tp:${RADICE}:percorso`;
const MODELLI = `tp:${RADICE}:modelli`;
const ATTESA = 4000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/* Cerca senza aprire: aprire una cassa eliminata la ricreerebbe vuota. */
const trova = (cassa, url, opzioni) => caches.match(url, { ...opzioni, cacheName: cassa }).catch(() => undefined);

/* Safari chiede l'audio a pezzi (Range): dal file intero si ritaglia quello richiesto. */
async function rispondi(richiesta, risposta) {
  const chiesto = /^bytes=(\d*)-(\d*)$/.exec(richiesta.headers.get("range") || "");
  if (!chiesto) return risposta;
  const file = await risposta.blob();
  const da = chiesto[1] ? Number(chiesto[1]) : Math.max(0, file.size - Number(chiesto[2]));
  const a = chiesto[1] && chiesto[2] ? Math.min(Number(chiesto[2]), file.size - 1) : file.size - 1;
  if (da > a) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
  return new Response(file.slice(da, a + 1), {
    status: 206,
    headers: {
      "Content-Type": risposta.headers.get("Content-Type") || "application/octet-stream",
      "Content-Length": String(a - da + 1),
      "Content-Range": `bytes ${da}-${a}/${file.size}`,
      "Accept-Ranges": "bytes",
    },
  });
}

async function pagina(richiesta) {
  const url = new URL(richiesta.url);
  const dove = url.pathname.slice(RADICE.length);
  const casa = await trova(PERCORSO, RADICE);
  if (!casa) return fetch(richiesta);
  /* Con poco campo non si aspetta all'infinito: dopo qualche secondo si apre la copia scaricata. */
  const rete = await Promise.race([fetch(richiesta).catch(() => null), new Promise((ok) => setTimeout(ok, ATTESA, null))]);
  if (rete && rete.status < 500) return rete;
  if (dove === "" || dove === "index.html") return casa;
  const tappa = /^tappa\/(\d+)\/?(?:index\.html)?$/.exec(dove);
  const lingua = url.searchParams.get("lang");
  const domanda = new URLSearchParams({ ...(tappa && { tappa: tappa[1] }), ...(lingua && { lang: lingua }) });
  return Response.redirect(`${RADICE}?${domanda}`, 302);
}

async function risorsa(evento) {
  const richiesta = evento.request;
  const indirizzo = new URL(richiesta.url);
  indirizzo.searchParams.delete("copia"); // traccia riaperta da tp-scarica.js
  const salvata = (await trova(PERCORSO, indirizzo.href)) || (await trova(MODELLI, indirizzo.href));
  if (salvata) return rispondi(richiesta, salvata);
  try {
    const risposta = await fetch(richiesta);
    const { pathname, search } = new URL(richiesta.url);
    if (risposta.status === 200 && search && /\/assets\/mascotte-3d\/(?!voce\/|lis\/|is\/|telefono\/l?is\/)/.test(pathname)) {
      const copia = risposta.clone();
      evento.waitUntil(
        (async () => {
          const modelli = await caches.open(MODELLI);
          for (const vecchia of await modelli.keys()) if (new URL(vecchia.url).pathname === pathname) await modelli.delete(vecchia);
          await modelli.put(richiesta.url, copia);
        })().catch(() => {}), // telefono pieno: pazienza, la prossima volta si riscarica
      );
    }
    return risposta;
  } catch (errore) {
    const simile = await trova(PERCORSO, richiesta.url, { ignoreSearch: true });
    if (simile) return rispondi(richiesta, simile);
    throw errore;
  }
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(RADICE) || url.pathname.endsWith("/percorso.json")) return;
  e.respondWith(e.request.mode === "navigate" ? pagina(e.request) : risorsa(e));
});
