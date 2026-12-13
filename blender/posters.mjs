// Converts Blender renders into web posters.  Run: node blender/posters.mjs
import sharp from "sharp";
import { readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "renders");
const out = join(here, "..", "public", "posters", "cottonseed");
const img = join(here, "..", "public", "images");
mkdirSync(out, { recursive: true });
mkdirSync(img, { recursive: true });

for (const f of readdirSync(src)) {
  const m = f.match(/^beat-(\d)-([a-z]+)-(portrait|landscape)\.png$/);
  if (!m) continue;
  const name = `beat-${m[1]}-${m[3]}.webp`;
  const width = m[3] === "portrait" ? 900 : 1600;
  await sharp(join(src, f)).resize({ width }).webp({ quality: 74 }).toFile(join(out, name));
  console.log("poster", name);
}
await sharp(join(src, "hero-jerrycan.png")).resize({ width: 720 }).webp({ quality: 80, alphaQuality: 90 }).toFile(join(img, "hero-jerrycan.webp"));
console.log("hero done");
