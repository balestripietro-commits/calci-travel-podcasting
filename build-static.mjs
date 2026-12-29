import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve(process.env.NETLIFY_PUBLISH_DIR || "dist");
const rootFiles = [
  "index.html",
  "404.html",
  "app.js",
  "style.css",
  "design-system.css",
  "theme-calci.css",
  "logo_calci.png",
  "mascotte_calci.webp",
  "brand-extras.js",
  "brand-guide.js",
  "tp-controlli.js",
  "tp-avvio.js",
  "tp-dominio.js",
  "tp-sito.js",
  "tp-controlli.css",
  "mascotte-3d.js",
  "mascotte-3d-avvio.js",
  "mascotte-3d.css",
  "fonts-google.css",
];
const runtimeDirectories = ["audio"];
const runtimeAssetDirectories = ["assets/leaflet", "assets/mascotte-mouth", "assets/mascotte-3d", "assets/stops", "assets/fonts", "assets/lock", "assets/icone"];
const runtimeAssetFiles = ["assets/stemma-calci.png", "assets/og-calci.jpg"];
const stopArtworkPattern = /^tappa_\d+_.+\.webp$/i;

const rootEntries = await readdir(".", { withFileTypes: true });
const stopArtworkFiles = rootEntries
  .filter((entry) => entry.isFile() && stopArtworkPattern.test(entry.name))
  .map((entry) => entry.name)
  .sort();

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const file of [...rootFiles, ...stopArtworkFiles]) {
  await cp(file, path.join(outputDirectory, file));
}

for (const directory of runtimeDirectories) {
  await cp(directory, path.join(outputDirectory, directory), { recursive: true });
}

for (const directory of runtimeAssetDirectories) {
  await cp(directory, path.join(outputDirectory, directory), { recursive: true });
}
for (const file of runtimeAssetFiles) {
  await cp(file, path.join(outputDirectory, file));
}

console.log(`Static site prepared in ${path.relative(process.cwd(), outputDirectory) || "."}`);
