// Converts Blender renders into web posters.
// Run: node blender/posters.mjs [product]   (cottonseed by default; others read blender/renders/<product>/)
import sharp from "sharp";
import { readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const product = process.argv[2] ?? "cottonseed";
const src = product === "cottonseed" ? join(here, "renders") : join(here, "renders", product);
const out = join(here, "..", "public", "posters", product);
// The mustard field is far busier than a tin; a lower quality keeps its first poster near the others' size.
const quality = { mustard: 38 }[product] ?? 74;
mkdirSync(out, { recursive: true });

for (const f of readdirSync(src)) {
  const m = f.match(/^beat-(\d)-([a-z]+)-(portrait|landscape)\.png$/);
  if (!m) continue;
  const name = `beat-${m[1]}-${m[3]}.webp`;
  const width = m[3] === "portrait" ? 720 : 1600;
  await sharp(join(src, f)).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(join(out, name));
  console.log("poster", name);
}
// The home hero still is no longer rendered here: it is a capture of the live hero scene
// (same GLB), so the still and the 3D match exactly. See scripts/capture-hero-poster.mjs.

