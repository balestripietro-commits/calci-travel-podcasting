# Travel Podcasting — Calci

Anteprima locale in italiano del sito di Calci, basata sulla struttura e sulle interazioni del sito di Vicopisano. Repo GitHub privata: [calci-travel-podcasting](https://github.com/balestripietro-commits/calci-travel-podcasting). Iacopo è stato aggiunto da Pietro come collaboratore il 2026-10-19; invito in attesa di accettazione. Netlify non è configurato.

## Stato

- Sette tappe, coordinate, descrizioni e copioni italiani dai materiali di progetto caricati da Iacopo.
- Audio italiano delle tappe, intermezzo e audio finale accodato all’audio della tappa 7.
- Le altre lingue restano visibili ma non attivabili; il sito apre sempre in italiano.
- Palette Calci blu, crema e oro; numerazione viola Travel Podcasting.
- Mascotte: monaco certosino giovane (Padre Bruno), creata da Pietro il 24/12/2026; modalità di sostituzione in `SOSTITUZIONE_ASSET.md`.
- Trascrizioni e sottotitoli con il testo del copione approvato (narratore Bruno); cue labiali rigenerati con Rhubarb il 23/12/2026.
- Controllo del 23 dicembre 2026 sui nuovi audio: la bocca si apre circa 40 ms prima della voce (mediana su 259 attacchi di frase), quindi `MASCOT_LIP_SYNC_LEAD_SECONDS` resta 0.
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
