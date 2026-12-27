/* Mascotte 3D: si sovrappone alle immagini della mascotte e ne segue gli stati, senza toccare app.js.
   - bocca: curve continue in assets/mascotte-3d/voce/<traccia>.json (solo italiano);
     dove mancano si usa l'attributo data-mouth-frame scritto da app.js (forme A-H e X)
   - gesti: classi già usate dal sito (is-speaking, is-greeting, is-hopping, ...)
   Se WebGL manca, il movimento è ridotto o la connessione è a risparmio dati, restano le immagini. */
const BASE = "assets/mascotte-3d/";
const VERSIONE = "20261227-3d";
const CANALI = ["apri", "stringi", "largo", "alza", "abbassa", "premi", "ciglia"];
/* Quanto ogni forma Rhubarb muove i canali della bocca. Stessi valori di campi.py. */
const FORME = {
  X: {},
  A: { premi: 1 },
  B: { apri: 0.14, largo: 0.25, alza: 0.25, abbassa: 0.25 },
  C: { apri: 0.45, largo: 0.2, alza: 0.35, abbassa: 0.2 },
  D: { apri: 1, alza: 0.4, largo: 0.1 },
  E: { apri: 0.5, stringi: 0.45 },
  F: { apri: 0.2, stringi: 1 },
  G: { apri: 0.05, alza: 0.55, abbassa: 0.1 },
  H: { apri: 0.42, largo: 0.1, alza: 0.35 },
};
const FPS = 30;
/* Margine attorno all'immagine quadrata, per non tagliare le braccia alzate. */
const LARGO = 1.6;
const ALTO = 1.24;

const url = (nome) => `${BASE}${nome}?v=${VERSIONE}`;
const movimentoRidotto = window.matchMedia("(prefers-reduced-motion: reduce)");

function adatto() {
  if (movimentoRidotto.matches || navigator.connection?.saveData) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  try {
    const prova = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    prova?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(prova);
  } catch {
    return false;
  }
}

async function avvia() {
  const immagini = ["hero-mascot", "map-explore-mascot-image", "detail-mascot-image"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!immagini.length) return;

  const T = await import(`./${url("three-ridotto.js")}`);
  const texture = new T.TextureLoader();
  const [gltf, corpo, pelle] = await Promise.all([
    new T.GLTFLoader().loadAsync(url("mascotte.glb")),
    texture.loadAsync(url("corpo.webp")),
    texture.loadAsync(url("bocca.webp")),
  ]);

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NoToneMapping;
  for (const t of [corpo, pelle]) {
    t.flipY = false;
    t.anisotropy = 4;
  }
  corpo.colorSpace = pelle.colorSpace = T.SRGBColorSpace;

  const scena = new T.Scene();
  const modello = gltf.scene;
  scena.add(modello);
  const bocca = [];
  const palpebre = [];
  modello.traverse((nodo) => {
    if (!nodo.isMesh) return;
    nodo.frustumCulled = false;
    if (nodo.material.name === "Corpo") {
      nodo.material.map = corpo;
      nodo.material.needsUpdate = true;
    } else if (nodo.material.name === "Pelle bocca") {
      nodo.material.map = pelle;
      nodo.material.needsUpdate = true;
    }
    const forme = nodo.morphTargetDictionary;
    if (forme && "chiusa" in forme) palpebre.push(nodo);
    else if (forme) bocca.push(nodo);
  });

  scena.add(new T.HemisphereLight(0xfffaf2, 0xd8cab8, 2.25));
  const luce = (colore, forza, x, y, z) => {
    const l = new T.DirectionalLight(colore, forza);
    l.position.set(x, y, z);
    scena.add(l);
  };
  luce(0xfff6ea, 1.8, -1.3, 1.7, 1.9);
  luce(0xeaf2ff, 0.45, 1.7, 1, 1.6);
  luce(0xfff0d8, 0.9, 0.6, 1.7, -1.8);

  const camera = new T.PerspectiveCamera((2 * Math.atan(0.54 / 4) * 180) / Math.PI, 1, 0.5, 10);
  camera.position.set(0, 0.72, 4);
  camera.lookAt(0, 0.497, 0);

  /* --- gesti --- */
  const mixer = new T.AnimationMixer(modello);
  const clip = Object.fromEntries(gltf.animations.map((a) => [a.name, mixer.clipAction(a)]));
  const ciclici = new Set(["attesa", "parla", "cammina"]);
  let attivo = null;
  let gesto = null;

  function passaA(nome, sfuma = 0.28) {
    const nuovo = clip[nome];
    if (!nuovo || nuovo === attivo) return;
    nuovo.reset();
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
    passaA(nome, 0.18);
  }
  mixer.addEventListener("finished", () => {
    gesto = null;
    passaA(base());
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
    const h = p.img.offsetHeight;
    if (!w || !h) return;
    const lato = getComputedStyle(p.img).objectFit === "cover" ? Math.max(w, h) : Math.min(w, h);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    Object.assign(p.tela.style, {
      width: `${lato * LARGO}px`,
      height: `${lato * ALTO}px`,
      left: `${p.img.offsetLeft + w / 2 - (lato * LARGO) / 2}px`,
      top: `${p.img.offsetTop + h - lato * ALTO}px`,
    });
    p.lato = Math.min(720, Math.round(lato * dpr));
    const larga = Math.round(p.lato * LARGO);
    const alta = Math.round(p.lato * ALTO);
    if (p.tela.width === larga && p.tela.height === alta) return; // riassegnarle svuoterebbe la tela
    p.tela.width = larga;
    p.tela.height = alta;
  }

  function disegna(p) {
    const { width: w, height: h } = p.tela;
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    camera.setViewOffset(p.lato, p.lato, (-(LARGO - 1) / 2) * p.lato, -(ALTO - 1) * p.lato, w, h);
    renderer.render(scena, camera);
    p.penna.clearRect(0, 0, w, h);
    p.penna.drawImage(renderer.domElement, 0, 0);
  }

  /* --- ascolto degli stati del sito --- */
  let tocchi = 0;
  const reazioni = {
    "is-greeting": () => fai("saluto"),
    "is-hopping": () => fai(tocchi++ % 2 ? "esulta" : "saluto"),
    "is-hero-tap-reaction": () => fai(tocchi++ % 2 ? "esulta" : "saluto"),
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
    if (!gesto) passaA(base());
  });
  const opzioni = { attributes: true, attributeFilter: ["class"], attributeOldValue: true };
  posti.forEach((p) => {
    osserva.observe(p.contenitore, opzioni);
    osserva.observe(p.img, opzioni);
  });
  osserva.observe(document.body, opzioni);

  /* --- voce: curve della traccia in riproduzione --- */
  const ANTICIPO = 0.03;
  const curve = new Map();
  let audio = null;

  function caricaVoce(elemento) {
    audio = elemento;
    const traccia = elemento.dataset.mouthCues?.split("/").pop().split("?")[0];
    if (!traccia || curve.has(traccia) || /_(ar|de|en|es|fr|pt|ru|zh)\.json$/.test(traccia)) return;
    curve.set(traccia, null);
    fetch(url(`voce/${traccia}`))
      .then((r) => (r.ok ? r.json() : null))
      .then((dati) => curve.set(traccia, dati))
      .catch(() => curve.delete(traccia));
  }
  document.addEventListener("play", (e) => e.target instanceof HTMLAudioElement && caricaVoce(e.target), true);
  for (const a of document.querySelectorAll("audio")) if (!a.paused) caricaVoce(a);

  function leggiVoce() {
    const dati = audio && !audio.paused && curve.get(audio.dataset.mouthCues?.split("/").pop().split("?")[0]);
    if (!dati) return null;
    const punto = (audio.currentTime + ANTICIPO) * dati.fps;
    const f = Math.floor(punto);
    if (f + 1 >= dati.n) return null;
    const valore = (riga, i) => (riga.charCodeAt(i) - 48) / 63;
    return dati.dati.map((riga) => valore(riga, f) * (f + 1 - punto) + valore(riga, f + 1) * (punto - f));
  }

  /* --- ciclo --- */
  const pesi = Object.fromEntries(CANALI.map((c) => [c, 0]));
  let ultimo = 0;
  let occhi = 1.5;
  let fermo = false;

  function aggiorna(dt) {
    const daVoce = parla() ? leggiVoce() : null;
    const forma = parla() ? immagini[0].dataset.mouthFrame : "X";
    const k = 1 - Math.exp(-dt / (daVoce ? 0.018 : 0.05));
    CANALI.forEach((c, i) => {
      const meta = daVoce ? daVoce[i] : (FORME[forma]?.[c] ?? 0);
      pesi[c] += (meta - pesi[c]) * k;
    });
    const lingua = !daVoce && forma === "H" ? 1 : 0;
    for (const nodo of bocca) {
      for (const [nome, i] of Object.entries(nodo.morphTargetDictionary)) {
        nodo.morphTargetInfluences[i] = nome === "su" ? lingua : nome === "guance" ? pesi.largo * 0.6 : (pesi[nome] ?? 0);
      }
    }
    occhi -= dt;
    if (occhi < -0.2) occhi = 2 + Math.random() * 2.6;
    const chiusi = occhi < 0 ? Math.sin((Math.min(0.2, -occhi) / 0.2) * Math.PI) : 0;
    for (const p of palpebre) p.morphTargetInfluences[0] = Math.min(1, chiusi * 1.3);
    mixer.update(dt);
  }

  function ciclo(ora) {
    if (fermo) return;
    requestAnimationFrame(ciclo);
    const dt = (ora - ultimo) / 1000;
    if (document.hidden || dt < 1 / FPS - 0.004) return;
    ultimo = ora;
    aggiorna(Math.min(dt, 0.1));
    for (const p of posti) {
      if (p.inVista && p.lato && p.img.offsetWidth) disegna(p);
    }
  }

  function spegni() {
    fermo = true;
    document.documentElement.classList.remove("mascotte-3d");
    osserva.disconnect();
    posti.forEach((p) => p.tela.remove());
    renderer.dispose();
  }
  renderer.domElement.addEventListener("webglcontextlost", spegni);
  movimentoRidotto.addEventListener("change", (e) => e.matches && spegni());

  posti.forEach(disponi);
  passaA("attesa", 0);
  aggiorna(0);
  /* Il disegno 2D resta finché il 3D non è davvero pronto: niente vuoti sui telefoni lenti. */
  await renderer.compileAsync(scena, camera);
  posti.forEach((p) => p.lato && disegna(p));
  const contesto = renderer.getContext();
  contesto.readPixels(0, 0, 1, 1, contesto.RGBA, contesto.UNSIGNED_BYTE, new Uint8Array(4));
  await new Promise((fatto) => requestAnimationFrame(() => requestAnimationFrame(fatto)));
  if (fermo) return;
  document.documentElement.classList.add("mascotte-3d");
  requestAnimationFrame(ciclo);
  /* Saluto d'ingresso, se il visitatore non ha già premuto play. */
  window.setTimeout(() => !parla() && fai("saluto"), 700);
}

if (adatto()) {
  const parti = () => avvia().catch((errore) => console.warn("Mascotte 3D non disponibile:", errore));
  const calma = () => ("requestIdleCallback" in window ? requestIdleCallback(parti, { timeout: 2500 }) : setTimeout(parti, 400));
  if (document.readyState === "complete") calma();
  else window.addEventListener("load", calma, { once: true });
}
