// Builds the concept label textures used by the Blender models and the site.
// Run from the repo root:  node blender/labels/make-labels.mjs [product ...]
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

// Devanagari in the display face needs real shaping (matras, conjuncts): HarfBuzz.
const hbFaces = {};
async function hbText(str, key, size, color) {
  const hb = await import("harfbuzzjs");
  if (!hbFaces[key]) {
    const b = readFileSync(FONTS[key].file);
    const face = new hb.Face(new hb.Blob(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
    hbFaces[key] = { face, font: new hb.Font(face) };
  }
  const { face, font } = hbFaces[key];
  const buf = new hb.Buffer();
  buf.addText(str);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  const s = size / face.upem;
  const ext = font.hExtents();
  const asc = ext.ascender * s;
  const desc = -ext.descender * s;
  const pos = buf.getGlyphPositions();
  let x = 0;
  const paths = buf.getGlyphInfos().map((g, i) => {
    const p = pos[i];
    const d = `<path transform="translate(${(x + p.xOffset * s).toFixed(2)} ${(asc - p.yOffset * s).toFixed(2)}) scale(${s} ${-s})" d="${font.glyphToPath(g.codepoint)}"/>`;
    x += p.xAdvance * s;
    return d;
  });
  const w = Math.ceil(x) + 2;
  const h = Math.ceil(asc + desc);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="${color}">${paths.join("")}</g></svg>`;
  // crop to the ink so "top" means the visual top of the letters, as for Latin below
  const { data, info } = await sharp(Buffer.from(svg)).png().trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const pad = Math.ceil(size * 0.04);
  const out = await sharp(data).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return { data: out, w: info.width + pad * 2, h: info.height + pad * 2 };
}

/** Render one line of text to a PNG buffer. */
async function text(str, font, size, color, { letter = 0 } = {}) {
  if ((font === "display" || font === "displayBold") && /[\u0900-\u097F]/.test(str)) return hbText(str, font, size, color);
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
  // Uphaar's mark is the Devanagari word उपहार in red and black (AUDIT 3.5); set in type here.
  uphaar: {
    name: "उपहार",
    side: "Uphaar",
    tag: "Uphaar",
    ink: "#1C1917",
    paper: "#FBF4E8",
    band: "#B3202A",
    bandInk: "#FFFFFF",
    accent: "#1C1917",
    accentInk: "#FBF4E8",
  },
  // Rass's mark is a green script; set in type here.
  rass: {
    name: "Rass",
    tag: null,
    ink: "#1F5130",
    paper: "#F2F6EC",
    band: "#1F5130",
    bandInk: "#FFFFFF",
    accent: "#E9B82A",
    accentInk: "#1F5130",
  },
  // No brand is known for this product: the label says so instead of inventing one.
  tbc: {
    name: "Brand to be confirmed",
    side: "Brand to be confirmed",
    small: true,
    tag: null,
    ink: "#34322D",
    paper: "#F1EFE9",
    band: "#55524B",
    bandInk: "#FFFFFF",
    accent: "#A8A398",
    accentInk: "#34322D",
  },
};

const PRODUCTS = {
  cottonseed: { en: "Refined cottonseed oil", hi: "रिफाइंड बिनौला तेल", word: "बिनौला" },
  soyabean: { en: "Refined soyabean oil", hi: "रिफाइंड सोयाबीन तेल", word: "सोयाबीन" },
  mustard: { en: "Mustard oil", hi: "सरसों का तेल", word: "सरसों" },
  palmolein: { en: "Refined palmolein", hi: "रिफाइंड पामोलीन", word: "पामोलीन" },
  vanaspati: { en: "Vanaspati", hi: "वनस्पति", word: "वनस्पति" },
};
const CONCEPT = "Concept label. Not final artwork.";
const MAKER = "National Agro Foods";
const PLACE = "Village Chang, Bhiwani, Haryana";

/** A front panel: brand, product, size. Laid out top to bottom with a cursor. */
async function frontPanel(layers, svg, b, x, w, h, size, PRODUCT) {
  const band = Math.round(h * 0.11);
  const u = Math.min(w, h * 0.78); // type unit, so wide decals don't overflow
  svg.push(`<rect x="${x}" y="0" width="${w}" height="${band}" fill="${b.band}"/>`);
  svg.push(`<rect x="${x}" y="${h - band}" width="${w}" height="${band}" fill="${b.band}"/>`);
  await centred(layers, MAKER, "text", Math.round(band * 0.42), b.bandInk, x, w, band * 0.26);
  let y = band + u * 0.12;
  y += await centred(layers, b.name, "display", Math.round(u * (b.small ? 0.1 : 0.21)), b.ink, x, w, y);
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
  // pack size sits on the bottom band; unknown sizes are said in words, smaller
  const sizePx = Math.round(u * (size.length > 6 ? 0.075 : 0.19));
  await centred(layers, size, "displayBold", sizePx, b.ink, x, w, h - band - sizePx * 0.95 - u * 0.06);
  await centred(layers, CONCEPT, "text", Math.round(band * 0.34), b.bandInk, x, w, h - band + band * 0.28);
}

/** A side panel: the Hindi product word and the maker's name and place. */
async function sidePanel(layers, svg, b, x, w, h, PRODUCT) {
  const band = Math.round(h * 0.11);
  svg.push(`<rect x="${x}" y="0" width="${w}" height="${band}" fill="${b.band}"/>`);
  svg.push(`<rect x="${x}" y="${h - band}" width="${w}" height="${band}" fill="${b.band}"/>`);
  await centred(layers, b.side ?? b.name + (b.tag ? " " + b.tag : ""), "text", Math.round(band * 0.42), b.bandInk, x, w, band * 0.26);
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
async function tinWrap(name, brandKey, size, panelH, product) {
  const b = BRANDS[brandKey];
  const P = 512;
  await compose(name, P * 4, panelH, b.paper, async (svg, layers) => {
    await frontPanel(layers, svg, b, 0, P, panelH, size, product);
    await sidePanel(layers, svg, b, P, P, panelH, product);
    await frontPanel(layers, svg, b, P * 2, P, panelH, size, product);
    await sidePanel(layers, svg, b, P * 3, P, panelH, product);
  });
}
const jerry = (name, brandKey, size, product) =>
  compose(name, 640, 564, BRANDS[brandKey].paper, (svg, layers) => frontPanel(layers, svg, BRANDS[brandKey], 0, 640, 564, size, product));
const pouch = (name, brandKey, size, product) =>
  compose(name, 704, 1036, BRANDS[brandKey].paper, (svg, layers) => frontPanel(layers, svg, BRANDS[brandKey], 0, 704, 1036, size, product));

// Panel heights follow each tin's printed side height (see blender/README.md): 15 kg 656, 15 L 582.
// Sizes are printed only where a source gives them (see src/content/products.ts).
const LABELS = {
  cottonseed: async (P) => {
    await tinWrap("vivalite-gem_tin-15kg", "vivalite", "15 kg", 656, P);
    await tinWrap("wealthy_tin-15kg", "wealthy", "15 kg", 656, P);
    await tinWrap("vivalite-gem_tin-15l", "vivalite", "15 L", 582, P);
    await jerry("vivalite-gem_jerrycan-5l", "vivalite", "5 L", P); // front decal, 170 x 150 mm
    await pouch("vivalite-gem_pouch-1l", "vivalite", "1 L", P); // front and back, 180 x 265 mm
  },
  // Uphaar 15 kg and 15 L tins: the 2022 soyabean page.
  soyabean: async (P) => {
    await tinWrap("uphaar-soyabean_tin-15kg", "uphaar", "15 kg", 656, P);
    await tinWrap("uphaar-soyabean_tin-15l", "uphaar", "15 L", 582, P);
  },
  // No brand or pack found: a neutral placeholder label.
  mustard: (P) => tinWrap("tbc-mustard_tin", "tbc", "Pack to be confirmed", 656, P),
  palmolein: (P) => tinWrap("tbc-palmolein_tin", "tbc", "Pack to be confirmed", 656, P),
  // Rass and Uphaar, pouches to 15 kg tins: the client's notes, not yet confirmed.
  vanaspati: async (P) => {
    await tinWrap("rass-vanaspati_tin-15kg", "rass", "15 kg", 656, P);
    await tinWrap("uphaar-vanaspati_tin-15kg", "uphaar", "15 kg", 656, P);
    await jerry("rass-vanaspati_polycan", "rass", "Size to be confirmed", P);
    await pouch("rass-vanaspati_pouch", "rass", "Size to be confirmed", P);
  },
};

// node blender/labels/make-labels.mjs [product ...]   (no argument: all products)
const only = process.argv.slice(2);
for (const [key, make] of Object.entries(LABELS)) {
  if (only.length && !only.includes(key)) continue;
  await make(PRODUCTS[key]);
}
