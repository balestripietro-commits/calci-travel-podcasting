// Nei siti che ricevono il codice comune, ferma la pubblicazione se un file comune è stato modificato a mano.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

if (!existsSync("comune.lock.json")) {
  console.log("Questo repo è la fonte del codice comune: niente da confrontare.");
} else {
  const { file } = JSON.parse(readFileSync("comune.lock.json", "utf8"));
  const diversi = Object.entries(file).filter(([f, h]) => !existsSync(f) || createHash("sha256").update(readFileSync(f)).digest("hex") !== h);
  for (const [f] of diversi) console.log(`  MODIFICATO QUI  ${f}`);
  console.log(diversi.length ? "Questi file si modificano in vicopisano-travel-podcasting (SITO_COMUNE.md), poi si portano qui." : `Codice comune a posto: ${Object.keys(file).length} file.`);
  process.exitCode = diversi.length ? 1 : 0;
}
