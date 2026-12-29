// I dati del Comune per le prove: gli stessi file in ogni sito, senza nomi o numeri scritti a mano.
import { readFileSync } from "node:fs";
import { datiSito } from "../../scripts/genera.mjs";

const dati = datiSito();
export const { slug, nome, lingue, tappe, coordinate } = dati;
export const attive = (codici) => codici.filter((l) => lingue.includes(l));
export const numeri = tappe.map((t) => t.numero);
export const titolo = (n) => dati.stopTitles[n]?.IT || tappe[n - 1].titolo;
export const foto = (n) => dati.STOP_ARTWORKS[n].split("?")[0];
export const audio = (n) => tappe[n - 1].fileAudio.split("?")[0];
export const chiusura = dati.intermezziItaliani.final || null;
/** La tappa con il titolo più lungo: quella che mette alla prova gli spazi stretti. */
export const titoloLungo = numeri.reduce((a, b) => (titolo(b).length > titolo(a).length ? b : a));
/** Un momento della prima tappa in cui la bocca resta sulla forma "C" abbastanza a lungo da vederla. */
export const boccaC = (() => {
  const { mouthCues } = JSON.parse(readFileSync(audio(1).replace("audio/it/", "audio/cues/").replace(".mp3", ".json"), "utf8"));
  const lunga = mouthCues.filter((c) => c.value === "C").reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));
  return lunga.start + 0.02;
})();
