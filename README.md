# Travel Podcasting — Calci

> **Dal 29/12/2026 il codice è comune a tutti i siti e si modifica in `vicopisano-travel-podcasting` (vedi `SITO_COMUNE.md` lì).** Qui stanno solo i contenuti di Calci: `sito/`, `comune.js`, `tp-sito.js`, `theme-calci.css`, audio, immagini, modelli 3D. Le pagine si generano con `npm run build`.

Anteprima locale in italiano del sito di Calci, basata sulla struttura e sulle interazioni del sito di Vicopisano. Repo GitHub privata: [calci-travel-podcasting](https://github.com/balestripietro-commits/calci-travel-podcasting). Iacopo è stato aggiunto da Pietro come collaboratore il 2026-10-19; invito in attesa di accettazione. Netlify non è configurato.

## Mascotte 3D

- **Modello**: `assets/mascotte-3d/mascotte.glb` (circa 3 MB, texture comprese), caricato a pagina ferma. Animazioni: attesa, parla (base calma), saluto, indica, esulta, cammina e 19-20 gesti brevi del racconto.
- **Labiale**: `assets/mascotte-3d/voce/` contiene i suoni veri della voce, allineati al testo (14 canali, 30 valori al secondo), per tutte le tracce. Dove il file manca la bocca usa i cue A-H e X di `audio/cues/`.
- **Racconto**: gli stessi file dicono quando fare un gesto (`gesti`, legati a parole precise del copione) e che espressione avere (`umori`). Li legge `copione()` in `mascotte-3d.js`.
- **Stoffa**: sciarpa, cintura, cordone, mantellina e gonna si muovono con molle calcolate nel browser (`STOFFA`).
- **Telefono**: nel lettore con la foto la mascotte è a mezzo busto (`BUSTO`) e sfuma nel fondo insieme alla foto; sulla mappa è intera e più grande, e `liberaSpillo()` tiene in vista lo spillo della tappa in ascolto.
- **Bocca**: non è nel modello, la disegna `assets/mascotte-3d/bocca-disegnata.js` sul viso liscio, seguendo gli stessi suoni. Niente denti.
- **Entrata**: `mascotte-3d-avvio.js` (in cima alla pagina) scarica subito il modello e nasconde l'immagine ferma; `entra()` in `mascotte-3d.js` fa arrivare la mascotte camminando, poi il saluto. Aspetta che splash, scelta della lingua e guida siano chiusi. Se il 3D non è pronto dopo 1,8 secondi compare l'immagine, con la stessa ombra a terra.
- **Lingua dei segni**: il pulsante LIS nella barra in alto e in cima al lettore (solo con il 3D attivo) fa segnare a Padre Bruno tutte le 7 tappe e i passaggi, a mezzo busto, con il segno in corso scritto sopra la testa: in home, sulla mappa e nel lettore. Resta attivo quando cambia tappa; un secondo clic lo spegne. L'orologio è `audio.currentTime` (`segui()` in `mascotte-3d.js`), quindi pausa, salti e velocità restano allineati. Un'animazione per traccia in `assets/mascotte-3d/lis/` (stesso nome del file delle bocche), scaricata solo all'uso; se cambia un MP3 va rifatta la sua. **I segni non sono ancora verificati da persone sorde.** Online sul sito ufficiale dal 29/12/2026 per scelta di Pietro; per togliere il solo pulsante basta non chiamare `pulsantiLis()` in `mascotte-3d.js`.
- **Ripiego**: senza WebGL 2, con movimento ridotto, risparmio dati o 2 GB di memoria o meno restano le nove immagini di `assets/mascotte-mouth/`, fatte con lo stesso modello.
- **Sicurezza**: la CSP ammette `blob:` in `connect-src`, perché le texture stanno dentro il modello.
- Se cambia un MP3 italiano va rigenerato il suo file voce; se non si può, cancellarlo: la mascotte torna ai cue.
- Gli script per rigenerare modello, animazioni e voce stanno nella cartella Drive del progetto.
- **Tornare indietro**: il sito di prima è nel tag `prima-del-3d-2026-12-29`. Per spegnere solo il 3D si tolgono da `index.html` `mascotte-3d-avvio.js` e `mascotte-3d.js`: restano le immagini ferme.
- Clic e tocco sulla mascotte non fanno nulla (scelta del 28/12/2026).

## Stato

- Sette tappe, coordinate, descrizioni e copioni italiani dai materiali di progetto caricati da Iacopo.
- Audio italiano delle tappe, intermezzo tra le tappe e traccia di chiusura dopo la tappa 7, con lo stemma di Calci.
- Le altre lingue restano visibili ma non attivabili; il sito apre sempre in italiano.
- Palette Calci blu, crema e oro; numerazione viola Travel Podcasting.
- Mascotte: monaco certosino giovane (Padre Bruno), creata da Pietro il 24/12/2026; modalità di sostituzione in `SOSTITUZIONE_ASSET.md`.
- Trascrizioni e sottotitoli con il testo del copione approvato (narratore Bruno); cue labiali del 25/12/2026 allineati ai suoni del copione.
- Labiale del 25 dicembre 2026: i cue italiani non vengono più da Rhubarb ma dall’allineamento dei fonemi del copione all’audio (Montreal Forced Aligner, modello italian_cv 2.0), con le stesse forme A-H e X. Rhubarb riconosce i suoni con un modello inglese e lasciava la bocca chiusa sul 16% dei momenti di voce piena (Vicopisano 12%); ora è il 7%. L’anticipo è già nei cue, quindi `MASCOT_LIP_SYNC_LEAD_SECONDS` resta 0.
- Controllo del 29 ottobre 2026 sugli MP3 italiani: i tempi dei sottotitoli coincidono con le parole pronunciate (scarto mediano 0,02 s su tutte le tracce). I cue Rhubarb sono già centrati sul parlato (la bocca si apre circa 70 ms prima della voce e si chiude circa 60 ms dopo, su 185 attacchi di frase), quindi l'anticipo aggiuntivo del sito (`MASCOT_LIP_SYNC_LEAD_SECONDS`) è stato portato da 80 a 0 ms.
- Foto (30/12/2026): 2, 3, 5 e 7 sono di Iacopo; 1 e 4 vengono dal Comune, autore e permesso da confermare; 6 viene da Terre di Pisa, permesso da chiedere. Crediti in `creditiFoto` di `comune.js`. Stato in `data/tappe.json`.
- Tracciato pedonale generato con `node scripts/genera-tracciato.mjs` sulle strade OSM (report in `data/tracciato-report.md`); coordinate 1 e 7 indicative, percorso da confermare con il Comune.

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
