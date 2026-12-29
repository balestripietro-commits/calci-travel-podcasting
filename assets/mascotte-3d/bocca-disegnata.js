/* Bocca disegnata: il viso è liscio e la bocca la calcola la scheda grafica, sempre nitida.
   Misure in metri del modello; le forme si mescolano fra loro, quindi niente scatti. */
const BASE = { brunelleschi: { z: 0.7405, lift: 0.0058, toppa: 0.7428 }, bruno: { z: 0.7365, lift: 0.0066, toppa: 0.7385 } };

/* w: mezza larghezza, su/giu: apertura sopra e sotto la linea, lift: angoli in su,
   tondo: 0 sorriso a D, 1 ovale, lin: quanto la lingua riempie il fondo, punta: lingua alzata, labbro: labbro inferiore sotto quello di sopra */
const RIPOSO = { w: 0.0335, su: 0, giu: 0, lift: 0, tondo: 0, lin: 0.3, punta: 0, labbro: 0, preme: 0 };
const FORME = {
  A: { w: 0.0305, su: 0.0030, giu: 0.0148, lift: 0.0004, tondo: 0.18, lin: 0.36 },
  E: { w: 0.0330, su: 0.0022, giu: 0.0098, lift: 0.0006, tondo: 0.05, lin: 0.44 },
  I: { w: 0.0355, su: 0.0014, giu: 0.0066, lift: 0.0012, tondo: 0, lin: 0.50 },
  O: { w: 0.0165, su: 0.0072, giu: 0.0098, lift: -0.0054, tondo: 1, lin: 0.26 },
  U: { w: 0.0115, su: 0.0052, giu: 0.0066, lift: -0.0056, tondo: 1, lin: 0.12 },
  P: { w: 0.0310, su: 0, giu: 0, lift: -0.0012, tondo: 0, lin: 0.3, preme: 1 },
  F: { w: 0.0290, su: 0.0020, giu: 0.0012, lift: -0.0006, tondo: 0, lin: 0, labbro: 1 },
  L: { w: 0.0300, su: 0.0024, giu: 0.0092, lift: -0.0010, tondo: 0.12, lin: 0.42, punta: 0.75 },
  S: { w: 0.0325, su: 0.0012, giu: 0.0046, lift: 0.0002, tondo: 0, lin: 0.55 },
  C: { w: 0.0195, su: 0.0056, giu: 0.0068, lift: -0.0044, tondo: 0.75, lin: 0.3 },
};
const SORRISO = { w: 0.0036, lift: 0.0034 };
/* Stili: contorno, rosa delle labbra, rilievo del labbro di sotto. */
export const STILI = {
  disegnata: { bordo: 0.42, rosa: 0.10, rilievo: 0.12 },
  labbra: { bordo: 0.30, rosa: 0.95, rilievo: 1.15 },
};

const TESTA = /* glsl */ `
uniform vec4 uA; uniform vec4 uB; uniform vec4 uC; uniform vec4 uS;
float bProf(float u, float a, float b) { float k = 1.0 - pow(min(abs(u), 1.0), a); return k <= 0.0 ? 0.0 : pow(k, b); }
float bLinea(float x) { float w = uA.x; return uB.x + uA.w * min(x * x / (0.0335 * 0.0335), 1.8 * w * w / (0.0335 * 0.0335)); }
float bSopra(float x) { float u = x / uA.x; return bLinea(x) + uA.y * bProf(u, mix(2.0, 2.0, uB.y), mix(0.95, 0.5, uB.y)); }
float bSotto(float x) { float u = x / uA.x; return bLinea(x) - uA.z * bProf(u, mix(2.3, 2.0, uB.y), mix(0.78, 0.5, uB.y)); }
float bFascia(float a, float b, float d) { return smoothstep(a - b, a, d) * (1.0 - smoothstep(a, a + b, d)); }
`;
const CORPO = /* glsl */ `
{
  float x = mix(-0.07, 0.07, vMapUv.x), z = mix(0.775, 0.695, vMapUv.y);
  float w = uA.x, e = 0.0006, ax = abs(x), px = max(fwidth(x), fwidth(z)) + 1e-6;
  float xc = clamp(x, -w * 0.995, w * 0.995);
  float s1 = bSopra(xc), s2 = bSotto(xc), li = bLinea(xc);
  float p1 = (bSopra(clamp(xc + e, -w, w)) - bSopra(clamp(xc - e, -w, w))) / (2.0 * e);
  float p2 = (bSotto(clamp(xc + e, -w, w)) - bSotto(clamp(xc - e, -w, w))) / (2.0 * e);
  float t = clamp(1.0 - ax / w, 0.0, 1.0), pien = smoothstep(0.0, 0.42, t);
  float riga = (0.00072 + 0.00025 * uC.z) * smoothstep(0.0, 0.5, t) + 0.00010;   /* linea a bocca chiusa */
  float dS = (s1 + riga - z) / sqrt(1.0 + p1 * p1), dG = (z - s2 + riga) / sqrt(1.0 + p2 * p2);
  float d = min(dS, dG);                               /* >0 dentro la bocca */
  if (ax > w) d = -length(vec2(ax - w, z - li));
  float aperto = smoothstep(0.0012, 0.0050, uA.y + uA.z);
  float dentro = smoothstep(-0.6 * px, 0.6 * px, d) * mix(smoothstep(0.0, 0.16, t), 1.0, aperto);
  vec3 pelle = diffuseColor.rgb;

  /* ombre morbide sulla pelle: angoli, sotto il labbro, contorno */
  float ang = length(vec2(ax - w * 1.01, (z - li) * 0.85));
  pelle *= 1.0 - vec3(0.20, 0.34, 0.36) * exp(-pow(ang / 0.0042, 2.0)) * mix(0.75, 0.40, uB.y);
  float sotto = s2 - riga - z, sopra = z - s1 - riga, lat = smoothstep(0.02, 0.55, t);
  float lb = uS.z;
  float corpoG = smoothstep(-0.0004, 0.0008, sotto) * (1.0 - smoothstep(0.0036, 0.0074, sotto)) * lat;
  float corpoS = smoothstep(-0.0004, 0.0008, sopra) * (1.0 - smoothstep(0.0016, 0.0044, sopra)) * lat;
  vec3 rosa = vec3(0.90, 0.60, 0.56);
  pelle *= mix(vec3(1.0), rosa, uS.y * (corpoG + 0.8 * corpoS));
  pelle *= 1.0 + lb * 0.16 * exp(-pow((sotto - 0.0026) / 0.0014, 2.0)) * lat;
  pelle *= 1.0 - vec3(0.14, 0.20, 0.21) * (0.30 + 0.70 * lb) * exp(-pow((sotto - 0.0088) / 0.0030, 2.0)) * smoothstep(0.15, 0.85, t);
  float bordo = exp(-pow(max(-d, 0.0) / 0.0011, 2.0)) * mix(smoothstep(0.0, 0.3, t), 1.0, aperto);
  pelle *= 1.0 - vec3(0.62, 0.86, 0.88) * uS.x * bordo * (0.55 + 0.45 * step(z, s1 + 1.0) * smoothstep(-0.001, 0.001, z - li));
  /* F e V: il labbro di sotto sale a coprire l'apertura */
  /* interno: più scuro in alto, bordeaux in basso */
  float hh = max(s1 - s2, 0.0006), q = clamp((z - s2) / hh, 0.0, 1.0);
  vec3 cavo = mix(vec3(0.118, 0.020, 0.024), vec3(0.030, 0.006, 0.009), smoothstep(0.05, 0.85, q));
  cavo = mix(vec3(0.150, 0.048, 0.036), cavo, aperto);   /* chiusa: linea calda, non nera */
  /* lingua */
  float bl = bSotto(0.0), th = uB.z * (bSopra(0.0) - bl), lw = w * mix(0.74, 0.80, uB.y);
  float punta = uB.w * (bSopra(0.0) - bl) * 0.42 * exp(-pow(x / (w * 0.52), 2.0));
  float zl = bl + th * (1.0 - pow(abs(x) / lw, 2.4)) + punta;
  float dl = zl - z, m = smoothstep(-px, px, dl) * aperto * (1.0 - smoothstep(lw * 0.90, lw, ax));
  vec3 lingua = vec3(0.560, 0.120, 0.100) * (0.62 + 0.38 * smoothstep(0.0, 0.0032, dl)) * (1.0 - 0.22 * exp(-pow(x / 0.0012, 2.0)) * smoothstep(0.001, 0.004, dl));
  lingua *= 0.78 + 0.22 * smoothstep(0.0, 0.45, 1.0 - ax / lw);
  cavo = mix(cavo, lingua, m);
  cavo *= 1.0 - 0.45 * exp(-pow(max(dS, 0.0) / 0.0022, 2.0)) * aperto;   /* ombra del labbro di sopra */
  diffuseColor.rgb = mix(pelle, cavo, dentro);
  /* il bordo della toppa sfuma nel viso: nessuna cucitura */
  float zc = uC.x - 0.0105, dz = z - zc;
  float rag = length(vec2(x / 0.0690, dz / (dz > 0.0 ? 0.0250 + 0.0090 * smoothstep(0.026, 0.042, ax) : 0.0265)));
  diffuseColor.a *= 1.0 - smoothstep(0.85, 0.98, rag);
}
`;

const IMPRONTA = [...(TESTA + CORPO)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/* Il nome del materiale dice di chi è la bocca: "Bocca disegnata bruno". */
export function boccaDisegnata(mesh, chi = mesh.material.name.split(" ").pop(), stile = "disegnata") {
  const u = { uA: { value: [0, 0, 0, 0] }, uB: { value: [0, 0, 0, 0] }, uC: { value: [0, 0, 0, 0] }, uS: { value: [0, 0, 0, 0] } };
  const st = STILI[stile];
  u.uS.value = [st.bordo, st.rosa, st.rilievo, 0];
  const mat = mesh.material.clone();
  mat.transparent = true;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${TESTA}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${CORPO}`);
  };
  mat.customProgramCacheKey = () => "bocca-disegnata" + IMPRONTA;
  mesh.material = mat;
  const b = BASE[chi];
  /* pesi: { A: 0..1, ..., su, sorriso, apri } */
  return (pesi) => {
    let tot = 0;
    for (const n in FORME) tot += pesi[n] ?? 0;
    const f = tot > 1 ? 1 / tot : 1;
    const p = { ...RIPOSO };
    for (const n in FORME) {
      const q = (pesi[n] ?? 0) * f;
      if (q) for (const c in RIPOSO) p[c] += q * ((FORME[n][c] ?? 0) - RIPOSO[c]);
    }
    const so = pesi.sorriso ?? 0;
    p.w += SORRISO.w * so * (1 - p.tondo);
    const lift = b.lift + p.lift + SORRISO.lift * so * (1 - p.tondo);
    u.uA.value = [p.w, p.su, p.giu, lift];
    u.uB.value = [b.z, p.tondo, p.lin, Math.min(1, p.punta + 0.5 * (pesi.su ?? 0))];
    u.uC.value = [b.toppa, p.labbro, p.preme, 0];
  };
}
