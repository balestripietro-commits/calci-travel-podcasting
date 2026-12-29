// Fotografa la mappa attorno al percorso: è l'immagine che resta sotto le tessere quando OpenStreetMap non risponde o manca la rete.
// Da rilanciare solo se cambia il percorso (scarica una settantina di tessere, come una visita al sito):
//   npm run build && node scripts/genera-riserva-mappa.mjs [zoom]      (17 = percorsi lunghi, 18 = borghi raccolti)
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const zoom = Number(process.argv[2] || 17);
const [largo, alto] = [2200, 1900];
const porta = 8130 + (zoom % 10);
const server = spawn("node", ["dev-server.mjs", String(porta)], { env: { ...process.env, E2E_STATIC_ROOT: "dist" } });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || "chrome" });
try {
  await new Promise((r) => setTimeout(r, 600));
  const pagina = await browser.newPage({ viewport: { width: largo, height: alto } });
  await pagina.goto(`http://127.0.0.1:${porta}/?lang=it`);
  await pagina.waitForFunction(() => typeof routeBounds !== "undefined" && routeBounds?.isValid?.());
  const limiti = await pagina.evaluate(async ([z, w, h]) => {
    const centro = routeBounds.getCenter();
    document.body.innerHTML = `<div id="foto" style="position:fixed;inset:0;width:${w}px;height:${h}px;z-index:99999"></div>`;
    const m = L.map("foto", { zoomControl: false, attributionControl: false, zoomAnimation: false, fadeAnimation: false }).setView(centro, z);
    await new Promise((ok) => L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).on("load", ok).addTo(m));
    const b = m.getBounds();
    return [[b.getSouth(), b.getWest()], [b.getNorth(), b.getEast()]].map((p) => p.map((x) => Number(x.toFixed(7))));
  }, [zoom, largo, alto]);
  const immagine = await sharp(await pagina.screenshot()).webp({ quality: 58, effort: 6 }).toBuffer();
  mkdirSync("assets/mappa", { recursive: true });
  writeFileSync("assets/mappa/riserva.webp", immagine);
  const riga = `const mappaDiRiserva = { file: "assets/mappa/riserva.webp", limiti: ${JSON.stringify(limiti)} };`;
  const testo = readFileSync("comune.js", "utf8");
  const nuova = /^const mappaDiRiserva = .*$/m.test(testo) ? testo.replace(/^const mappaDiRiserva = .*$/m, riga) : `${testo.trimEnd()}\n\n// Mappa ferma sotto le tessere: la crea scripts/genera-riserva-mappa.mjs. Dati © OpenStreetMap.\n${riga}\n`;
  writeFileSync("comune.js", nuova);
  console.log(`${(immagine.length / 1024).toFixed(0)} KB, limiti ${JSON.stringify(limiti)}`);
} finally {
  await browser.close();
  server.kill();
}
