# Asset e fonti — Calci

| Asset | Fonte | Uso e stato |
|---|---|---|
| `logo_calci.png`, `assets/stemma-calci.png` | Stemma incorporato in `Delivering/Calci/Travel Podcasting Calci.docx` su Drive | Identità della demo; colori derivati come tema di lavoro, non palette ufficiale del Comune. |
| `assets/stops/tappa-01-certosa.jpg` | Immagine nel DOCX; attribuzione Sailko / Wikimedia Commons, CC BY-SA 3.0 | Tappa 1; mantenere l’attribuzione già registrata nel dato sorgente. |
| `assets/stops/tappa-04-pieve.png` | Foto incorporata nel DOCX | Tappa 4; presente watermark, credito e diritti da verificare. |
| `assets/stops/tappa-05-palazzo-comunale.png` | Foto incorporata nel DOCX | Tappa 5; credito e diritti da verificare. |
| `assets/stops/tappa-06-gioco-del-mulino.png` | Foto incorporata nel DOCX; segnalata dall’utente come immagine errata per Piazza Garibaldi | Conservata come sorgente ma esclusa dal sito finché non arriva una foto corretta; credito e diritti da verificare. |
| Tappe 2, 3 e 7 | Nessuna immagine idonea selezionata | Riquadro neutro; non usare gli screenshot di Google Street View né il segnaposto illustrato del Monte Serra. |
| `mascotte_calci.webp`, `assets/mascotte-mouth/mascotte_*.webp` | Monaco certosino giovane e senza barba (Padre Bruno), creato da Pietro con ChatGPT; frame delle bocche dal rig Rhubarb corretto il 25/12/2026 (posizione e scala della bocca) (originali in Drive: GTM/Trattative/Calci/Mascotte - Calci) | Approvata da Pietro il 24/12/2026; percorsi stabili in `SOSTITUZIONE_ASSET.md`. |
| `assets/mascotte-3d/`, `mascotte-3d.js` | Modello 3D di Padre Bruno generato con Tripo H3.5 (fal.ai) dalle tavole di Pietro e rifinito in Blender; libreria three.js r180 (MIT); labiale ricavato con LAM Audio2Expression (Apache 2.0), modello non distribuito nel sito | Abito tutto bianco, come i certosini professi |
| `audio/it/*.mp3` | MP3 mono 96 kbps dai master WAV ElevenLabs in `GTM/Trattative/Calci/Produzione/Audio/ITALIANO` (dicembre 2026) | Runtime italiano. Il master WAV rimane su Drive. La traccia di chiusura (`final_outro.mp3`) è separata e parte dopo la tappa 7. |
| `audio/transcripts/`, `audio/subtitles/` | Copione approvato, allineato all’audio con tempi per parola (Parakeet TDT 0.6B v3) | Testo definitivo italiano temporizzato. |
| `audio/cues/` | Fonemi del copione allineati all’audio (Montreal Forced Aligner), forme A-H e X di Rhubarb | Cue delle sette tappe, intermezzo e finale; controllare sincronizzazione dopo la sostituzione delle maschere o dell’audio. |

## Fonti consultate

- Tappe e copioni: `/Users/pietrobalestri/Library/CloudStorage/GoogleDrive-balestripietro@gmail.com/My Drive/Imprendiamo/Travel podcasting/Delivering/Calci/Travel Podcasting Calci.docx`.
- Audio consegnato da Iacopo: `/Users/pietrobalestri/Library/CloudStorage/GoogleDrive-balestripietro@gmail.com/My Drive/Imprendiamo/Travel podcasting/Delivering/Calci/Audio Demo/`.
- Prototipo di partenza e interazioni: `/Users/pietrobalestri/LocalDev/Travel podcasting/github-sites/Vicopisano/`.
- Coordinate, testi, immagine, diritti e stato dei materiali sono nel file `data/tappe.json`.

## Palette demo

Blu scuro `#0d4f7b`, blu `#1478b8`, oro `#ddb34b`, avorio `#f7f5ef`; numero identificativo delle tappe in viola Travel Podcasting `#7d4fe0`. Non è una palette ufficiale del Comune.

## Font icone

`assets/fonts/icone-sito.woff2` è Material Symbols Rounded (Google, licenza Apache 2.0) ridotto alle sole icone usate dal sito. Se si aggiunge un'icona nuova va rigenerato, altrimenti al suo posto compare il nome in lettere.

## Lingua dei segni

Forme delle mani e movimenti sono ricostruiti a mano. Consultati solo come riferimento: l'alfabeto LIS registrato in `ZurichNLP/spoken-to-signed-translation` (repository MIT; l'origine delle registrazioni è da chiarire) e le voci LIS dei dizionari online SignSuisse (Federazione svizzera dei sordi, variante della Svizzera italiana) e Spread the Sign. Nel sito non ci sono né video, né immagini, né registrazioni di quelle fonti. L'ordine dei segni è una sintesi del racconto, non una traduzione professionale. Prima di un uso ufficiale servono la revisione di persone sorde o di un interprete LIS e un chiarimento sulle fonti.
