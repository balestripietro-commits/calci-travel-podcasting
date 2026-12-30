/* Mascotte 3D: prende il posto delle immagini della mascotte e ne segue gli stati, senza toccare app.js.
   - bocca: suoni della voce già allineati, in assets/mascotte-3d/voce/<traccia>[_<lingua>].json;
     dove mancano si usa l'attributo data-mouth-frame scritto da app.js (forme A-H e X)
   - racconto: lo stesso file dice quando fare un gesto e che espressione avere (gesti, umori)
   - altri gesti: classi già usate dal sito (is-speaking, is-greeting, ...)
   Se WebGL manca, il movimento è ridotto o la connessione è a risparmio dati, restano le immagini. */
const BASE = "assets/mascotte-3d/";
const VERSIONE = document.documentElement.dataset.vMascotte || ""; // calcolata da scripts/genera.mjs
/* Ordine dei canali nei file voce: lo stesso di voce_web.py. */
const CANALI = ["A", "E", "I", "O", "U", "P", "F", "L", "S", "C", "su", "apri", "parla", "energia"];
/* Forme Rhubarb (lingue senza suoni allineati) tradotte nelle forme della bocca 3D. */
const FORME = {
  X: {},
  A: { P: 1 },
  B: { S: 0.6, apri: 0.1 },
  C: { E: 0.85, apri: 0.5 },
  D: { A: 0.95, apri: 0.95 },
  E: { O: 0.8, apri: 0.45 },
  F: { U: 0.9, apri: 0.2 },
  G: { F: 0.9, apri: 0.08 },
  H: { L: 0.8, su: 1, apri: 0.38 },
};
const FPS = 30;
/* Espressioni del racconto: Sorriso, Gioia, Meraviglia, sErio, Triste, Pensoso, Complice, Fiero, domanda (Q). */
const CALMO = { sorriso: 0.42, ciglia_S: 0.08, ciglia_D: 0.08, corruga: 0, giu: 0, dispiace: 0, dolce: 0.15, palpebre: 0.2 };
const UMORI = {
  S: { sorriso: 0.8, ciglia_S: 0.2, ciglia_D: 0.2, palpebre: 0.23 },
  G: { sorriso: 1, ciglia_S: 0.45, ciglia_D: 0.45, palpebre: 0.16 },
  M: { sorriso: 0.4, ciglia_S: 0.95, ciglia_D: 0.95, palpebre: 0 },
  E: { sorriso: 0.08, giu: 0.35, corruga: 0.3, palpebre: 0.24 },
  T: { sorriso: 0.05, dispiace: 0.35, dolce: 0.75, corruga: 0.15, palpebre: 0.32 },
  P: { sorriso: 0.2, corruga: 0.45, ciglia_S: 0.35, ciglia_D: 0, palpebre: 0.28 },
  C: { sorriso: 0.75, ciglia_S: 0.85, ciglia_D: 0, palpebre: 0.3 },
  F: { sorriso: 0.65, ciglia_S: 0.15, ciglia_D: 0.15, palpebre: 0.31 },
  Q: { ciglia_S: 0.7, ciglia_D: 0.7, palpebre: 0.1 },
};
/* Tessuti che pendono: lunghezza, prontezza della molla, freno, angolo massimo. */
const STOFFA = {
  sciarpa: { lungo: 0.17, molla: 62, freno: 6.5, limite: 0.2, quanto: 1.7 },
  cintura: { lungo: 0.085, molla: 95, freno: 7, limite: 0.24, quanto: 2 },
  cordone: { lungo: 0.165, molla: 58, freno: 5.5, limite: 0.24, quanto: 2 },
  mantellina: { lungo: 0.09, molla: 110, freno: 10, limite: 0.07, quanto: 1.2 },
  gonna_S: { lungo: 0.3, molla: 80, freno: 8, limite: 0.07, quanto: 1.2 },
  gonna_D: { lungo: 0.3, molla: 74, freno: 8, limite: 0.07, quanto: 1.2 },
};
/* Quanto scuriscono le ombre: sul corpo, a contatto delle scarpe, attorno ai piedi. */
const OMBRE = { corpo: 0.95, bordo: 5, contatto: 0.5, terra: 0.34 };
/* Margine attorno all'immagine quadrata, per non tagliare le braccia aperte. */
const LARGO = 1.6;
const ALTO = 1.24;
const TESTA = 0.92; // cima della testa, in parti del quadro
/* A mezzo busto (lettore con la foto): quanta altezza del modello si vede e da dove parte, in quote del quadrato. */
const BUSTO = { visto: 0.77, taglio: 0.275, largo: 1.85 };
const telefono = window.matchMedia("(max-width: 1023px)");

const url = (nome) => `${BASE}${nome}?v=${VERSIONE}`;
/* Sul telefono i modelli sono compressi (gzip e meshopt): si aprono qui. Se qualcosa non va, si usa il file pieno. */
async function caricaModello(T, nome) {
  if (document.documentElement.dataset.modello === "telefono") {
    try {
      const [risposta, { MeshoptDecoder }] = await Promise.all([fetch(url(`telefono/${nome}.gz`)), import(`./${url("decodifica.js")}`)]);
      if (!risposta.ok) throw new Error(`${nome}: ${risposta.status}`);
      let dati = await risposta.arrayBuffer();
      const [a, b] = new Uint8Array(dati, 0, 2);
      if (a === 0x1f && b === 0x8b) dati = await new Response(new Blob([dati]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      const apri = new T.GLTFLoader();
      apri.setMeshoptDecoder(MeshoptDecoder);
      return await apri.parseAsync(dati, "");
    } catch (errore) {
      console.info("Modello leggero non disponibile, uso quello pieno:", errore);
    }
  }
  return new T.GLTFLoader().loadAsync(url(nome));
}
const movimentoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");
const stringi = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const morbido = (x) => x * x * (3 - 2 * x);

function adatto() {
  if (movimentoRidotto.matches || navigator.connection?.saveData) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  try {
    const prova = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    const info = prova?.getExtension("WEBGL_debug_renderer_info");
    const scheda = info ? String(prova.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    prova?.getExtension("WEBGL_lose_context")?.loseContext();
    /* Senza scheda grafica il 3D lo calcolerebbe il processore: meglio le immagini. */
    return Boolean(prova) && !/swiftshader|llvmpipe|software|basic render/i.test(scheda);
  } catch {
    return false;
  }
}

async function avvia() {
  const immagini = ["hero-mascot", "map-explore-mascot-image", "detail-mascot-image"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!immagini.length) return;

  const [T, { boccaDisegnata }] = await Promise.all([
    import(`./${url("three-ridotto.js")}`),
    import(`./${url("bocca-disegnata.js")}`),
  ]);
  const gltf = await caricaModello(T, "mascotte.glb");

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NoToneMapping;

  const scena = new T.Scene();
  const modello = gltf.scene;
  scena.add(modello);
  /* Ogni forma del viso, da qualunque pezzo provenga: nome -> [mesh, indice]. */
  const forme = new Map();
  /* La bocca non è una forma del modello: la disegna bocca-disegnata.js con gli stessi pesi. */
  let disegnaBocca = () => {};
  const pesi = {};
  modello.traverse((nodo) => {
    if (!nodo.isMesh) return;
    nodo.frustumCulled = false;
    if (nodo.material.map) nodo.material.map.anisotropy = 4;
    /* L'interno delle maniche prende luce uniforme: rivolto in basso sembrava un buco scuro. */
    if (nodo.material.name === "Fodera") {
      nodo.material.onBeforeCompile = (s) => {
        const riga = "#include <normal_fragment_begin>";
        s.fragmentShader = s.fragmentShader.replace(riga, `${riga}\nnormal = vec3(0.0, 0.0, 1.0);`);
      };
      nodo.material.customProgramCacheKey = () => "Fodera";
    }
    if (nodo.material.name.startsWith("Bocca disegnata")) disegnaBocca = boccaDisegnata(nodo);
    for (const [nome, i] of Object.entries(nodo.morphTargetDictionary ?? {})) {
      if (!forme.has(nome)) forme.set(nome, []);
      forme.get(nome).push([nodo, i]);
    }
  });
  const metti = (nome, valore) => {
    pesi[nome] = valore;
    for (const [nodo, i] of forme.get(nome) ?? []) nodo.morphTargetInfluences[i] = valore;
  };

  scena.add(new T.HemisphereLight(0xfffdf9, 0xe2d8cb, 1.95));
  const luce = (colore, forza, x, y, z) => {
    const l = new T.DirectionalLight(colore, forza);
    l.position.set(x, y, z);
    scena.add(l);
    return l;
  };
  const chiave = luce(0xfff6ea, 2.25, -1.3, 1.7, 1.9);
  luce(0xeaf2ff, 0.4, 1.7, 1, 1.6);
  luce(0xfff0d8, 0.9, 0.6, 1.7, -1.8);

  /* Ombre proprie: braccia, mani, cappuccio e cintura scuriscono piano quello che hanno sotto.
     Una sola luce e una sola mappa per fotogramma, più piccola sui telefoni. */
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = 1; // PCF: bordo sfumato
  renderer.shadowMap.autoUpdate = false;
  chiave.castShadow = true;
  chiave.target.position.set(0, 0.5, 0);
  scena.add(chiave.target);
  chiave.position.y += 0.5;
  const ombre = chiave.shadow;
  ombre.mapSize.setScalar(window.matchMedia("(pointer: coarse)").matches ? 768 : 1024);
  Object.assign(ombre.camera, { left: -0.62, right: 0.62, top: 0.72, bottom: -0.62, near: 0.8, far: 5 });
  Object.assign(ombre, { radius: OMBRE.bordo, intensity: OMBRE.corpo, bias: -0.0006, normalBias: 0.012 });
  modello.traverse((nodo) => {
    if (!nodo.isMesh || /Iride|Riflesso|Fodera|Ciglio/.test(nodo.material.name)) return;
    nodo.receiveShadow = true;
    nodo.castShadow = /Corpo|Pergamena|Nastro|Pelle mani/.test(nodo.material.name);
  });

  const camera = new T.PerspectiveCamera((2 * Math.atan(0.54 / 4) * 180) / Math.PI, 1, 0.5, 10);
  camera.position.set(0, 0.72, 4);
  camera.lookAt(0, 0.497, 0);

  /* --- sguardo: con il mouse la testa e gli occhi seguono il cursore, senza strappi --- */
  const ossa = Object.fromEntries(["testa", "occhio_S", "occhio_D"].map((n) => [n, modello.getObjectByName(n)]));
  const mira = { x: 0, y: 0, vx: 0, vy: 0, quando: -9e9 };
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      const p = posti.find((q) => q.inVista && q.lato && q.img.offsetWidth);
      if (!p) return;
      const r = p.img.getBoundingClientRect();
      mira.vx = stringi((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5), -1);
      mira.vy = stringi((e.clientY - (r.top + r.height * 0.25)) / (window.innerHeight * 0.6), -1);
      mira.quando = performance.now();
    }, { passive: true });
  }
  const giro = new T.Quaternion();
  const padre = new T.Quaternion();
  const angoli = new T.Euler();
  function gira(osso, imbardata, beccheggio) {
    if (!osso) return;
    osso.parent.getWorldQuaternion(padre);
    giro.setFromEuler(angoli.set(beccheggio, imbardata, 0, "YXZ"));
    osso.quaternion.premultiply(giro.premultiply(padre.clone().invert()).multiply(padre));
  }
  /* Il mixer riscrive un osso solo quando il valore cambia: a ogni fotogramma si riparte dalla posa
     dell'animazione, altrimenti i giri verso il cursore si sommano e le pupille spariscono. */
  const Vettore = modello.position.constructor;
  const tessuti = Object.entries(STOFFA)
    .map(([nome, s]) => ({ ...s, osso: modello.getObjectByName(nome), punta: new Vettore(), corsa: new Vettore(), fase: nome.length }))
    .filter((s) => s.osso);
  const mossi = [...Object.values(ossa).filter(Boolean), ...tessuti.map((s) => s.osso)];
  const occhi = [ossa.occhio_S, ossa.occhio_D].filter(Boolean);
  const dritti = occhi.map((o) => o.quaternion.clone());
  const posa = mossi.map((o) => o.quaternion.clone());
  const riprendiPosa = () => mossi.forEach((o, i) => o.quaternion.copy(posa[i]));
  const segnaPosa = () => mossi.forEach((o, i) => posa[i].copy(o.quaternion));
  /* Limite morbido: vicino al bordo l'occhio rallenta e la pupilla resta sempre visibile. */
  const entro = (x, limite) => limite * Math.tanh(x / limite);
  const OCCHI = { lato: 0.19, su: 0.1, giu: 0.085, animazione: 0.75 };

  function sguardo(dt) {
    const attivo = performance.now() - mira.quando < 2600 && gesto !== "indica" && gesto !== "lis" && !racconto ? (parla() ? 0.45 : 1) : 0;
    const k = 1 - Math.exp(-dt / 0.22);
    mira.x += (mira.vx * attivo - mira.x) * k;
    mira.y += (mira.vy * attivo - mira.y) * k;
    /* I due occhi guardano sempre lo stesso punto: media delle due direzioni, poi il cursore. */
    let lato = 0;
    let alto = 0;
    occhi.forEach((o, i) => {
      angoli.setFromQuaternion(giro.copy(dritti[i]).invert().premultiply(o.quaternion), "YXZ");
      lato += angoli.y / occhi.length;
      alto += angoli.x / occhi.length;
    });
    lato = entro(lato * OCCHI.animazione + mira.x * 0.13, OCCHI.lato);
    alto = alto * OCCHI.animazione + mira.y * 0.07;
    alto = entro(alto, alto < 0 ? OCCHI.su : OCCHI.giu);
    occhi.forEach((o, i) => o.quaternion.setFromEuler(angoli.set(alto, lato, 0, "YXZ")).multiply(dritti[i]));
    /* La testa segue il cursore e accompagna gli accenti della voce con un cenno. */
    cenno += (stringi(v.energia - 0.35) * v.parla * 0.05 - cenno) * (1 - Math.exp(-dt / 0.1));
    if (Math.abs(mira.x) + Math.abs(mira.y) + cenno > 0.002) gira(ossa.testa, mira.x * 0.42, mira.y * 0.16 + cenno);
  }
  let cenno = 0;

  /* --- stoffa: la punta di ogni tessuto insegue il corpo con una molla, quindi arriva in ritardo e dondola --- */
  const attacco = new Vettore();
  const meta = new Vettore();
  const scarto = new Vettore();
  let aria = 0;
  function stoffa(dt) {
    aria += dt;
    for (const s of tessuti) {
      s.osso.updateWorldMatrix(true, false);
      attacco.setFromMatrixPosition(s.osso.matrixWorld);
      meta.set(0, s.lungo, 0).applyMatrix4(s.osso.matrixWorld);
      if (!s.pronta || dt > 0.09) {
        s.punta.copy(meta);
        s.corsa.set(0, 0, 0);
        s.pronta = true;
      }
      const passi = Math.max(1, Math.ceil(dt / 0.012));
      const h = dt / passi;
      for (let i = 0; i < passi; i += 1) {
        scarto.copy(meta).sub(s.punta);
        s.corsa.addScaledVector(scarto, s.molla * h).multiplyScalar(Math.exp(-s.freno * h));
        s.punta.addScaledVector(s.corsa, h);
      }
      scarto.copy(s.punta).sub(meta).multiplyScalar(s.quanto);
      scarto.x += Math.sin(aria * 0.9 + s.fase) * 0.0016;
      if (scarto.z < 0) scarto.z *= 0.2; // verso il corpo quasi niente: il tessuto non entra nel busto
      /* Da scarto della punta a rotazione, con un limite morbido. */
      meta.sub(attacco).normalize();
      scarto.divideScalar(s.lungo).addScaledVector(meta, -scarto.dot(meta));
      const quanto = scarto.length();
      if (quanto < 1e-4) continue;
      const angolo = s.limite * Math.tanh(quanto / s.limite);
      scarto.crossVectors(meta, scarto).normalize();
      s.osso.parent.getWorldQuaternion(padre);
      giro.setFromAxisAngle(scarto, angolo);
      s.osso.quaternion.premultiply(giro.premultiply(padre.clone().invert()).multiply(padre));
    }
  }

  /* --- gesti --- */
  const mixer = new T.AnimationMixer(modello);
  const clip = Object.fromEntries(gltf.animations.map((a) => [a.name, mixer.clipAction(a)]));
  const ciclici = new Set(["attesa", "parla", "cammina"]);
  let attivo = null;
  let gesto = null; // chiesto dal sito: saluto, esultanza, prossima tappa
  let racconto = null; // chiesto dal copione della traccia

  function passaA(nome, sfuma = 0.5) {
    const nuovo = clip[nome];
    if (!nuovo || nuovo === attivo) return;
    const ripresa = nome === "parla" ? nuovo.time : 0; // il racconto riprende da dove era, non sempre uguale
    nuovo.reset();
    nuovo.time = ripresa;
    nuovo.timeScale = 1;
    nuovo.setLoop(ciclici.has(nome) ? T.LoopRepeat : T.LoopOnce, Infinity);
    nuovo.clampWhenFinished = true;
    nuovo.play();
    if (attivo) nuovo.crossFadeFrom(attivo, sfuma, false);
    attivo = nuovo;
  }
  const parla = () => immagini.some((i) => i.classList.contains("is-speaking"));
  function base() {
    if (!parla()) return "attesa";
    return document.body.classList.contains("is-transition-audio") ? "cammina" : "parla";
  }
  function fai(nome) {
    if (gesto) return;
    gesto = nome;
    racconto = null;
    passaA(nome, 0.3);
  }
  /* Un gesto del copione: segue la velocità della voce, con una piccola variazione ogni volta. */
  function racconta(nome) {
    if (gesto || base() !== "parla" || !clip[nome] || clip[nome] === attivo) return;
    racconto = nome;
    passaA(nome, 0.28);
    attivo.timeScale = stringi(audio.playbackRate || 1, 0.75, 1.5) * (0.97 + Math.random() * 0.06);
  }
  mixer.addEventListener("finished", (e) => {
    if (e.action !== attivo) return;
    const eraRacconto = Boolean(racconto);
    gesto = racconto = null;
    passaA(base(), eraRacconto ? 0.4 : 0.5);
  });

  /* --- posti in cui si disegna --- */
  const posti = immagini.map((img) => {
    const guscio = img.closest(".mascot-breathing-shell");
    const contenitore = img.closest(".mascot-motion-shell");
    const tela = document.createElement("canvas");
    tela.className = "mascotte-3d-tela";
    tela.setAttribute("aria-hidden", "true");
    guscio.append(tela);
    const posto = { img, contenitore, tela, penna: tela.getContext("2d"), inVista: false, lato: 0 };
    new IntersectionObserver((v) => {
      posto.inVista = v[v.length - 1].isIntersecting;
      if (posto.inVista) disponi(posto);
    }).observe(img);
    new ResizeObserver(() => disponi(posto)).observe(img);
    return posto;
  });

  function disponi(p) {
    const w = p.img.offsetWidth;
    let h = p.img.offsetHeight;
    if (!w || !h) return;
    p.passaggio = document.body.classList.contains("is-transition-audio");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    /* Nel lettore, sul telefono e nel pannello accanto alla mappa, la mascotte sta davanti alla foto a mezzo busto: viso e mani si leggono.
       Durante il passaggio fra due tappe cammina, quindi torna intera. */
    p.busto = p.img.id === "detail-mascot-image" && (telefono.matches || Boolean(p.img.closest(".is-map-panel"))) && !document.body.classList.contains("is-transition-audio");
    /* In lingua dei segni la mascotte resta dov'è, con la testa nello stesso punto: cambia solo lo zoom, a mezzo busto, perché le mani si leggano. */
    const inLis = Boolean(lis?.dati || (lis?.traccia && p === eroe));
    const taglia = inLis ? LIS : BUSTO;
    const cresce = inLis && p.img.id === "map-explore-mascot-image" && window.innerHeight > 640; // sulla mappa è piccola: un po' più grande, se c'è posto
    const posto = inLis && p !== eroe ? (cresce ? 32 : telefono.matches ? 20 : 14) : 0; // sotto la figura ci sta il nome del segno
    const alto = p.img.offsetTop - (cresce ? h * 0.04 : inLis && p === eroe ? h * 0.04 : 0) - posto;
    if (cresce) h *= 1.1;
    p.busto ||= inLis;
    p.taglio = taglia.taglio;
    p.tela.classList.toggle("a-busto", p.busto);
    p.tela.classList.toggle("in-lis", inLis);
    if (p.busto) {
      const largo = Math.min(inLis ? Math.max(w * taglia.largo, h * 1.3) : w * taglia.largo, document.documentElement.clientWidth);
      /* Le mani arrivano a 0,4 volte l'altezza dall'asse: se uscissero dallo schermo, rientra di quel tanto. */
      let dentro = 0;
      if (inLis) {
        const asse = p.img.getBoundingClientRect().left + w / 2;
        dentro = Math.max(0, h * 0.4 - asse) - Math.max(0, asse + h * 0.4 - pagina.clientWidth);
      }
      Object.assign(p.tela.style, {
        width: `${largo}px`,
        height: `${h}px`,
        left: `${p.img.offsetLeft + (w - largo) / 2 + dentro}px`,
        top: `${alto}px`,
      });
      if (inLis) Object.assign(p.cartello.style, { left: p.tela.style.left, top: p.tela.style.top, width: `${largo}px`, height: `${h}px` });
      p.lato = Math.min(900, Math.round((h * dpr) / taglia.visto));
      zooma(p, inLis, h / taglia.visto, p.img.offsetLeft + w / 2 + dentro, alto + h - (h / taglia.visto) * (TESTA - taglia.taglio));
      misura(p, Math.round((p.lato * taglia.visto * largo) / h), Math.round(p.lato * taglia.visto));
      return;
    }
    const lato = getComputedStyle(p.img).objectFit === "cover" ? Math.max(w, h) : Math.min(w, h);
    Object.assign(p.tela.style, {
      width: `${lato * LARGO}px`,
      height: `${lato * ALTO}px`,
      left: `${p.img.offsetLeft + w / 2 - (lato * LARGO) / 2}px`,
      top: `${p.img.offsetTop + h - lato * ALTO}px`,
    });
    p.lato = Math.min(720, Math.round(lato * dpr));
    zooma(p, inLis, lato, p.img.offsetLeft + w / 2, p.img.offsetTop + h - lato * TESTA);
    misura(p, Math.round(p.lato * LARGO), Math.round(p.lato * ALTO));
  }
  telefono.addEventListener("change", () => posti.forEach(disponi));

  /* Entrando e uscendo dalla lingua dei segni si zooma sulla testa, che resta ferma: niente salti. */
  function zooma(p, inLis, scala, x, y) {
    /* Sul telefono, con i segni, anche il riquadro si sposta: si contano le posizioni nella pagina. */
    const da = nellaPagina(p);
    const prima = p.quadro && { ...p.quadro, x: p.quadro.x + p.quadro.da.x - da.x, y: p.quadro.y + p.quadro.da.y - da.y };
    p.quadro = { inLis, scala, x, y, da };
    if (!prima || prima.inLis === inLis || !p.inVista || !p.tela.animate) return;
    p.tela.style.transformOrigin = `${x - parseFloat(p.tela.style.left)}px ${y - parseFloat(p.tela.style.top)}px`;
    p.tela.animate(
      [{ transform: `translate(${prima.x - x}px, ${prima.y - y}px) scale(${prima.scala / scala})` }, { transform: "none" }],
      { duration: 450, easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
    );
  }

  function nellaPagina(p) {
    const r = p.tela.parentElement.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY };
  }

  function misura(p, larga, alta) {
    if (p.tela.width === larga && p.tela.height === alta) return; // riassegnarle svuoterebbe la tela
    p.tela.width = larga;
    p.tela.height = alta;
    if (document.documentElement.classList.contains("mascotte-3d")) disegna(p); // mai un fotogramma vuoto
  }

  /* Ombra a terra: una macchia larga, spostata dalla parte opposta alla luce, e una stretta sotto
     ogni scarpa. Se il piede si alza la sua si allarga e sbiadisce. */
  const piedi = ["piede_S", "piede_D"].map((n) => modello.getObjectByName(n)).filter(Boolean);
  const punto = camera.position.clone();
  const suolo = piedi.map((o) => o.getWorldPosition(punto).y);
  const alSuolo = (x, z) => {
    punto.set(x, 0, z).project(camera);
    return [punto.x, punto.y];
  };
  function macchia(p, w, h, x, z, largo, fondo, forza) {
    const [px, py] = alSuolo(x, z);
    const lato = p.lato / 1.08;
    p.penna.save();
    p.penna.translate(((px + 1) / 2) * w, ((1 - py) / 2) * h);
    p.penna.scale(largo * lato, fondo * lato);
    const g = p.penna.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= 6; i += 1) g.addColorStop(i / 6, `rgba(52, 40, 26, ${(forza * (1 - morbido(i / 6))).toFixed(3)})`);
    p.penna.fillStyle = g;
    p.penna.fillRect(-1, -1, 2, 2);
    p.penna.restore();
  }
  function ombra(p, w, h) {
    const orme = piedi.map((o, i) => {
      o.getWorldPosition(punto);
      return { x: punto.x, z: punto.z, su: stringi((punto.y - suolo[i]) / 0.07) };
    });
    if (!orme.length) return;
    const x = orme.reduce((s, o) => s + o.x, 0) / orme.length;
    const z = orme.reduce((s, o) => s + o.z, 0) / orme.length;
    const su = Math.min(...orme.map((o) => o.su));
    macchia(p, w, h, x + 0.035, z - 0.02, 0.25 + 0.03 * su, 0.034, OMBRE.terra * (1 - 0.45 * su));
    for (const o of orme) macchia(p, w, h, o.x + 0.008, o.z, 0.078 + 0.03 * o.su, 0.017 + 0.005 * o.su, OMBRE.contatto * (1 - 0.75 * o.su));
  }

  /* --- entrata: arriva da dietro camminando, un passo di lato, si raddrizza e saluta --- */
  const ENTRATA = { dura: 1.5, passo: 1.3, x: -0.3, z: -1.05, giro: 0.42 };
  const luceFerma = chiave.position.clone();
  const miraFerma = chiave.target.position.clone();
  let entrata = null; // null: nessuna; altrimenti secondi trascorsi (negativi: aspetta che si chiuda la scelta della lingua)
  let velo = 1;
  let dopoGuida = false;
  const pagina = document.documentElement;
  const aperto = (id) => {
    const strato = document.getElementById(id);
    return Boolean(strato && !strato.classList.contains("is-hidden") && !strato.hidden && strato.getClientRects().length);
  };
  const eroe = posti.find((p) => p.img.id === "hero-mascot");
  const coperta = () => pagina.classList.contains("tp-splash-lock") || aperto("onboarding-overlay") || aperto("guide-layer") || !eroe.inVista;
  let libera = 0; // da quanto la prima schermata è sgombra
  function entra(dt) {
    if (entrata < 0) {
      /* Chi arriva dalla guida o dalla mappa vede subito la mascotte dov'è; l'entrata aspetta la prima schermata. */
      if (parla() || posti.some((p) => p !== eroe && p.inVista && p.img.offsetWidth && !aperto("onboarding-overlay"))) {
        entrata = null;
        velo = 1;
        return;
      }
      libera = coperta() ? 0 : libera + dt;
      if (libera < 0.35 && (libera === 0 || dopoGuida)) {
        dopoGuida = dopoGuida || coperta();
        return;
      }
      entrata = 0;
      gesto = "entrata";
      passaA("cammina", 0);
      attivo.timeScale = ENTRATA.passo;
    }
    entrata += dt;
    const u = stringi(entrata / ENTRATA.dura);
    const resta = (1 - u) ** 2 * (1 + 0.6 * u); // rallenta negli ultimi passi
    modello.position.set(ENTRATA.x * resta, 0, ENTRATA.z * resta);
    modello.rotation.y = ENTRATA.giro * morbido(1 - u) * (1 - 0.15 * u);
    chiave.position.copy(luceFerma).add(modello.position);
    chiave.target.position.copy(miraFerma).add(modello.position);
    velo = morbido(stringi(entrata / 0.45));
    if (gesto === "entrata" && u > 0.8) {
      gesto = null;
      if (parla()) passaA(base());
      else fai("saluto");
    }
    if (u === 1) entrata = null;
  }

  function disegna(p) {
    const { width: w, height: h } = p.tela;
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    const sotto = p.busto ? 1 - p.taglio : 1;
    camera.setViewOffset(p.lato, p.lato, (p.lato - w) / 2, p.lato * sotto - h, w, h);
    renderer.render(scena, camera);
    p.penna.clearRect(0, 0, w, h);
    p.penna.globalAlpha = velo;
    if (!p.busto) ombra(p, w, h);
    p.penna.drawImage(renderer.domElement, 0, 0);
  }

  /* --- ascolto degli stati del sito --- */
  let parlava = false;
  const reazioni = {
    "is-greeting": () => fai("saluto"),
    "is-end-reaction": () => fai("esulta"),
    "is-stop-transition": () => fai("indica"),
  };
  const osserva = new MutationObserver((cambi) => {
    for (const c of cambi) {
      const prima = new Set((c.oldValue || "").split(/\s+/));
      for (const [classe, azione] of Object.entries(reazioni)) {
        if (c.target.classList.contains(classe) && !prima.has(classe)) azione();
      }
    }
    /* Se parte la voce, il saluto lascia subito il posto al racconto. */
    const ora = parla();
    posti.forEach((p) => p.busto !== undefined && p.passaggio !== document.body.classList.contains("is-transition-audio") && disponi(p));
    if (gesto === "lis") return;
    if (ora && !parlava && gesto !== "indica") gesto = null;
    parlava = ora;
    if (!ora || base() !== "parla") racconto = null;
    if (!gesto && !racconto) passaA(base());
  });
  const opzioni = { attributes: true, attributeFilter: ["class"], attributeOldValue: true };
  posti.forEach((p) => {
    osserva.observe(p.contenitore, opzioni);
    osserva.observe(p.img, opzioni);
  });
  osserva.observe(document.body, opzioni);

  /* --- voce: suoni della traccia in riproduzione --- */
  const voci = new Map();
  let audio = null;
  const nomeTraccia = (a) => a?.dataset.mouthCues?.split("/").pop().split("?")[0];

  function caricaVoce(elemento) {
    const traccia = nomeTraccia(elemento);
    if (!traccia || voci.has(traccia)) return;
    voci.set(traccia, null);
    fetch(url(`voce/${traccia}`))
      .then((r) => (r.ok ? r.json() : null))
      .then((dati) => voci.set(traccia, dati))
      .catch(() => voci.delete(traccia));
  }
  function inOnda(elemento) {
    audio = elemento;
    caricaVoce(elemento);
  }
  document.addEventListener("play", (e) => e.target instanceof HTMLAudioElement && inOnda(e.target), true);
  /* I suoni si caricano appena la tappa è scelta, non al play: così la prima parola è già a tempo. */
  const vociInArrivo = new MutationObserver((cambi) => cambi.forEach((c) => caricaVoce(c.target)));
  for (const a of document.querySelectorAll("audio")) {
    vociInArrivo.observe(a, { attributes: true, attributeFilter: ["data-mouth-cues"] });
    caricaVoce(a);
  }
  for (const a of document.querySelectorAll("audio")) if (!a.paused) inOnda(a);

  function leggiVoce() {
    const dati = audio && !audio.paused && voci.get(nomeTraccia(audio));
    if (!dati) return null;
    const punto = (audio.currentTime + 0.02) * dati.fps; // 20 ms: il fotogramma arriva sullo schermo dopo
    const f = Math.floor(punto);
    if (f + 1 >= dati.n) return null;
    const valore = (riga, i) => (riga.charCodeAt(i) - 48) / 63;
    return dati.dati.map((riga) => valore(riga, f) * (f + 1 - punto) + valore(riga, f + 1) * (punto - f));
  }

  /* --- copione: gesti ed espressioni della traccia, letti con lo stesso orologio della voce --- */
  let letto = { traccia: "", t: 0 };
  let umore = null;
  function copione() {
    const traccia = audio && !audio.paused ? nomeTraccia(audio) : "";
    const dati = traccia && voci.get(traccia);
    umore = null;
    if (!dati?.gesti) return;
    const ora = audio.currentTime;
    const salto = letto.traccia !== traccia || ora < letto.t || ora - letto.t > 0.8;
    const prima = salto ? ora - 0.05 : letto.t;
    letto = { traccia, t: ora };
    for (const [t, nome] of dati.gesti) if (t > prima && t <= ora) racconta(nome);
    for (const [da, a, sigla] of dati.umori) {
      if (ora >= da - 0.15 && ora < a) umore = { ...umore, ...UMORI[sigla] };
    }
  }

  /* --- viso --- */
  const espressione = { ...CALMO };
  /* Quando ascolta, ogni tanto un sorriso o un sopracciglio: non resta mai una maschera. */
  const vezzi = ["S", "C", "S", "M"];
  let vezzo = null;
  let attesaVezzo = 4;
  const v = Object.fromEntries(CANALI.map((c) => [c, 0]));
  let accento = 0;
  let battito = 1.2;
  let ultimo = 0;
  let fermo = false;

  function viso(dt) {
    const inVoce = parla();
    const daVoce = inVoce ? leggiVoce() : null;
    const forma = FORME[inVoce ? immagini[0].dataset.mouthFrame : "X"] ?? {};
    const k = 1 - Math.exp(-dt / (daVoce ? 0.012 : 0.05));
    CANALI.forEach((c, i) => {
      const meta = daVoce ? daVoce[i] : c === "parla" ? Number(inVoce) : c === "energia" ? (forma.apri ?? 0) * 0.6 : (forma[c] ?? 0);
      v[c] += (meta - v[c]) * k;
      if (c !== "parla" && c !== "energia") metti(c, v[c]);
    });
    /* Espressione: quella del copione, altrimenti calma con qualche vezzo. */
    attesaVezzo -= dt;
    if (attesaVezzo < 0) {
      vezzo = vezzo || inVoce ? null : vezzi[Math.floor(Math.random() * vezzi.length)];
      attesaVezzo = vezzo ? 1.4 + Math.random() : 5 + Math.random() * 5;
    }
    let meta = gesto === "saluto" || gesto === "esulta" ? UMORI.G : umore;
    if (!meta && !inVoce && vezzo) meta = UMORI[vezzo];
    const lento = 1 - Math.exp(-dt / 0.22);
    for (const nome of Object.keys(CALMO)) espressione[nome] += ((meta?.[nome] ?? CALMO[nome]) - espressione[nome]) * lento;
    /* Il sorriso si ritira mentre parla e sulle vocali tonde, come nel video. */
    const tondo = stringi(v.O + v.U + v.C);
    const s = espressione.sorriso * (1 - 0.5 * v.parla) * (1 - 0.75 * tondo);
    metti("sorriso", s);
    metti("guance", stringi(0.8 * s + 0.22 * v.E + 0.3 * v.I));
    metti("dolce", espressione.dolce);
    metti("corruga", espressione.corruga);
    metti("giu", espressione.giu);
    metti("dispiace", espressione.dispiace * (1 - 0.7 * v.parla));
    metti("alza", stringi(0.6 * espressione.sorriso * (1 - 0.4 * v.parla)));
    /* Sopracciglia sugli accenti della voce, sopra quelle dell'espressione. */
    accento += (0.55 * stringi(v.energia - 0.5) + (racconto ? 0.12 : 0) - accento) * (1 - Math.exp(-dt / 0.1));
    metti("ciglia_S", stringi(espressione.ciglia_S + accento));
    metti("ciglia_D", stringi(espressione.ciglia_D + accento * 0.8));
    /* Palpebre: si chiudono in fretta, si riaprono piano. */
    battito -= dt;
    if (battito < -0.32) battito = 2.2 + Math.random() * 2.8;
    const u = -battito;
    const giu = u < 0 ? 0 : morbido(stringi(u < 0.09 ? u / 0.09 : u < 0.13 ? 1 : 1 - (u - 0.13) / 0.19));
    const c = Math.max(espressione.palpebre, giu);
    const fra = (a, b) => stringi((c - a) / (b - a));
    metti("socchiusa", c < 0.34 ? fra(0, 0.34) : 1 - fra(0.34, 0.59));
    metti("mezza", c < 0.59 ? fra(0.34, 0.59) : 1 - fra(0.59, 1));
    metti("chiusa", fra(0.59, 1));
    disegnaBocca(pesi);
  }

  function aggiorna(dt) {
    copione();
    segui(dt);
    for (const pezzo of rotolo) pezzo.visible = gesto !== "lis";
    viso(dt);
    riprendiPosa();
    mixer.update(dt);
    segnaPosa();
    sguardo(dt);
    stoffa(dt);
  }

  /* Sotto i 12 fotogrammi al secondo per tre finestre di 3 secondi si torna alle immagini.
     Le pause oltre 1 secondo (scheda in secondo piano, computer in stop) non contano. */
  /* --- lingua dei segni: dove si vede la mascotte (prima schermata, mappa, lettore), i segni seguono la voce. ---
     Voce italiana: LIS, un'animazione per traccia. Altre lingue: segni internazionali, un'animazione per tappa e, per ogni voce,
     una tabella che porta il tempo dell'audio su quello dei segni. Le animazioni si scaricano quando servono.
     Pausa, salti e velocità restano allineati, perché l'orologio è quello dell'audio.
     Segni ricostruiti da dizionari e descrizioni: vanno verificati da persone sorde. */
  /* Taglio misurato su tutte le tappe: con la mano a riposo le dita scendono fino a 0,38 e devono restare sopra la sfumatura; la scritta sta sotto la figura. */
  const LIS = { visto: 0.7, taglio: 0.265, largo: 1.62 };
  const STRANIERE = /_(en|fr|de|es|pt|ru|zh|ar)$/;
  const UMORI_LIS = {};
  for (const [quale, parole] of Object.entries({
    P: "PERCHÉ COSA DOMANDARE CERCARE NONSO SCEGLIERE",
    E: "DIFFICILE GUERRA ROMPERE NO MAI FORTE NEMICO PRIGIONE FUOCO PERDERE COMANDARE CHIUDERE",
    M: "SORPRESA GRANDE CUPOLA ALTO INTERESSANTE SPETTACOLO MONTE",
    G: "BELLO BENVENUTO INSIEME VINCERE FESTA MUSICA PIACERE GRAZIE CIAO GIOCO",
    S: "INCONTRARE GIUSTO AIUTARE",
    F: "TRANQUILLO RIPOSO",
    T: "PREGARE SILENZIO SANTO GESÙ CROCE",
  })) for (const p of parole.split(" ")) UMORI_LIS[p] = quale;
  const TITOLI_LIS = {
    it: ["LIS", "Racconto in Lingua dei Segni Italiana"],
    en: ["IS", "Story in International Sign"],
    fr: ["IS", "Récit en signes internationaux"],
    de: ["IS", "Erzählung in internationalen Gebärden"],
    es: ["IS", "Relato en signos internacionales"],
    pt: ["IS", "Narração em gestos internacionais"],
    ru: ["IS", "Рассказ на международных жестах"],
    zh: ["IS", "国际手语讲解"],
    ar: ["IS", "السرد بالإشارات الدولية"],
  };
  let lis = null; // attiva: { traccia, dati (null finché si carica), tempo }
  let nomi = null; // etichette dei segni internazionali nelle altre lingue
  const pulsanti = [];
  const rotolo = [];
  modello.traverse((nodo) => nodo.isMesh && ["Pergamena", "Nastro"].includes(nodo.material.name) && rotolo.push(nodo));
  for (const p of posti) {
    p.cartello = document.createElement("div");
    p.cartello.className = "lis-scritte";
    p.cartello.setAttribute("aria-hidden", "true");
    p.cartello.innerHTML = '<p class="lis-segno" dir="ltr"></p>';
    p.tela.parentElement.append(p.cartello);
  }

  const scarica = async (indirizzo) => {
    const r = await fetch(url(indirizzo));
    if (!r.ok) throw new Error(`${indirizzo}: ${r.status}`);
    return r.json();
  };
  /* Tra un campione e l'altro si passa in curva, non in linea retta: polsi e dita non vanno a scatti. */
  function inCurva(i1, t0, t, t1) {
    const { parameterPositions: tempi, sampleValues: valori, resultBuffer: esito, valueSize: n } = this;
    const [b, c] = [(i1 - 1) * n, i1 * n];
    const [prima, dopo] = [Math.max(0, i1 - 2), Math.min(tempi.length - 1, i1 + 1)];
    const [a, d] = [prima * n, dopo * n];
    const passo = t1 - t0;
    const u = (t - t0) / passo;
    const [u2, u3] = [u * u, u * u * u];
    const segno = (da) => {
      if (n !== 4) return 1;
      let s = 0;
      for (let i = 0; i < 4; i += 1) s += valori[da + i] * valori[b + i];
      return s < 0 ? -1 : 1; // stesso verso del quaternione di partenza
    };
    const [sa, sc, sd] = [segno(a), segno(c), segno(d)];
    let lungo = 0;
    for (let i = 0; i < n; i += 1) {
      const [va, vb, vc, vd] = [sa * valori[a + i], valori[b + i], sc * valori[c + i], sd * valori[d + i]];
      const m0 = ((vc - va) / (t1 - tempi[prima])) * passo;
      const m1 = ((vd - vb) / (tempi[dopo] - t0)) * passo;
      esito[i] = (2 * u3 - 3 * u2 + 1) * vb + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * vc + (u3 - u2) * m1;
      lungo += esito[i] * esito[i];
    }
    if (n === 4) for (let i = 0; i < 4; i += 1) esito[i] /= Math.sqrt(lungo);
    return esito;
  }
  function ammorbidisci(movimento) {
    for (const canale of movimento.tracks) {
      if (canale.times.length < 4) continue;
      const crea = canale.createInterpolant;
      canale.createInterpolant = function (esito) {
        return Object.assign(crea.call(this, esito), { interpolate_: inCurva });
      };
    }
    return movimento;
  }
  const segnate = new Map(); // traccia → promessa dei suoi segni
  function caricaSegni(traccia) {
    if (!segnate.has(traccia)) {
      const nome = traccia.replace(/\.json$/, "");
      const lingua = nome.match(STRANIERE)?.[1];
      const file = lingua ? `is/${nome.replace(STRANIERE, "")}` : `lis/${nome}`;
      const promessa = Promise.all([caricaModello(T, `${file}.glb`), scarica(`${file}.json`), lingua && (nomi ??= scarica("is/nomi.json"))]).then(
        ([moto, { segni, frasi = [], tempi }, tabella]) => ({
          clip: ammorbidisci(moto.animations.find((a) => a.name === "lis")),
          segni,
          frasi,
          tempi: lingua && tempi[lingua],
          scritta: (glossa) => tabella?.nomi[glossa]?.[tabella.lingue.indexOf(lingua)] ?? (glossa === "NONSO" ? "NON SO" : glossa),
        }),
      );
      promessa.catch(() => {
        segnate.delete(traccia);
        nomi = null;
      });
      segnate.set(traccia, promessa);
    }
    return segnate.get(traccia);
  }
  /* Dal tempo della voce a quello dei segni, e quanto corrono. */
  function suoTempo(tempi, t) {
    if (!tempi) return [t, 1];
    let n = tempi.findIndex(([voce]) => voce > t);
    if (n < 1) n = tempi.length - 1;
    const [[a, da], [b, fino]] = [tempi[n - 1], tempi[n]];
    const passo = (fino - da) / (b - a);
    return [da + (Math.min(t, b) - a) * passo, passo];
  }
  let scritto = "";
  function scrivi(testo) {
    if (testo === scritto) return;
    scritto = testo;
    const lettere = Math.max(1, ...testo.replace(/<[^>]+>/g, "").split(/\s/).map((parola) => [...parola].length)); // le parole lunghe si scrivono più piccole
    for (const p of posti) {
      p.cartello.firstChild.innerHTML = testo;
      p.cartello.style.setProperty("--lettere", lettere);
    }
  }
  const viva = () => audio && audio.isConnected && !audio.ended;
  function cambiaTraccia(traccia) {
    if (gesto === "lis") riposa();
    if (clip.lis) {
      const vecchia = clip.lis;
      clip.lis = null;
      window.setTimeout(() => (vecchia.stop(), mixer.uncacheClip(vecchia.getClip())), 900); // dopo la sfumatura
    }
    const mia = (lis = { traccia, dati: null, tempo: 0 });
    mostraLis(); // prima la pagina, poi la mascotte: così lo zoom parte da dov'era
    if (!traccia) return;
    caricaSegni(traccia).then(
      (dati) => {
        if (lis !== mia) return;
        clip.lis = mixer.clipAction(dati.clip.clone());
        mia.dati = dati;
        posti.forEach(disponi);
      },
      (errore) => console.warn("Segni non disponibili per", traccia, errore),
    );
  }
  /* Una volta per fotogramma: tiene i segni sul punto della voce e scrive il segno in corso sopra la mascotte. */
  function segui(dt) {
    if (!lis) return;
    const traccia = viva() ? nomeTraccia(audio) : "";
    if (traccia !== lis.traccia) cambiaTraccia(traccia);
    const segna = lis.dati && clip.lis && !audio.paused;
    if (!segna) return gesto === "lis" && riposa();
    const [punto, passo] = suoTempo(lis.dati.tempi, audio.currentTime);
    if (gesto !== "lis") {
      if (entrata !== null) return;
      gesto = "lis";
      racconto = null;
      lis.tempo = punto;
      passaA("lis", 0.35);
      attivo.timeScale = 0;
    }
    /* currentTime avanza a scatti su alcuni telefoni: si va avanti da soli e ci si riallinea piano. */
    const prima = lis.tempo;
    lis.tempo += dt * audio.playbackRate * passo;
    const scarto = punto - lis.tempo;
    lis.tempo += Math.abs(scarto) > 0.25 ? scarto : scarto * 0.12;
    attivo.time = stringi(lis.tempo, 0, attivo.getClip().duration - 0.01);
    if (battito > 0 && lis.dati.frasi.some((fine) => fine > prima && fine <= lis.tempo)) battito = 0; // chi segna batte le palpebre a fine frase
    const [da, fino, , glossa] = lis.dati.segni.findLast(([inizio, fine]) => lis.tempo >= inizio + 0.25 * Math.min(1, fine - inizio)) ?? [0, 0, "", ""];
    if (!glossa || lis.tempo > fino + 0.6) return scrivi("");
    umore = UMORI_LIS[glossa] ? { ...umore, ...UMORI[UMORI_LIS[glossa]] } : umore;
    if (!glossa.includes("-")) return scrivi(`<b dir="auto">${lis.dati.scritta(glossa)}</b>`);
    const lettere = glossa.split("-");
    const k = stringi(Math.floor(((lis.tempo - da) / (fino - da)) * (lettere.length + 0.32) - 0.1), 0, lettere.length - 1);
    scrivi(lettere.map((l, n) => (n === k ? `<b>${l}</b>` : `<i>${l}</i>`)).join(""));
  }
  function riposa() {
    gesto = null;
    parlava = parla();
    scrivi("");
    passaA(base(), 0.4);
  }
  function mostraLis() {
    if (pagina.classList.contains("lis-in-corso") !== Boolean(lis)) {
      for (const p of posti) if (p.quadro) p.quadro.da = nellaPagina(p);
      /* Il saluto cambia posto: ricompare quando la mascotte è arrivata. */
      if (window.innerWidth <= 860) document.querySelector(".intro-hero-row .intro-copy")?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], 800);
    }
    pagina.classList.toggle("lis-in-corso", Boolean(lis));
    for (const b of pulsanti) b.setAttribute("aria-pressed", String(Boolean(lis)));
    posti.forEach(disponi);
  }
  function finisciLis() {
    if (gesto === "lis") riposa();
    lis = null;
    mostraLis();
  }
  function avviaLis(inCasa) {
    /* La voce parte dentro il clic: i telefoni non la lasciano partire dopo un'attesa. */
    let voce = getActiveAudio();
    if (!voce || voce.ended) {
      focusStop(tappe.find((t) => t.numero === activeStopNumber) ?? tappe[0], { autoplay: true, openOverlay: !inCasa, skipFly: true });
      voce = getActiveAudio();
    } else if (voce.paused) playCurrentRenderedAudio();
    if (!voce) return;
    audio = voce;
    cambiaTraccia(nomeTraccia(voce));
    if (inCasa) {
      if (eroe.img.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (typeof setDetailArtworkMode === "function") setDetailArtworkMode("mascot");
  }
  function pulsanteLis(dove, inCasa) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lis-bottone";
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!lis || (inCasa && !viva())) return avviaLis(inCasa);
      if (inCasa) audio.pause();
      finisciLis();
    });
    dove(b);
    pulsanti.push(b);
  }
  function pulsantiLis() {
    if (!eroe || typeof focusStop !== "function" || typeof tappe === "undefined") return;
    const barra = document.querySelector(".header-actions");
    const misuraTesto = document.getElementById("text-size-picker");
    const lettore = document.querySelector(".player-topbar-leading");
    if (barra) pulsanteLis((b) => (misuraTesto ? misuraTesto.after(b) : barra.prepend(b)), true);
    if (lettore) pulsanteLis((b) => lettore.append(b), false);
    const intitola = () => {
      const [testo, titolo] = TITOLI_LIS[pagina.lang.slice(0, 2)] ?? TITOLI_LIS.en;
      for (const b of pulsanti) {
        b.textContent = testo;
        b.title = titolo;
        b.setAttribute("aria-label", titolo);
      }
    };
    intitola();
    new MutationObserver(intitola).observe(pagina, { attributeFilter: ["lang"] });
  }

  let tempo = 0;
  let quadri = 0;
  let lente = 0;
  function troppoLento(dt) {
    if (dt > 1) {
      tempo = quadri = lente = 0;
      return false;
    }
    tempo += dt;
    quadri += 1;
    if (tempo < 3) return false;
    lente = quadri / tempo < 12 ? lente + 1 : 0;
    tempo = quadri = 0;
    return lente >= 3;
  }

  function ciclo(ora) {
    if (fermo) return;
    requestAnimationFrame(ciclo);
    const dt = (ora - ultimo) / 1000;
    if (sospeso || document.hidden || dt < 1 / FPS - 0.004) return;
    ultimo = ora;
    if (troppoLento(dt)) return spegni();
    if (entrata !== null) entra(Math.min(dt, 0.1));
    if (!velo) return; // aspetta di entrare
    aggiorna(Math.min(dt, 0.1));
    renderer.shadowMap.needsUpdate = true;
    for (const p of posti) {
      if (p.inVista && p.lato && p.img.offsetWidth) disegna(p);
    }
  }

  function spegni() {
    fermo = true;
    document.documentElement.classList.remove("mascotte-3d");
    osserva.disconnect();
    document.querySelectorAll(".lis-scritte, .lis-bottone").forEach((n) => n.remove());
    pagina.classList.remove("lis-in-corso");
    posti.forEach((p) => p.tela.remove());
    renderer.dispose();
  }
  /* Il telefono può riprendersi la scheda grafica (molte app aperte, schermo bloccato): intanto si vede l'immagine ferma,
     poi il 3D riprende da dove era. Se la scheda non torna entro qualche secondo, si riparte da capo. */
  let sospeso = false;
  let attesaScheda = 0;
  const daCapo = () => {
    if (!sospeso || fermo) return;
    if (document.hidden) return void document.addEventListener("visibilitychange", aspettaScheda, { once: true });
    spegni();
    riparti();
  };
  function aspettaScheda() {
    clearTimeout(attesaScheda);
    attesaScheda = setTimeout(daCapo, 4000);
  }
  renderer.domElement.addEventListener("webglcontextlost", () => {
    if (fermo) return;
    sospeso = true;
    pagina.classList.remove("mascotte-3d");
    aspettaScheda();
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    if (fermo || !sospeso) return;
    clearTimeout(attesaScheda);
    sospeso = false;
    ultimo = performance.now();
    renderer.shadowMap.needsUpdate = true;
    posti.forEach((p) => p.lato && disegna(p));
    pagina.classList.add("mascotte-3d");
  });
  movimentoRidotto.addEventListener("change", (e) => e.matches && spegni());

  renderer.shadowMap.needsUpdate = true;
  posti.forEach(disponi);
  passaA("attesa", 0);
  aggiorna(0);
  /* Il disegno 2D resta finché il 3D non è davvero pronto: niente vuoti sui telefoni lenti. */
  await renderer.compileAsync(scena, camera);
  /* Una texture alla volta, e attesa della scheda grafica senza fermare la pagina. */
  const contesto = renderer.getContext();
  const pausa = (ms) => new Promise((fatto) => setTimeout(fatto, ms));
  const schedaPronta = async () => {
    const segnale = contesto.fenceSync(contesto.SYNC_GPU_COMMANDS_COMPLETE, 0);
    contesto.flush();
    for (let i = 0; i < 400 && !fermo; i += 1) {
      await pausa(25);
      if (!segnale || contesto.getSyncParameter(segnale, contesto.SYNC_STATUS) === contesto.SIGNALED) break;
    }
    contesto.deleteSync(segnale);
  };
  const immaginiModello = new Set();
  modello.traverse((nodo) => {
    for (const valore of Object.values(nodo.material ?? {})) if (valore?.isTexture) immaginiModello.add(valore);
  });
  for (const texture of immaginiModello) {
    renderer.initTexture(texture);
    await schedaPronta();
  }
  renderer.setSize(8, 8, false);
  renderer.render(scena, camera);
  await schedaPronta();
  if (fermo) return;
  /* Entra camminando solo se nessuno l'ha ancora vista e la prima schermata è davanti agli occhi. */
  if (pagina.classList.contains("arrivo-3d") && !parla() && window.scrollY < 200 && eroe?.img.offsetWidth) {
    entrata = -1;
    velo = 0;
  }
  posti.forEach((p) => p.lato && disegna(p));
  await schedaPronta();
  if (fermo) return;
  if (!sospeso) pagina.classList.add("mascotte-3d");
  pagina.classList.remove("arrivo-3d");
  pulsantiLis();
  requestAnimationFrame(ciclo);
  if (entrata === null) window.setTimeout(() => !parla() && fai("saluto"), 700);
}

/* Mappa sul telefono: la mascotte è grande e il pannello copre il fondo. Prima di ogni spostamento l'inquadratura
   si corregge perché lo spillo della tappa in ascolto resti nell'area libera, a destra della mascotte. */
function liberaSpillo() {
  if (typeof tappe === "undefined" || typeof clampMapCameraCenter !== "function") return;
  if (typeof map === "undefined" || !map?.flyTo) return void setTimeout(liberaSpillo, 300); // la mappa non è ancora pronta
  const pannello = document.querySelector("#player-overlay .player-sheet");
  const guida = document.querySelector(".map-explore-mascot");
  const didascalia = document.getElementById("map-live-caption");
  const attiva = () => document.getElementById("player-overlay")?.classList.contains("is-mobile-map-player");
  const spillo = () => {
    const t = tappe.find((x) => x.numero === activeStopNumber);
    return t && L.latLng(t.latitudine, t.longitudine);
  };
  /* Dove cadrebbe lo spillo e dove deve stare: misure che non dipendono dalle animazioni in corso. */
  const spazio = () => {
    const { x: largo, y: alto } = map.getSize();
    const fondo = Math.min(alto, window.innerHeight - pannello.offsetHeight - map.getContainer().getBoundingClientRect().top);
    const cima = didascalia && !didascalia.hidden ? didascalia.offsetTop + didascalia.offsetHeight : 96;
    return { largo, alto, fondo, cima: Math.min(cima + 48, fondo - 70), sinistra: guida.offsetWidth, testa: fondo - 12 - guida.offsetHeight };
  };
  const coperto = (q, a) =>
    q.x < 24 || q.x > a.largo - 24 || q.y < a.cima || q.y > a.fondo - 16 || (q.x < a.sinistra + 12 && q.y > a.testa);
  const punto = (centro, zoom) =>
    map.project(spillo(), zoom).subtract(map.project(L.latLng(centro), zoom)).add(map.getSize().divideBy(2));
  const correggi = (centro, zoom) => {
    const a = spazio();
    if (!coperto(punto(centro, zoom), a)) return null;
    const meta = L.point((a.sinistra + a.largo) / 2, (a.cima + a.fondo) / 2);
    let migliore = null;
    /* Ai margini della mappa consentita serve avvicinarsi un po' per avere spazio di manovra. */
    for (let z = zoom; z <= Math.min(zoom + 2, map.getMaxZoom()); z += 0.5) {
      const c = clampMapCameraCenter(
        ((p) => [p.lat, p.lng])(map.unproject(map.project(spillo(), z).subtract(meta).add(map.getSize().divideBy(2)), z)), z);
      migliore = [c, z];
      if (!coperto(punto(c, z), a)) break;
    }
    return migliore;
  };
  const vola = map.flyTo;
  map.flyTo = function (centro, zoom = map.getZoom(), opzioni) {
    const nuovo = attiva() && spillo() && correggi(centro, zoom);
    return vola.call(this, ...(nuovo || [centro, zoom]), opzioni);
  };
  /* All'apertura della mappa, o quando cambia tappa, nessuno la sposta: controllo a pannello fermo. */
  let attesa = 0;
  const controlla = () => {
    clearTimeout(attesa);
    attesa = setTimeout(() => {
      if (attiva() && spillo() && correggi(map.getCenter(), map.getZoom()))
        map.flyTo(map.getCenter(), map.getZoom(), { animate: !matchMedia("(prefers-reduced-motion: reduce)").matches, duration: 0.6 });
    }, 750);
  };
  new MutationObserver(controlla).observe(document.getElementById("player-overlay"), { attributeFilter: ["class"] });
  document.addEventListener("play", controlla, true);
  window.addEventListener("resize", controlla);
}

liberaSpillo(); // serve anche quando la mascotte resta un'immagine

/* L'immagine ferma torna subito visibile se il 3D non parte. */
const mostraFerma = () => {
  document.documentElement.classList.remove("arrivo-3d");
};
let ripartenze = 0;
const riparti = () => {
  ripartenze += 1;
  if (ripartenze <= 3 && adatto()) setTimeout(parti, 600);
};
const parti = () => avvia().catch((errore) => {
    mostraFerma();
    console.warn("Mascotte 3D non disponibile:", errore);
  });
if (adatto()) {
  if ("requestIdleCallback" in window) requestIdleCallback(parti, { timeout: 500 });
  else setTimeout(parti, 150);
} else mostraFerma();
