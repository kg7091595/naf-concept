// Builds the concept label textures used by the Blender models and the site.
// Run from the repo root:  node blender/labels/make-labels.mjs
//
// Rules for every label (see DECISIONS.md, decision 5):
// - brand name and product name only, set in type; the real logos are NOT redrawn
// - no claims, no licence numbers, no nutrition table
// - every label carries "Concept label. Not final artwork."
//
// Text is shaped by Pango/HarfBuzz inside sharp, so Devanagari renders correctly.

// Pango finds the fonts through fonts.conf (set before sharp loads).
process.env.FONTCONFIG_FILE ??= new URL("./fonts.conf", import.meta.url).pathname;
const { default: sharp } = await import("sharp");
const opentypeMod = await import("opentype.js");
const opentype = opentypeMod.parse ? opentypeMod : opentypeMod.default;
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const OUT_PNG = join(here, "out");
const OUT_WEB = join(root, "public", "models", "labels");
mkdirSync(OUT_PNG, { recursive: true });
mkdirSync(OUT_WEB, { recursive: true });

const F = (p) => join(root, "node_modules", "@expo-google-fonts", p);
const FONTS = {
  display: { file: F("eczar/800ExtraBold/Eczar_800ExtraBold.ttf"), family: "Eczar Ultra-Bold" },
  displayBold: { file: F("eczar/700Bold/Eczar_700Bold.ttf"), family: "Eczar Bold" },
  text: { file: F("mukta/600SemiBold/Mukta_600SemiBold.ttf"), family: "Mukta Semi-Bold" },
  textBold: { file: F("mukta/700Bold/Mukta_700Bold.ttf"), family: "Mukta Bold" },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Eczar (display) is drawn as vector outlines with opentype.js: Pango could not load it.
// Mukta (text) goes through Pango, which shapes Devanagari correctly.
const outlineFonts = {};
function outlineFont(key) {
  outlineFonts[key] ??= opentype.parse(readFileSync(FONTS[key].file).buffer);
  return outlineFonts[key];
}

/** Render one line of text to a PNG buffer. */
async function text(str, font, size, color, { letter = 0 } = {}) {
  if (font === "display" || font === "displayBold") {
    const f = outlineFont(font);
    const path = f.getPath(str, 0, 0, size, { kerning: true, letterSpacing: letter / size });
    const bb = path.getBoundingBox();
    // crop to the ink so "top" means the visual top of the letters
    const pad = Math.ceil(size * 0.04);
    const w = Math.ceil(bb.x2 - bb.x1) + pad * 2;
    const h = Math.ceil(bb.y2 - bb.y1) + pad * 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g transform="translate(${pad - bb.x1},${pad - bb.y1})"><path d="${path.toPathData(2)}" fill="${color}"/></g></svg>`;
    const data = await sharp(Buffer.from(svg)).png().toBuffer();
    return { data, w, h };
  }
  const f = FONTS[font];
  const markup = `<span foreground="${color}"${letter ? ` letter_spacing="${letter * 1024}"` : ""}>${esc(str)}</span>`;
  const { data, info } = await sharp({
    text: { text: markup, font: `${f.family} ${size}`, fontfile: f.file, rgba: true, dpi: 72 },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Place text horizontally centred in a column [x0, x0+w) at baseline-ish top y. */
async function centred(layers, str, font, size, color, x0, w, y, opts) {
  const t = await text(str, font, size, color, opts);
  let input = t.data;
  let tw = t.w;
  if (tw > w - 24) {
    // shrink to fit the panel rather than overflow
    const scale = (w - 24) / tw;
    input = await sharp(t.data).resize(Math.round(t.w * scale), Math.round(t.h * scale)).png().toBuffer();
    tw = Math.round(t.w * scale);
  }
  layers.push({ input, left: Math.round(x0 + (w - tw) / 2), top: Math.round(y) });
  return Math.round(t.h * (tw / t.w));
}

const BRANDS = {
  vivalite: {
    name: "Viva Lite",
    tag: "GEM",
    ink: "#2B2869",
    paper: "#EEF5FB",
    band: "#2B2869",
    bandInk: "#FFFFFF",
    accent: "#F2C230",
    accentInk: "#2B2869",
  },
  wealthy: {
    name: "Wealthy",
    tag: null,
    ink: "#F6E9CF",
    paper: "#6B1B2A",
    band: "#4C111D",
    bandInk: "#F6E9CF",
    accent: "#C99A3B",
    accentInk: "#3A0C15",
  },
};

const PRODUCT = { en: "Refined cottonseed oil", hi: "रिफाइंड बिनौला तेल", word: "बिनौला" };
const CONCEPT = "Concept label. Not final artwork.";
const MAKER = "National Agro Foods";
const PLACE = "Village Chang, Bhiwani, Haryana";

/** A front panel: brand, product, size. Laid out top to bottom with a cursor. */
async function frontPanel(layers, svg, b, x, w, h, size) {
  const band = Math.round(h * 0.11);
  const u = Math.min(w, h * 0.78); // type unit, so wide decals don't overflow
  svg.push(`<rect x="${x}" y="0" width="${w}" height="${band}" fill="${b.band}"/>`);
  svg.push(`<rect x="${x}" y="${h - band}" width="${w}" height="${band}" fill="${b.band}"/>`);
  await centred(layers, MAKER, "text", Math.round(band * 0.42), b.bandInk, x, w, band * 0.26);
  let y = band + u * 0.12;
  y += await centred(layers, b.name, "display", Math.round(u * 0.21), b.ink, x, w, y);
  y += u * 0.05;
  if (b.tag) {
    const cw = u * 0.3;
    const ch = u * 0.11;
    svg.push(`<rect x="${x + (w - cw) / 2}" y="${y}" width="${cw}" height="${ch}" rx="${ch / 2}" fill="${b.accent}"/>`);
    await centred(layers, b.tag, "displayBold", Math.round(ch * 0.55), b.accentInk, x, w, y + ch * 0.27, { letter: 4 });
    y += ch + u * 0.05;
  } else {
    svg.push(`<rect x="${x + (w - u * 0.4) / 2}" y="${y + u * 0.02}" width="${u * 0.4}" height="4" fill="${b.accent}"/>`);
    y += u * 0.08;
  }
  y += (await centred(layers, PRODUCT.en, "text", Math.round(u * 0.075), b.ink, x, w, y)) + u * 0.015;
  await centred(layers, PRODUCT.hi, "text", Math.round(u * 0.075), b.ink, x, w, y);
  // pack size sits on the bottom band
  const sizePx = Math.round(u * 0.19);
  await centred(layers, size, "displayBold", sizePx, b.ink, x, w, h - band - sizePx * 0.95 - u * 0.06);
  await centred(layers, CONCEPT, "text", Math.round(band * 0.34), b.bandInk, x, w, h - band + band * 0.28);
}

/** A side panel: the Hindi product word and the maker's name and place. */
async function sidePanel(layers, svg, b, x, w, h) {
  const band = Math.round(h * 0.11);
  svg.push(`<rect x="${x}" y="0" width="${w}" height="${band}" fill="${b.band}"/>`);
  svg.push(`<rect x="${x}" y="${h - band}" width="${w}" height="${band}" fill="${b.band}"/>`);
  await centred(layers, b.name + (b.tag ? " " + b.tag : ""), "text", Math.round(band * 0.42), b.bandInk, x, w, band * 0.26);
  let y = band + (h - band * 2) * 0.16;
  y += (await centred(layers, PRODUCT.word, "textBold", Math.round(w * 0.22), b.ink, x, w, y)) + w * 0.02;
  y += await centred(layers, PRODUCT.en, "text", Math.round(w * 0.065), b.ink, x, w, y);
  y += w * 0.1;
  y += await centred(layers, MAKER, "text", Math.round(w * 0.06), b.ink, x, w, y);
  await centred(layers, PLACE, "text", Math.round(w * 0.05), b.ink, x, w, y);
  await centred(layers, CONCEPT, "text", Math.round(band * 0.34), b.bandInk, x, w, h - band + band * 0.28);
}

async function compose(name, W, H, paper, build) {
  const svg = [];
  const layers = [];
  await build(svg, layers);
  const base = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${paper}"/>${svg.join("")}</svg>`,
  );
  const img = sharp(base).composite(layers);
  const png = await img.png().toBuffer();
  await sharp(png).toFile(join(OUT_PNG, `${name}.png`));
  await sharp(png).webp({ quality: 86 }).toFile(join(OUT_WEB, `${name}.webp`));
  console.log("label", name, W, H);
}

/** Tin wrap: four panels (front, right, back, left) around a 235 mm square tin. */
async function tinWrap(name, brandKey, size, panelH) {
  const b = BRANDS[brandKey];
  const P = 512;
  await compose(name, P * 4, panelH, b.paper, async (svg, layers) => {
    await frontPanel(layers, svg, b, 0, P, panelH, size);
    await sidePanel(layers, svg, b, P, P, panelH);
    await frontPanel(layers, svg, b, P * 2, P, panelH, size);
    await sidePanel(layers, svg, b, P * 3, P, panelH);
  });
}

// Panel heights follow each tin's printed side height (see blender/README.md).
await tinWrap("vivalite-gem_tin-15kg", "vivalite", "15 kg", 656);
await tinWrap("wealthy_tin-15kg", "wealthy", "15 kg", 656);
await tinWrap("vivalite-gem_tin-15l", "vivalite", "15 L", 582);

// Jerry can: one front decal, 170 x 150 mm.
await compose("vivalite-gem_jerrycan-5l", 640, 564, BRANDS.vivalite.paper, async (svg, layers) => {
  await frontPanel(layers, svg, BRANDS.vivalite, 0, 640, 564, "5 L");
});

// Pouch: front and back share one texture, 180 x 265 mm.
await compose("vivalite-gem_pouch-1l", 704, 1036, BRANDS.vivalite.paper, async (svg, layers) => {
  await frontPanel(layers, svg, BRANDS.vivalite, 0, 704, 1036, "1 L");
});
