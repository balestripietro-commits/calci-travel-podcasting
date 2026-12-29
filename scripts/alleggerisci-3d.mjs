// Prepara per i telefoni una copia più leggera del modello 3D e dei segni (assets/mascotte-3d/telefono/).
// Geometria e movimenti restano identici (compressione meshopt senza perdita, poi gzip); si dimezza solo il lato delle immagini più grandi.
// Da rilanciare ogni volta che cambia mascotte.glb o un file in lis/ e is/:
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
//   node scripts/alleggerisci-3d.mjs
import { mkdirSync, readFileSync, readdirSync, existsSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const base = "assets/mascotte-3d";
const uscita = path.join(base, "telefono");
rmSync(uscita, { recursive: true, force: true });
const file = ["mascotte.glb", ...["lis", "is"].flatMap((d) => (existsSync(path.join(base, d)) ? readdirSync(path.join(base, d)).filter((f) => f.endsWith(".glb")).map((f) => `${d}/${f}`) : []))];
let prima = 0;
let dopo = 0;
for (const f of file) {
  const documento = await io.read(path.join(base, f));
  if (f === "mascotte.glb") await documento.transform(textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 88 }));
  documento.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const dati = gzipSync(await io.writeBinary(documento), { level: 9 });
  mkdirSync(path.dirname(path.join(uscita, f)), { recursive: true });
  writeFileSync(path.join(uscita, `${f}.gz`), dati);
  prima += readFileSync(path.join(base, f)).length;
  dopo += dati.length;
}
console.log(`${file.length} file: da ${(prima / 1e6).toFixed(1)} MB a ${(dopo / 1e6).toFixed(1)} MB.`);
