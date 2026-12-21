// Builds the Open Graph images (1200 x 630 PNG) for every page, in English and Hindi.
// Run from the repo root:  node scripts/make-og.mjs
//
// Not done with next/og: its renderer does not shape Devanagari, so Hindi would break.
// Nor with sharp's own text renderer: on macOS it uses system fonts and ignores font files.
// Here HarfBuzz (WebAssembly, the shaping engine browsers use) shapes the text and the glyphs
// are drawn as SVG outlines, so the result is the same on any machine: Anek for text (Anek
// Latin on English cards, Anek Devanagari on Hindi ones, as on the site), Eczar for the big
// Hindi words. Every image carries the concept line, so a shared link can't pass as the
// official site.

import * as hb from "harfbuzzjs";
import sharp from "sharp";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "public", "og");
mkdirSync(OUT, { recursive: true });

const W = 1200;
const H = 630;
const PAD = 72;
const BAND = 78;

const load = (p) => {
  const b = readFileSync(join(root, "node_modules", "@expo-google-fonts", p));
  const face = new hb.Face(new hb.Blob(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
  const font = new hb.Font(face);
  const ext = font.hExtents();
  return { face, font, upem: face.upem, asc: ext.ascender, desc: -ext.descender };
};
const FONTS = {
  en: { semi: load("anek-latin/600SemiBold/AnekLatin_600SemiBold.ttf"), bold: load("anek-latin/800ExtraBold/AnekLatin_800ExtraBold.ttf") },
  hi: { semi: load("anek-devanagari/600SemiBold/AnekDevanagari_600SemiBold.ttf"), bold: load("anek-devanagari/800ExtraBold/AnekDevanagari_800ExtraBold.ttf") },
  word: load("eczar/800ExtraBold/Eczar_800ExtraBold.ttf"),
};

/** Shape one line; returns its glyphs and width in pixels at `size`. */
function shape(f, str, size, tracking) {
  const buf = new hb.Buffer();
  buf.addText(str);
  buf.guessSegmentProperties();
  hb.shape(f.font, buf);
  const s = size / f.upem;
  const infos = buf.getGlyphInfos();
  const pos = buf.getGlyphPositions();
  const track = tracking * size;
  let x = 0;
  const glyphs = infos.map((g, i) => {
    const p = pos[i];
    const out = { gid: g.codepoint, x: x + p.xOffset * s, y: -p.yOffset * s };
    x += p.xAdvance * s + (i < infos.length - 1 ? track : 0);
    return out;
  });
  buf.destroy?.();
  return { glyphs, w: x };
}

/**
 * Text as outlines, word-wrapped to maxW. `leading` is the line distance in em,
 * `tracking` the letter spacing in em (negative = tighter).
 */
async function text(str, f, size, color, maxW, { leading = 1.2, tracking = 0 } = {}) {
  const lines = [];
  let line = "";
  for (const word of str.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && shape(f, test, size, tracking).w > maxW) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  lines.push(line);
  const s = size / f.upem;
  const asc = f.asc * s;
  const desc = f.desc * s;
  const lh = leading * size;
  const shaped = lines.map((l) => shape(f, l, size, tracking));
  const w = Math.ceil(Math.max(...shaped.map((l) => l.w)) + 4);
  const h = Math.ceil(asc + lh * (lines.length - 1) + desc);
  const paths = shaped.flatMap((l, i) =>
    l.glyphs.map((g) => {
      const d = f.font.glyphToPath(g.gid);
      return d ? `<path transform="translate(${(g.x + 2).toFixed(2)} ${(asc + i * lh + g.y).toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})" d="${d}"/>` : "";
    }),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="${color}">${paths.join("")}</g></svg>`;
  return { data: await sharp(Buffer.from(svg)).png().toBuffer(), h, w };
}

/** WCAG contrast of two #rrggbb colours, to keep accent words readable (3:1, as on the site). */
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const readable = (accent, bg, ink) => (contrast(accent, bg) >= 3 ? accent : ink);

const CONCEPT_EN = "Concept proposal by Divora. Not the official website of National Agro Foods.";
const CONCEPT_HI = "Divora का कॉन्सेप्ट प्रस्ताव। यह National Agro Foods की आधिकारिक वेबसाइट नहीं है।";

async function card({ name, lang, bg, ink, kicker, title, sub, art }) {
  const layers = [];
  const textW = art ? 560 : W - PAD * 2; // artwork sits right of x = 660
  if (art) layers.push(...(await art()));
  let y = 60;
  const f = FONTS[lang];
  const k = await text(kicker, f.semi, 30, ink, textW);
  layers.push({ input: k.data, left: PAD, top: y });
  y += k.h + 18;
  const t =
    lang === "hi"
      ? await text(title, f.bold, 72, ink, textW, { leading: 1.2 })
      : await text(title, f.bold, art ? 84 : 92, ink, textW, { leading: 0.98, tracking: -0.03 });
  layers.push({ input: t.data, left: PAD, top: y });
  y += t.h + 18;
  if (sub) {
    const s = await text(sub, f.semi, 30, ink, Math.min(textW, 600));
    layers.push({ input: s.data, left: PAD, top: Math.min(y, H - BAND - s.h - 30) });
  }
  // concept band, always in English; Hindi pages add the Hindi line
  layers.push({ input: { create: { width: W, height: BAND, channels: 4, background: "#0C2B28" } }, left: 0, top: H - BAND });
  const c1 = await text(CONCEPT_EN, FONTS.en.semi, lang === "hi" ? 20 : 24, "#EAF2EF", W - PAD * 2);
  if (lang === "hi") {
    const c2 = await text(CONCEPT_HI, FONTS.hi.semi, 20, "#A9C2BB", W - PAD * 2);
    layers.push({ input: c1.data, left: PAD, top: H - BAND + 10 }, { input: c2.data, left: PAD, top: H - BAND + 12 + c1.h });
  } else {
    layers.push({ input: c1.data, left: PAD, top: H - BAND + Math.round((BAND - c1.h) / 2) });
  }
  await sharp({ create: { width: W, height: H, channels: 4, background: bg } })
    .composite(layers)
    .png({ compressionLevel: 9, palette: false })
    .toFile(join(OUT, `${name}-${lang}.png`));
  console.log("og", `${name}-${lang}.png`);
}

/** The hero's own still (the tanker and two tins, transparent), trimmed, right side. */
const heroArt = async () => {
  const img = await sharp(join(root, "public/images/hero-packs-900.webp")).trim({ threshold: 4 }).resize({ width: 500, height: H - BAND - 70, fit: "inside" }).png().toBuffer();
  const m = await sharp(img).metadata();
  return [{ input: img, left: W - m.width - 40, top: Math.round((H - BAND - m.height) / 2) }];
};

/** A big Hindi word as the graphic, right side. */
const wordArt = (word, color) => async () => {
  const t = await text(word, FONTS.word, 150, color, 560);
  return [{ input: t.data, left: W - t.w - PAD + 10, top: Math.round((H - BAND - t.h) / 2) }];
};

/** The first story poster, right half, cropped to the tin. */
const posterArt = (file) => async () => {
  const img = await sharp(join(root, file)).resize({ height: H - BAND }).png().toBuffer();
  const m = await sharp(img).metadata();
  const cropW = 500;
  const left = Math.max(0, Math.round(m.width * 0.29 - cropW / 2));
  const crop = await sharp(img).extract({ left, top: 0, width: Math.min(cropW, m.width - left), height: H - BAND }).png().toBuffer();
  // soften the left edge into the card colour so the render has no hard seam
  const fade = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${cropW}" height="${H - BAND}"><defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`,
  );
  const soft = await sharp(crop).ensureAlpha().composite([{ input: fade, blend: "dest-in" }]).png().toBuffer();
  return [{ input: soft, left: W - cropW, top: 0 }];
};

// "Kohl & Saffron": night base, saffron and marigold accents (same tokens as globals.css)
const site = { bg: "#071C1A", ink: "#EAF2EF" };
const pages = [
  { name: "home", en: ["From Village Chang to your factory.", "Edible oils and vanaspati for food manufacturers."], hi: ["गाँव चांग से आपकी फ़ैक्ट्री तक।", "खाद्य उत्पाद निर्माताओं के लिए खाद्य तेल और वनस्पति।"], art: heroArt },
  { name: "products", en: ["What we make", "Four oils and vanaspati, under four brands."], hi: ["हम क्या बनाते हैं", "चार तेल और वनस्पति, चार ब्रांड के नाम से।"], art: wordArt("तेल", "#F59A2F") },
  { name: "supply", en: ["Bulk supply", "Edible oils and vanaspati for food manufacturers."], hi: ["थोक सप्लाई", "खाद्य उत्पाद निर्माताओं के लिए खाद्य तेल और वनस्पति।"], bg: "#F59A2F", ink: "#071C1A" },
  { name: "passport", en: ["Tanker Passport", "Know the oil before the tanker arrives. A concept with sample data."], hi: ["टैंकर पासपोर्ट", "टैंकर पहुँचने से पहले तेल को जानें। नमूना डेटा वाला कॉन्सेप्ट।"], art: heroArt },
  { name: "about", en: ["About National Agro Foods", "Village Chang, Bhiwani, Haryana."], hi: ["नेशनल एग्रो फ़ूड्स के बारे में", "गाँव चांग, भिवानी, हरियाणा।"], art: wordArt("चांग", "#F7C948") },
  { name: "quality", en: ["Quality", "What is on our packs, and the documents behind it."], hi: ["गुणवत्ता", "पैक पर क्या लिखा है, और उसके दस्तावेज़।"] },
  { name: "contact", en: ["Contact", "Village Chang, Bhiwani, Haryana."], hi: ["संपर्क", "गाँव चांग, भिवानी, हरियाणा।"] },
];

for (const p of pages) {
  for (const lang of ["en", "hi"]) {
    const [title, sub] = p[lang];
    const bg = p.bg ?? site.bg;
    const ink = p.ink ?? site.ink;
    const art = p.name === "supply" ? wordArt("टैंकर", "#071C1A") : p.art;
    await card({ name: p.name, lang, bg, ink, kicker: lang === "hi" ? "नेशनल एग्रो फ़ूड्स" : "National Agro Foods", title, sub, art });
  }
}

// Products: their own colour worlds (same values as src/content/products.ts)
const products = [
  { slug: "cottonseed-oil", word: "बिनौला", en: "Refined cottonseed oil", hi: "रिफाइंड बिनौला तेल", bg: "#2E2219", ink: "#F3EDE4", accent: "#E2A93B", art: posterArt("public/posters/cottonseed/beat-1-landscape.webp") },
  { slug: "soyabean-oil", word: "सोयाबीन", en: "Refined soyabean oil", hi: "रिफाइंड सोयाबीन तेल", bg: "#C9B07A", ink: "#2C2A14", accent: "#6F8A3A", art: posterArt("public/posters/soyabean/beat-1-landscape.webp") },
  { slug: "mustard-oil", word: "सरसों", en: "Mustard oil", hi: "सरसों का तेल", bg: "#1F2A12", ink: "#F4EFD8", accent: "#ECC22B", art: posterArt("public/posters/mustard/beat-1-landscape.webp") },
  { slug: "palmolein", word: "पामोलीन", en: "Refined palmolein", hi: "रिफाइंड पामोलीन", bg: "#3A1512", ink: "#F7E6D4", accent: "#F08A2C", art: posterArt("public/posters/palmolein/beat-2-landscape.webp") },
  { slug: "vanaspati", word: "वनस्पति", en: "Vanaspati", hi: "वनस्पति", bg: "#B7C59C", ink: "#1E3A22", accent: "#2F6B3A", art: posterArt("public/posters/vanaspati/beat-1-landscape.webp") },
];
for (const p of products) {
  for (const lang of ["en", "hi"]) {
    await card({
      name: `product-${p.slug}`,
      lang,
      bg: p.bg,
      ink: p.ink,
      kicker: lang === "hi" ? "नेशनल एग्रो फ़ूड्स" : "National Agro Foods",
      title: p[lang],
      sub: null,
      art: p.art ?? wordArt(p.word, readable(p.accent, p.bg, p.ink)),
    });
  }
}
