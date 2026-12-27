# Travel Podcasting — Calci

Anteprima locale in italiano del sito di Calci, basata sulla struttura e sulle interazioni del sito di Vicopisano. Repo GitHub privata: [calci-travel-podcasting](https://github.com/balestripietro-commits/calci-travel-podcasting). Iacopo è stato aggiunto da Pietro come collaboratore il 2026-10-19; invito in attesa di accettazione. Netlify non è configurato.

## Stato

- Sette tappe, coordinate, descrizioni e copioni italiani dai materiali di progetto caricati da Iacopo.
- Audio italiano delle tappe, intermezzo tra le tappe e traccia di chiusura dopo la tappa 7, con lo stemma di Calci.
- Le altre lingue restano visibili ma non attivabili; il sito apre sempre in italiano.
- Palette Calci blu, crema e oro; numerazione viola Travel Podcasting.
- Mascotte: monaco certosino giovane (Padre Bruno), creata da Pietro il 24/12/2026; modalità di sostituzione in `SOSTITUZIONE_ASSET.md`.
- Trascrizioni e sottotitoli con il testo del copione approvato (narratore Bruno); cue labiali del 25/12/2026 allineati ai suoni del copione.
- Labiale del 25 dicembre 2026: i cue italiani non vengono più da Rhubarb ma dall’allineamento dei fonemi del copione all’audio (Montreal Forced Aligner, modello italian_cv 2.0), con le stesse forme A-H e X. Rhubarb riconosce i suoni con un modello inglese e lasciava la bocca chiusa sul 16% dei momenti di voce piena (Vicopisano 12%); ora è il 7%. L’anticipo è già nei cue, quindi `MASCOT_LIP_SYNC_LEAD_SECONDS` resta 0.
- Controllo del 29 ottobre 2026 sugli MP3 italiani: i tempi dei sottotitoli coincidono con le parole pronunciate (scarto mediano 0,02 s su tutte le tracce). I cue Rhubarb sono già centrati sul parlato (la bocca si apre circa 70 ms prima della voce e si chiude circa 60 ms dopo, su 185 attacchi di frase), quindi l'anticipo aggiuntivo del sito (`MASCOT_LIP_SYNC_LEAD_SECONDS`) è stato portato da 80 a 0 ms.
- Foto: 2, 5 e 7 sono di Iacopo; per 1, 3, 4 e 6 autore e autorizzazione sono da verificare. Stato in `data/tappe.json`.
- Tracciato pedonale generato con `npm run tracciato` sulle strade OSM (report in `data/tracciato-report.md`); coordinate 1 e 7 indicative, percorso da confermare con il Comune.

## Avvio locale

```sh
npm run dev
```

Per preparare i file statici: `npm run build`.

## Riferimenti

- `data/tappe.json`: dati, copioni, coordinate e registro fonti/immagini.
- `audio/transcripts/`: trascrizioni italiane sincronizzate.
- `audio/subtitles/`: sottotitoli in formato SRT.
- `audio/cues/`: Rhubarb JSON per le forme della bocca.
- `SOSTITUZIONE_ASSET.md`: sostituzione di audio, immagini e maschere.

Prototipo locale non pubblicato.

## Mascotte 3D

- Dal 27/12/2026 Padre Bruno è un modello 3D animato. `mascotte-3d.js` lo disegna sopra le immagini della mascotte (home, mappa, player) e ne segue gli stati leggendo le classi e gli attributi già scritti da `app.js`, che non cambia.
- Gesti: attesa, saluto, parla, indica, cammina (intermezzi), esulta (fine traccia e tocchi).
- Labiale: per le tracce italiane usa le curve in `assets/mascotte-3d/voce/<traccia>.json` (sette canali a 30 valori al secondo). Nascono da LAM Audio2Expression più i cue di `audio/cues/`, che garantiscono le chiusure di P, B e M. Dove la curva manca, usa i soli cue A-H e X.
- Ripiego: senza WebGL 2, con movimento ridotto, risparmio dati o 2 GB di memoria o meno restano le nove immagini di `assets/mascotte-mouth/`, rifatte con lo stesso modello.
- Il modello si carica dopo la pagina, a riposo del browser. Per spegnerlo basta togliere da `index.html` la riga `mascotte-3d.js`.
- Se cambia un MP3 italiano va rigenerata anche la sua curva; se non si può, cancellare il JSON: la mascotte torna ai cue.
