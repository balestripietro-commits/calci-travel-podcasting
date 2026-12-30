// Dati del comune: tappe, descrizioni, percorso e telecamere della mappa.
// Const globali condivise con app.js, caricato dopo.
const tappe = [
  {
    "numero": 1,
    "titolo": "Certosa Monumentale di Calci",
    "latitudine": 43.721944,
    "longitudine": 10.522778,
    "fileAudio": "audio/it/01_certosa_calci.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/01_certosa_calci.mp3",
        "audioDisponibile": true,
        "trascrizione": "Benvenuti alla Certosa di Calci. Io sono Bruno e, come forse avrete intuito dall’abito, sono un monaco certosino. Questa, da sempre, è casa mia. Prima di raccontarvi cosa c’è all’interno, date un’occhiata al complesso davanti a voi. La Certosa ha quasi due volti. La facciata più bassa era quella dei luoghi aperti anche a chi viveva nella valle: la farmacia, il parlatorio, la cappella. Oltre la corte si alza invece la facciata della chiesa, rivestita di marmo bianco. Da qui si capisce già che la Certosa non era separata completamente da Calci: c’erano spazi per il silenzio dei monaci e altri in cui il monastero incontrava il paese. La Certosa fu fondata nel Trecento. Da allora è cresciuta, si è trasformata, ha accolto generazioni di monaci. Dietro questa facciata ci sono chiostri, cappelle, celle, un refettorio. Luoghi costruiti per una vita scandita dalla preghiera, dal lavoro e dal silenzio. Sul silenzio, vi assicuro, siamo piuttosto preparati. Nel chiostro grande si affacciavano quindici celle. Una si può visitare: se entrate, potrete vedere da vicino com’era organizzata quella parte della vita certosina. Il refettorio racconta invece il momento della vita comune. Sono ambienti diversi, e visitarli aiuta a capire meglio una giornata qui dentro di quanto possa fare una semplice occhiata alla facciata. Oggi la Certosa ospita due musei, di cui vado molto fiero. Nel Museo Nazionale della Certosa Monumentale potete visitare gli ambienti della nostra vita di monaci e ammirare le opere che abbiamo custodito. C’è anche la Bibbia di Calci: quattro volumi miniati nel 1168. Pensate a quante mani sono servite per scrivere e decorare quelle pagine. Il Museo di Storia Naturale dell’Università di Pisa occupa invece parte degli antichi spazi di lavoro del monastero. Vi aspettano fossili, minerali, animali, la Galleria dei Cetacei e un grande acquario d’acqua dolce. Pensate: la galleria dove oggi sono esposti gli scheletri delle balene era un fienile aperto, usato per far essiccare il raccolto. È una trasformazione che mi sorprende ogni volta che la racconto. Se non ci siete ancora entrati, vi consiglio di tornarci: sarebbe un peccato lasciare Calci senza aver visto cosa c’è oltre queste mura. Io qui, però, ho già visto tutto. O almeno… tutto quello che si può vedere dentro queste mura. Calci la conosco attraverso i libri: ne ho studiato i luoghi, le storie, le persone. Ma non l’ho mai vista da vicino, camminandoci in mezzo. Oggi voglio fare un passo oltre queste mura. Ho deciso di uscire e, già che ci siete, potreste venire con me."
      }
    ],
    "durata": "",
    "descrizione": "Benvenuti alla Certosa di Calci. Io sono Bruno e, come forse avrete intuito dall’abito, sono un monaco certosino. Questa, da sempre, è casa mia. Prima di raccontarvi cosa c’è all’interno, date un’occhiata al complesso davanti a voi. La…"
  },
  {
    "numero": 2,
    "titolo": "Via Roma",
    "latitudine": 43.724042,
    "longitudine": 10.517819,
    "fileAudio": "audio/it/02_via_roma.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/02_via_roma.mp3",
        "audioDisponibile": true,
        "trascrizione": "Questa è Via Roma, una delle strade più importanti del paese. Attraversa il centro di Calci e collega la Certosa alla Pieve, che incontreremo più avanti. Io, finora, l’avevo percorsa soltanto sulle mappe. Fermiamoci un momento. Voltatevi e guardate il profilo dei monti. Cercate quella cima che sporge dal crinale. La vedete? È la Verruca. Si chiama così proprio per la sua forma: quella sporgenza ricorda una verruca. Il nome non sarà poetico, ma è facile da ricordare. Forse a occhio nudo non si vede, ma sulla sommità si trova una fortezza. Da lassù si poteva controllare la pianura, la valle dell’Arno e le vie d’accesso a Pisa. Per la Repubblica pisana era un punto di osservazione e di difesa così importante da essere chiamato l’occhio dei Pisani. Questa rocca ha una storia molto più lunga della mia Certosa: compare già in un documento del 996. Nei secoli successivi fu contesa nelle guerre tra Pisa e Firenze. Se osservate di nuovo la cima, pensate alla differenza tra il nostro sguardo e quello di chi doveva difenderla. Per noi è un profilo nel paesaggio; da lassù la vista sulla pianura aveva un valore strategico. Sul versante che conduce verso la Verruca si trova anche il Convento di Sant’Agostino di Nicosia. Il nome viene da lontano: Ugo da Fagiano, già vescovo di Nicosia a Cipro, ne promosse la fondazione nel 1264. Una città del Mediterraneo ha lasciato così il proprio nome su un luogo di questa valle. E nei pressi del convento si trovano ancora tracce dei punti in cui si estraeva la pietra per le macine dei mulini e dei frantoi. Siamo partiti guardando una fortezza, e siamo già arrivati alle macine: Calci ha questo modo di collegare storie che sembrano lontane. Noi oggi non saliremo fin lassù. Se vi piace camminare, però, i sentieri sui versanti della Verruca meritano un’escursione a parte. A me piacerebbe farla un giorno e fermarmi in alto per una pausa di silenzio. Immagino che guardare la valle da lassù aiuti a trovare un po’ di pace. Per ora continuiamo lungo Via Roma. Fra poco ci fermeremo su un ponte: lì incontreremo qualcosa che ha avuto un ruolo altrettanto importante nella storia di Calci, ma che scorre molto più in basso."
      }
    ],
    "durata": "",
    "descrizione": "Questa è Via Roma, una delle strade più importanti del paese. Attraversa il centro di Calci e collega la Certosa alla Pieve, che incontreremo più avanti. Io, finora, l’avevo percorsa soltanto sulle mappe. Fermiamoci un momento. Voltatevi e…"
  },
  {
    "numero": 3,
    "titolo": "Ponte sulla Zambra",
    "latitudine": 43.725596,
    "longitudine": 10.513961,
    "fileAudio": "audio/it/03_ponte_zambra.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/03_ponte_zambra.mp3",
        "audioDisponibile": true,
        "trascrizione": "Fermiamoci sul ponte. Guardate l’acqua sotto di noi. Questa è una delle Zambre, i torrenti che attraversano il territorio di Calci. I due corsi principali sono la Zambra di Castelmaggiore e la Zambra di Montemagno. Più a valle le loro acque si uniscono e raggiungono l’Arno. Nei libri che ho letto su Calci, l’acqua tornava continuamente. E non perché si limitasse ad attraversare la valle: per secoli lavorava. E lavorava parecchio. I calcesani la raccoglievano e la guidavano in canali costruiti apposta. Uno di questi era chiamato Aldio: portava l’acqua alle ruote dei mulini e dei frantoi. L’acqua scendeva, la ruota girava, le macine trasformavano il grano in farina. Altrove si lavoravano le olive. Poi l’acqua riprendeva il suo corso e poteva mettere in moto un’altra ruota, più a valle. Provate un secondo a pensare a questa strada quando quei luoghi erano ancora al lavoro. Al rumore del torrente si aggiungevano quello delle ruote, delle macine, delle persone che entravano e uscivano dagli opifici. A metà Ottocento, in appena cinque chilometri, il sistema dell’Aldio alimentava 124 opifici idraulici. Capite perché Calci era conosciuta come il paese dei cento mulini? E oggi? Dove sono finiti tutti quei mulini? Perché, guardandoci intorno, non ne vediamo cento? Molti edifici sono cambiati; altri non esistono più. Qualcuno, però, conserva ancora le tracce di quel lavoro. Il Mulino Gangalandi, verso Castelmaggiore, è documentato almeno dal 1521 e rimase in attività fino al 1949. All’interno si conservano macine e ingranaggi. Non fa parte della nostra passeggiata, ma si può visitare su prenotazione. Tra una liturgia delle ore e l’altra, prima o poi, vorrei andarci anch’io. E se vi state chiedendo che fine abbia fatto, per i calcesani, quella storia di mugnai e macine… tenete la domanda. Più avanti vi porterò in una piazza dove non l’hanno dimenticata affatto. Vedrete. Adesso raggiungiamo la Pieve. Ne ho letto moltissimo e, lo ammetto, sono curioso di vederla da vicino."
      }
    ],
    "durata": "",
    "descrizione": "Fermiamoci sul ponte. Guardate l’acqua sotto di noi. Questa è una delle Zambre, i torrenti che attraversano il territorio di Calci. I due corsi principali sono la Zambra di Castelmaggiore e la Zambra di Montemagno. Più a valle le loro acque…"
  },
  {
    "numero": 4,
    "titolo": "Pieve dei Santi Giovanni ed Ermolao",
    "latitudine": 43.726188,
    "longitudine": 10.512938,
    "fileAudio": "audio/it/04_pieve.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/04_pieve.mp3",
        "audioDisponibile": true,
        "trascrizione": "La Pieve. Devo ammettere che questo è uno dei luoghi che aspettavo di vedere più degli altri. Ne ho letto la storia, studiato le forme, incontrato il suo nome in più di un documento. E ora, finalmente, è qui davanti a me. E poi c’è un dettaglio che, da certosino, devo riconoscere. Mi costa un po’ dirlo, ma… la Pieve dei Santi Giovanni ed Ermolao è più antica della mia amata Certosa. Quando la Certosa ancora non esisteva, qui si pregava già da secoli. La Pieve risale alla fine dell’XI secolo. Guardate la facciata: le pietre di colori diversi, gli archetti, le forme che richiamano il romanico pisano. Calci era legata a Pisa, ma questa chiesa aveva soprattutto un compito vicino alla vita della valle. Era il punto di riferimento religioso di tutto il territorio circostante. Non era soltanto la chiesa del centro. Da qui dipendevano chiese più piccole sparse nel territorio; qui arrivavano persone che abitavano in nuclei distinti della valle. Il legame con Pisa andava anche oltre l’architettura. Dai boschi di questi monti proveniva legname destinato ai cantieri navali pisani. Alcune delle navi che prendevano il mare cominciavano, almeno in parte, proprio con alberi cresciuti quassù. La parola pieve ci dà un altro indizio sul ruolo della chiesa. Qui si amministrava il battesimo. Se potete entrare, cercate il fonte battesimale nella navata sinistra: è ricavato da un grande blocco di pietra e sul davanti mostra il Battesimo di Gesù. Pensate a quanti secoli sono passati da quando fu realizzato. Le persone, le case e le strade attorno alla Pieve sono cambiate; quel fonte è ancora qui. Qui sono custodite anche le reliquie di Sant’Ermolao, patrono di Calci. Giunsero nella Pieve all’inizio del XII secolo e il suo culto è rimasto vivo nella valle. Un tempo, per la sua festa, i contadini portavano a benedire i prodotti della terra e l’olio. È una di quelle storie in cui la vita religiosa e quella quotidiana del paese si incontrano. Prima di andar via, vi lascio un dettaglio. Nella Pieve c’era un tempo un pulpito di legno, demolito nel 1954. Fra le sue decorazioni comparivano tre piedi calzati. Non cercatelo all’interno: non c’è più. Ricordate soltanto quei tre calzari; ci serviranno più avanti. Alla prossima tappa proveremo a rispondere a una domanda apparentemente semplicissima: perché Calci si chiama Calci? Vi anticipo soltanto una cosa: la risposta è molto meno semplice della domanda."
      }
    ],
    "durata": "",
    "descrizione": "La Pieve. Devo ammettere che questo è uno dei luoghi che aspettavo di vedere più degli altri. Ne ho letto la storia, studiato le forme, incontrato il suo nome in più di un documento. E ora, finalmente, è qui davanti a me. E poi c’è un…"
  },
  {
    "numero": 5,
    "titolo": "Palazzo Comunale",
    "latitudine": 43.72575,
    "longitudine": 10.515601,
    "fileAudio": "audio/it/05_palazzo_comunale.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/05_palazzo_comunale.mp3",
        "audioDisponibile": true,
        "trascrizione": "Siamo davanti al Palazzo Comunale. Alzate lo sguardo verso lo stemma sulla facciata. I tre piedi calzati di cui vi ho parlato alla Pieve sono qui. Quando si dovette scegliere un simbolo per il Comune, i calcesani ripresero proprio quell’immagine. La proposta suscitò anche obiezioni: Bonaini e Passerini, consultati sulla scelta dello stemma, non ne erano convinti. Alla fine, però, i tre calzari rimasero. È una scelta che suscita subito una domanda: che rapporto hanno quei calzari con il nome Calci? Qui il latino dovrebbe venirmi in aiuto. Calceus significa “calzare” e, secondo una delle interpretazioni tramandate, il nome del paese sarebbe legato a calzature prodotte per i soldati romani. Il Comune ricorda anche un’altra ipotesi, che guarda ai Calcidesi, arrivati dalla città greca di Calcide. Tre calzari nello stemma e una parola latina che significa “calzare”: lo so, sembrerebbe una soluzione perfetta. Quando l’ho letta per la prima volta, ho pensato anch’io di aver trovato la risposta. Poi ho incontrato le altre interpretazioni. Mi piacerebbe aprire uno dei miei libri e trovarci una risposta definitiva, ma le origini di un nome antico non sono sempre così semplici. Possiamo raccontare queste interpretazioni per quello che sono: modi diversi in cui, nel tempo, si è provato a spiegare Calci. E dunque, qual è la risposta giusta? Non lo so. Sì, lo ammetto: Padre Bruno, monaco certosino e conoscitore del latino, non sa darvi una risposta precisa. C’è poi una frase latina legata al Comune che voglio condividere con voi: “Viret semperque virebit”. Significa “Verdeggia, e sempre verdeggerà”. Tenetela a mente. Quando guarderemo il Monte Serra, quelle parole avranno un peso diverso. Per adesso restiamo qui, in Piazza Garibaldi. Abbiamo guardato il Palazzo; ora facciamo qualche passo indietro e guardiamo la piazza."
      }
    ],
    "durata": "",
    "descrizione": "Siamo davanti al Palazzo Comunale. Alzate lo sguardo verso lo stemma sulla facciata. I tre piedi calzati di cui vi ho parlato alla Pieve sono qui. Quando si dovette scegliere un simbolo per il Comune, i calcesani ripresero proprio…"
  },
  {
    "numero": 6,
    "titolo": "Piazza Garibaldi",
    "latitudine": 43.725658,
    "longitudine": 10.515502,
    "fileAudio": "audio/it/06_piazza_garibaldi.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/06_piazza_garibaldi.mp3",
        "audioDisponibile": true,
        "trascrizione": "I mulini di un tempo quasi non si vedono più, ma il paese non ha dimenticato le proprie origini. Sul ponte vi ho raccontato dell’acqua portata alle ruote, delle macine e delle persone che ci lavoravano. Qui, durante il Gioco del Mulino, le macine tornano al centro della vita di Calci. La sfida nasce nel 1982, si tiene ogni anno a settembre e richiama anche un altro legame con Pisa: la partecipazione dei calcesani al Gioco del Ponte. A Pisa la sfida si svolge sul ponte; qui si è scelto qualcosa che appartenesse alla storia della valle. Le macine, naturalmente. A sfidarsi sono gli otto rioni di Calci: Castelmaggiore–Tre Colli, Pontegrande, Castello, Pieve, Gabella, Corte, Nicosia e Montemagno–San Lorenzo. Sono nomi di luoghi della valle; alcuni sono ben oltre la passeggiata che abbiamo fatto oggi. Per il gioco, però, si ritrovano tutti in questa piazza. Per un giorno non sono soltanto parti dello stesso paese: diventano avversari. Ogni rione schiera tre mugnai. Alle macine di pietra verrucana vengono fissate lunghe stanghe. Due squadre si affrontano spingendo in direzioni opposte: una riesce ad avanzare, l’altra è costretta ad arretrare. Quando una squadra cede, arriva uno spruzzo di farina a segnare la sconfitta. Ai vincitori va la Fama Alata: un trofeo che raffigura la Fama, figura alata scelta come insegna della Compagnia di Calci al Gioco del Ponte. Adesso sì che posso rispondere alla domanda lasciata in sospeso sul ponte. Le macine non producono più farina, ma i calcesani hanno trovato un modo per riportarle in piazza, insieme ai nomi dei rioni e alla rivalità fra le squadre. Una tradizione nata dal lavoro è diventata una festa che coinvolge tutto il paese. Quando c’è il gioco, questa piazza si riempie di persone, bandiere, voci. Sul ponte abbiamo provato a immaginare il rumore dei vecchi mulini; qui quella storia si può ancora sentire, anche se ha preso una forma completamente diversa. Per l’ultima tappa, non dovremo guardare una chiesa, un ponte o uno stemma. Alziamo lo sguardo verso il monte."
      }
    ],
    "durata": "",
    "descrizione": "I mulini di un tempo quasi non si vedono più, ma il paese non ha dimenticato le proprie origini. Sul ponte vi ho raccontato dell’acqua portata alle ruote, delle macine e delle persone che ci lavoravano. Qui, durante il Gioco del Mulino, le…"
  },
  {
    "numero": 7,
    "titolo": "Punto di ascolto da definire",
    "latitudine": 43.7257,
    "longitudine": 10.5159,
    "fileAudio": "audio/it/07_monte_serra.mp3",
    "audioDisponibile": true,
    "audioVarianti": [
      {
        "codice": "IT",
        "lingua": "Italiano",
        "bandiera": "🇮🇹",
        "fileAudio": "audio/it/07_monte_serra.mp3",
        "audioDisponibile": true,
        "trascrizione": "Il nostro percorso finisce qui. Per quest’ultima tappa non ho un monumento da indicarvi. Vi chiedo soltanto di alzare lo sguardo. Quello davanti a voi è il Monte Serra, la cima più alta dei Monti Pisani. Dalla Certosa l’ho sempre avuto davanti agli occhi. Oggi, dopo aver attraversato Calci, riesco a riconoscere un po’ meglio ciò che c’è fra queste strade e i suoi versanti: i torrenti che scendono verso la valle, gli oliveti, i borghi, i sentieri. La nostra passeggiata è rimasta nel centro del paese, ma Calci prosegue molto oltre. A Tre Colli si trova la chiesa di San Bartolomeo, oggi Santuario della Madonna delle Grazie, con la sua facciata romanica e le vetrate. A San Bernardo, la chiesa dei Santi Iacopo e Verano conserva la memoria di un antico luogo di vita eremitica. Sono luoghi da scoprire in un’altra uscita. Sul Serra ci sono anche molti sentieri e itinerari da esplorare. Prima, però, voglio tornare al motto del Comune di cui vi ho parlato davanti al Palazzo Comunale: Viret semperque virebit. “Verdeggia, e sempre verdeggerà.” La sera del 24 settembre 2018 un grande incendio attraversò i versanti del Monte Pisano. Il fuoco percorse più di mille ettari e cambiò il paesaggio sopra Calci. Quei numeri, però, dicono soltanto una parte di ciò che significò per chi abita qui. Il monte non è soltanto lo sfondo del paese: dalle sue pendici scende l’acqua di cui abbiamo parlato sul ponte; sui suoi versanti sono cresciuti boschi, oliveti e luoghi che fanno parte della vita della valle. Il paesaggio portò a lungo i segni del fuoco e, in parte, li porta ancora. Per questo il motto, qui, non mi sembra una frase da pronunciare alla leggera. Mi fa pensare alle persone che hanno continuato a prendersi cura del monte e al verde che, stagione dopo stagione, è tornato a crescere. Quando siamo partiti vi ho detto che dentro la Certosa avevo già visto tutto. Fuori, Calci la conoscevo soprattutto attraverso le storie che avevo studiato. Oggi ho visto quei luoghi uno dopo l’altro, camminando insieme a voi. Leggere la storia di un posto è una cosa; attraversarlo è tutt’altra esperienza. Io adesso, però, devo rientrare nella mia amata Certosa. Sono pur sempre un certosino, e per oggi mi sono allontanato abbastanza. Voi potete restare ancora un po’. Se avete tempo, fermatevi per un pasto, provate i prodotti locali, portate a casa l’olio di questa valle. Oppure scegliete uno dei percorsi che salgono verso il monte. Io, la prossima volta che uscirò, avrò già qualche idea su dove andare."
      }
    ],
    "durata": "",
    "descrizione": "Il nostro percorso finisce qui. Per quest’ultima tappa non ho un monumento da indicarvi. Vi chiedo soltanto di alzare lo sguardo. Quello davanti a voi è il Monte Serra, la cima più alta dei Monti Pisani. Dalla Certosa l’ho sempre avuto…"
  }
];

// Stable map camera presets// Stable map camera presets keep marker taps deterministic, even when the map
// was previously very wide or already zoomed in. Coordinates are intentionally
// fixed per stop so each first view can be tuned without depending on Leaflet's
// bounds correction.
const mapCameraPresets = {
  "1": {
    "firstTap": {
      "center": [
        43.721944,
        10.522778
      ],
      "zoom": 16.8
    }
  },
  "2": {
    "firstTap": {
      "center": [
        43.724042,
        10.517819
      ],
      "zoom": 17.2
    }
  },
  "3": {
    "firstTap": {
      "center": [
        43.725596,
        10.513961
      ],
      "zoom": 17.2
    }
  },
  "4": {
    "firstTap": {
      "center": [
        43.726188,
        10.512938
      ],
      "zoom": 17.2
    }
  },
  "5": {
    "firstTap": {
      "center": [
        43.72575,
        10.515601
      ],
      "zoom": 17.2
    }
  },
  "6": {
    "firstTap": {
      "center": [
        43.725658,
        10.515502
      ],
      "zoom": 17.2
    }
  },
  "7": {
    "firstTap": {
      "center": [
        43.7257,
        10.5159
      ],
      "zoom": 17.2
    }
  }
};

const stopDescriptions = {
  "1": {
    "IT": "Benvenuti alla Certosa di Calci. Io sono Bruno e, come forse avrete intuito dall’abito, sono un monaco certosino. Questa, da sempre, è casa mia. Prima di raccontarvi cosa c’è all’interno, date un’occhiata al complesso davanti a voi. La…"
  },
  "2": {
    "IT": "Questa è Via Roma, una delle strade più importanti del paese. Attraversa il centro di Calci e collega la Certosa alla Pieve, che incontreremo più avanti. Io, finora, l’avevo percorsa soltanto sulle mappe. Fermiamoci un momento. Voltatevi e…"
  },
  "3": {
    "IT": "Fermiamoci sul ponte. Guardate l’acqua sotto di noi. Questa è una delle Zambre, i torrenti che attraversano il territorio di Calci. I due corsi principali sono la Zambra di Castelmaggiore e la Zambra di Montemagno. Più a valle le loro acque…"
  },
  "4": {
    "IT": "La Pieve. Devo ammettere che questo è uno dei luoghi che aspettavo di vedere più degli altri. Ne ho letto la storia, studiato le forme, incontrato il suo nome in più di un documento. E ora, finalmente, è qui davanti a me. E poi c’è un…"
  },
  "5": {
    "IT": "Siamo davanti al Palazzo Comunale. Alzate lo sguardo verso lo stemma sulla facciata. I tre piedi calzati di cui vi ho parlato alla Pieve sono qui. Quando si dovette scegliere un simbolo per il Comune, i calcesani ripresero proprio…"
  },
  "6": {
    "IT": "I mulini di un tempo quasi non si vedono più, ma il paese non ha dimenticato le proprie origini. Sul ponte vi ho raccontato dell’acqua portata alle ruote, delle macine e delle persone che ci lavoravano. Qui, durante il Gioco del Mulino, le…"
  },
  "7": {
    "IT": "Il nostro percorso finisce qui. Per quest’ultima tappa non ho un monumento da indicarvi. Vi chiedo soltanto di alzare lo sguardo. Quello davanti a voi è il Monte Serra, la cima più alta dei Monti Pisani. Dalla Certosa l’ho sempre avuto…"
  }
};

// Generato da scripts/genera-tracciato.mjs: non modificare a mano.
// Correzioni in data/tracciato-vincoli.json, esito in data/tracciato-report.md.
const routeGeoJson = {"type":"FeatureCollection","features":[{"type":"Feature","properties":{"name":"Tracciato pedonale generato da OSM","router":"https://routing.openstreetmap.de/routed-foot/route/v1/foot","generato":"2026-11-03T18:26:22.533Z"},"geometry":{"type":"LineString","coordinates":[[10.522778,43.721944],[10.522661,43.721933],[10.522673,43.721865],[10.522328,43.721828],[10.521838,43.721788],[10.520636,43.722456],[10.520597,43.722475],[10.520225,43.722677],[10.519085,43.723307],[10.518791,43.723467],[10.518106,43.723849],[10.517824,43.724004],[10.517819,43.724042],[10.517721,43.72406],[10.51741,43.724225],[10.516653,43.724649],[10.515742,43.725163],[10.515611,43.725233],[10.515487,43.725297],[10.51547,43.725306],[10.515449,43.72528],[10.515323,43.72535],[10.515177,43.72543],[10.514777,43.725651],[10.514736,43.725576],[10.514683,43.725481],[10.514548,43.725266],[10.514523,43.725288],[10.514502,43.725306],[10.514461,43.725335],[10.514423,43.725358],[10.514263,43.725436],[10.514026,43.725556],[10.513954,43.725588],[10.513961,43.725596],[10.513954,43.725588],[10.513848,43.725636],[10.513342,43.725827],[10.513365,43.725869],[10.513403,43.72592],[10.513445,43.72597],[10.513502,43.726027],[10.513448,43.726046],[10.513247,43.726121],[10.513238,43.726124],[10.513229,43.726127],[10.513218,43.726114],[10.513206,43.726105],[10.513187,43.726096],[10.513157,43.726096],[10.513117,43.726041],[10.513045,43.726063],[10.513023,43.726032],[10.513004,43.726039],[10.512739,43.726129],[10.512793,43.726229],[10.512938,43.726188],[10.512793,43.726229],[10.512867,43.726367],[10.51291,43.726449],[10.512964,43.726446],[10.513114,43.726409],[10.513271,43.726357],[10.513684,43.726229],[10.513744,43.726228],[10.51379,43.726207],[10.514095,43.726067],[10.514215,43.726004],[10.514235,43.725993],[10.514246,43.726008],[10.514381,43.725934],[10.514401,43.725931],[10.514497,43.725952],[10.514644,43.726107],[10.514662,43.726122],[10.514715,43.726178],[10.514752,43.726213],[10.515087,43.726082],[10.515115,43.726016],[10.515204,43.725948],[10.515446,43.725819],[10.515592,43.725741],[10.515601,43.72575],[10.515596,43.725739],[10.51551,43.725654],[10.515502,43.725658],[10.51551,43.725654],[10.515596,43.725739],[10.515767,43.725666],[10.515778,43.725662],[10.515837,43.725638],[10.515884,43.725706],[10.5159,43.7257]]}}]};

const ROUTE_STOP_ANCHORS = new Map([[1,0],[2,12],[3,34],[4,56],[5,82],[6,85],[7,92]]);

const stopTitles = {
  "1": {
    "IT": "Certosa Monumentale di Calci"
  },
  "2": {
    "IT": "Via Roma"
  },
  "3": {
    "IT": "Ponte sulla Zambra"
  },
  "4": {
    "IT": "Pieve dei Santi Giovanni ed Ermolao"
  },
  "5": {
    "IT": "Palazzo Comunale"
  },
  "6": {
    "IT": "Piazza Garibaldi"
  },
  "7": {
    "IT": "Monte Serra"
  }
};

// Crediti delle foto delle tappe: stessi campi di Vicopisano (autore, fonte, url, licenza, licenzaUrl, modificata).
// Come a Vicopisano, le tappe senza voce qui non mostrano crediti:
// provenienza di ogni foto in data/tappe.json (imageStatus).
const creditiFoto = {
  6: {
    autore: "Terre di Pisa",
    url: "https://www.terredipisa.it/events/gioco-del-mulino-calci/",
    modificata: true,
  },
};

// Immagini delle tappe.
const STOP_ARTWORKS = {
  1: "tappa_1_certosa.webp?v=20261223-foto",
  2: "tappa_2_via_roma.webp?v=20261223-foto",
  3: "tappa_3_ponte_zambra.webp?v=20261103-foto",
  4: "tappa_4_pieve.webp?v=20261223-foto",
  5: "tappa_5_palazzo_comunale.webp?v=20261224-ritocco",
  6: "tappa_6_gioco_del_mulino.webp?v=20261103-foto",
  7: "tappa_7_monte_serra.webp?v=20261103-foto",
};

// Come si presenta la mascotte. Calci è solo in italiano: una lingua nuova si aggiunge qui e nel catalogo delle tracce.
const testiComune = {
  "IT": {
    "introLead": "Sono Padre Bruno.",
    "intro": "Dalla Certosa alle vie di Calci, ti accompagnerò tra pievi, stemmi e racconti, tappa dopo tappa."
  }
};

// Tracce istituzionali con lo stemma di Calci: tra una tappa e l'altra, e alla fine del percorso.
const intermezziItaliani = {
  between: {
    title: "In cammino verso la prossima tappa",
    audio: "audio/it/transition_between_stops.mp3",
    cues: "audio/cues/transition_between_stops.json",
    transcript: {
      segments: [
        {"start": 0.03, "end": 2.2, "text": "Questa traccia fa parte dell'itinerario"},
        {"start": 2.2, "end": 4.52, "text": "audio realizzato dal Comune di Calci."},
        {"start": 4.86, "end": 7.72, "text": "Quando siete pronti, raggiungete la prossima tappa."},
      ],
    },
  },
  final: {
    title: "Fine del percorso",
    audio: "audio/it/final_outro.mp3",
    cues: "audio/cues/final_outro.json",
    transcript: {
      segments: [
        {"start": 0.03, "end": 2.08, "text": "Questa traccia conclude l'itinerario"},
        {"start": 2.08, "end": 4.37, "text": "audio realizzato dal Comune di Calci."},
        {"start": 4.7, "end": 6.83, "text": "Grazie per aver camminato insieme a me."},
        {"start": 7.16, "end": 9.87, "text": "Per conoscere altri percorsi e luoghi da visitare,"},
        {"start": 9.98, "end": 12.227, "text": "rivolgetevi all'Ufficio Turismo del Comune."},
      ],
    },
  },
};

// Mappa ferma sotto le tessere: la crea scripts/genera-riserva-mappa.mjs. Dati © OpenStreetMap.
const mappaDiRiserva = { file: "assets/mappa/riserva.webp", limiti: [[43.7167522,10.5059552],[43.7314838,10.5295587]] };
