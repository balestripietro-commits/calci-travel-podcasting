// Prepara il sito in dist/: copia i file, genera le pagine dai modelli. Uguale per tutti i Comuni.
import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { genera } from "./scripts/genera.mjs";

const uscita = path.resolve(process.env.NETLIFY_PUBLISH_DIR || "dist");
const { slug } = JSON.parse(await readFile("sito/dati.json", "utf8"));
const servizio = new Set(["build-static.mjs", "dev-server.mjs", "playwright.config.mjs"]);
/* Dalla radice va online il codice, il tema, il logo, la mascotte e le foto delle tappe. */
const radice = (await readdir(".", { withFileTypes: true }))
  .filter((f) => f.isFile() && !servizio.has(f.name))
  .map((f) => f.name)
  .filter((n) => /\.(js|css)$/.test(n) || new RegExp(`^(tappa_\\d+_.+|logo_${slug}|mascotte_${slug})\\.(webp|png)$`, "i").test(n));

await rm(uscita, { recursive: true, force: true });
await mkdir(uscita, { recursive: true });
for (const f of radice) await cp(f, path.join(uscita, f));
await cp("modello/guida.css", path.join(uscita, "guida.css"));
for (const d of ["assets", "audio", "condivisione"]) if (existsSync(d)) await cp(d, path.join(uscita, d), { recursive: true, filter: (f) => f !== path.join("assets", "stops") }); // le foto originali restano solo nel repo
const { pagine } = genera(uscita);
console.log(`Sito di ${slug} pronto in ${path.relative(process.cwd(), uscita) || "."}: ${pagine} pagine indicizzabili.`);
