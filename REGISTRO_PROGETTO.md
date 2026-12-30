# Registro progetto — Calci

## Stato e perimetro

- Stato: prototipo in italiano disponibile in locale e su repo GitHub privata; pronto per revisione con il Comune. Iacopo è stato invitato come collaboratore; l’accettazione è in attesa.
- Obiettivo: ripartire dal sito completo di Vicopisano, mantenendone impianto e interazioni; sostituire identità, tappe, copy, audio e colori di Calci.
- Pubblico previsto: confronto con Pietro e amministrazione comunale. Online su [GitHub Pages](https://travelpodcasting.it/calci/) (deploy automatico a ogni push su `main`); il 03/11/2026 pubblicato il commit `773fce6` con tracciato pedonale e foto, verificato nel browser. Netlify non configurato.
- Lingua: italiano attivo; le altre lingue restano visibili ma non selezionabili.
- Testi: reali sulle sette tappe; lorem ipsum in presentazione e sezioni editoriali generiche.
- Voce narrativa: Padre Bruno, dai materiali di progetto. Mascotte Brunelleschi temporanea per ora, in attesa dei nuovi frame.

## Repository, workspace e pubblicazione

- Master locale: `/Users/pietrobalestri/LocalDev/Travel podcasting/github-sites/Calci`.
- Sito di riferimento: `/Users/pietrobalestri/LocalDev/Travel podcasting/github-sites/Vicopisano`.
- Cartella di origine del DOCX e dei media: `/Users/pietrobalestri/Library/CloudStorage/GoogleDrive-balestripietro@gmail.com/My Drive/Imprendiamo/Travel podcasting/Delivering/Calci/`.
- Repo GitHub: [balestripietro-commits/calci-travel-podcasting](https://github.com/balestripietro-commits/calci-travel-podcasting), privata, branch `main`, creata il 2026-10-19. Il commit iniziale è `4bbde7c`.
- Collaborazione: Pietro ha aggiunto Iacopo Piccaluga e lo ha avvisato di accettare l’invito; stato riportato da Pietro il 2026-10-19, accettazione non ancora confermata. Non pianificare contributi GitHub di Iacopo fino alla conferma dell’accesso.
- Netlify e URL di pubblicazione: non configurati.
- Cartella destinazione del sito: il master locale Calci indicato sopra.

## Decisioni aggiornate al 18/10/2026

| Tema | Decisione | Stato |
|---|---|---|
| Interfaccia | Copiata la struttura e le interazioni del sito completo di Vicopisano; tema colore specifico Calci. | Implementata |
| Palette | Blu scuro/blu, crema e oro; mantenuto il viola Travel Podcasting per numeri e marcatori tappa. | Implementata in `theme-calci.css` |
| Italiano | Avvio sempre in italiano; chips delle altre lingue visibili, ma il click mostra lingua non disponibile. | Implementata |
| Tappe | Sette nomi, coordinate, copioni e testi audio italiani dai materiali Drive caricati da Iacopo. | Implementati |
| Intro/editoriali | Lorem ipsum; mantenere contenuto reale nei blocchi delle tappe. | Implementato |
| Audio | Sette file runtime; intermezzo tra tappe; traccia di chiusura separata dopo la tappa 7, con lo stemma di Calci (dal 25/12/2026). | Implementato |
| Sottotitoli/trascrizioni | Whisper large-v3-turbo con timestamp parola; JSON sincronizzati e SRT. Bozze da revisionare. | Generati |
| Cue labiali | Rhubarb 1.14 fonetico, GHX, per sette tappe, intermezzo e finale. | Generati |
| Mascotte | Riutilizzare temporaneamente Brunelleschi. Sostituzione drop-in con Padre Bruno mantenendo i percorsi. | Provvisoria |
| Immagini | Usare solo le foto locali idonee; riquadro neutro per le altre. | 03/11/2026: foto 1–7 di progetto inserite; foto 6 dal web, diritti da verificare |
| Pubblicazione | Anteprima solo locale; nessun sito esterno pubblicato. | Rispettato |

## Tappe, coordinate e questioni aperte

| # | Nome breve | Coordinate | Stato da conservare |
|---|---|---|---|
| 1 | Certosa Monumentale di Calci | 43.721944, 10.522778 | Indicative nel documento; da validare |
| 2 | Via Roma | 43.724042, 10.517819 | Dal copione approvato, a metà di Via Roma (spostata il 23/12/2026) |
| 3 | Ponte sulla Zambra | 43.725596, 10.513961 | Definitive nel documento; percorso verso la Pieve da controllare |
| 4 | Pieve dei Santi Giovanni ed Ermolao | 43.726188, 10.512938 | Definitive nel documento; Comune da validare |
| 5 | Palazzo Comunale | 43.725750, 10.515601 | Definitive nel documento; Comune da validare |
| 6 | Piazza Garibaldi | 43.725658, 10.515502 | Definitive nel documento; Comune da validare |
| 7 | Monte Serra | 43.725700, 10.515900 | Parco Sandro Pertini proposto; punto e coordinate da confermare |

Tracciato rigenerato il 03/11/2026 con `node scripts/genera-tracciato.mjs` (OSRM foot su OSM): 1.480 m, segue Via Roma tra Certosa e centro; nessun avviso (marker entro 15 m dalla strada). Controllo visivo desktop a zoom 16 e 18 eseguito; prova sul posto e conferma del Comune ancora da fare. Report in `data/tracciato-report.md`. Non presentare i punti 1 e 7 come confermati.

Foto: 2, 5 e 7 di Iacopo (la 5 ritoccata il 24/12/2026 su richiesta del Comune: tolto l’intonaco scrostato in alto). Origine ricostruita il 30/12/2026: la 3 è di Iacopo (ne è abbastanza sicuro); la 1 e la 4 le ha mandate il Comune, autore e permesso da confermare; la 6 è presa da [Terre di Pisa](https://www.terredipisa.it/events/gioco-del-mulino-calci/), che non indica fotografo né licenza: permesso da chiedere. I crediti vanno in `creditiFoto` di `comune.js`. Le immagini in `condivisione/` sono state rifatte lo stesso giorno con le foto attuali: prima contenevano ancora quelle vecchie di Certosa, Via Roma e Pieve. Le foto 1, 2 e 4 sono state sostituite il 23/12/2026 con quelle del copione approvato.

## Audio, trascrizioni e QA

- WAV master e copioni: Drive `Delivering/Calci/Audio Demo/` e `Travel Podcasting Calci.docx`.
- Elaborazione: MP3 runtime, JSON di trascrizione con segmenti e parole, SRT italiani e cue labiali Rhubarb.
- Controlli eseguiti: `node --check app.js`; build `npm run build`; parsing HTML e JSON; tutti i 7 marker rilevati nel browser; audio tappa 1 riprodotto; sottotitoli sincronizzati visibili; lingue diverse da IT non attivabili; viewport 390×844 senza overflow orizzontale.
- Limiti: trascrizioni e cue automatici non revisionati con ascolto completo; non eseguita suite E2E con Playwright; foto 4–6 e coordinate richiedono approvazione.
- Prima del rilascio: revisione editoriale/audio, verifica crediti e diritti, conferma tappe/coordinate con il Comune, controllo con Padre Bruno e maschere finali.

## Nuovi audio con Bruno (23/12/2026)

Sostituiti tutti gli audio italiani (sette tappe, intermezzo, finale) con quelli del copione approvato dal Comune: narratore Bruno, voce ElevenLabs Felice, master WAV su Drive in `GTM/Trattative/Calci/Produzione/Audio/ITALIANO`. Rigenerati trascrizioni, SRT, cue labiali e durate. Il nome Padre Bruno sostituisce «Padre Gherardo» anche nei testi fissi del sito e nell’immagine di condivisione.

## Allineamento all'identità Travel Podcasting (18/11/2026)

Portate da Vicopisano, con la procedura del Playbook di sviluppo (Notion): intestazione e caricamento animati con stemma di Calci, carattere Petrona, forme per nome della tappa (numero sulla mappa e foto), icone del brand, tasti del player equidistanti, trascrizione con filetto oro, livelli di testo, modalità solo audio, comandi del blocco schermo, collezione «Le tue tappe», salto al tocco e saluto della mascotte, controllo link nel deploy. Palette: resta il blu di Calci (i colori dei blocchi nuovi sono token del tema). Non portato: pagine di condivisione per tappa, pacchetti lingua. Da fare: foto 4-6 e icone di blocco schermo definitive, rigenerare le animazioni se cambia il nome.
