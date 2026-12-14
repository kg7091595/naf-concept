// Builds the Open Graph images (1200 x 630 PNG) for every page, in English and Hindi.
// Run from the repo root:  node scripts/make-og.mjs
//
// Not done with next/og: its renderer does not shape Devanagari, so Hindi would break.
// Here Pango/HarfBuzz (inside sharp) shapes Mukta, and Eczar is drawn as outlines.
// Every image carries the concept line, so a shared link can't pass as the official site.

process.env.FONTCONFIG_FILE ??= new URL("../blender/labels/fonts.conf", import.meta.url).pathname;
const { default: sharp } = await import("sharp");
const opentypeMod = await import("opentype.js");
const opentype = opentypeMod.parse ? opentypeMod : opentypeMod.default;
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

const F = (p) => join(root, "node_modules", "@expo-google-fonts", p);
const ECZAR = opentype.parse(readFileSync(F("eczar/800ExtraBold/Eczar_800ExtraBold.ttf")).buffer);
const MUKTA = { semi: { file: F("mukta/600SemiBold/Mukta_600SemiBold.ttf"), family: "Mukta Semi-Bold" }, bold: { file: F("mukta/700Bold/Mukta_700Bold.ttf"), family: "Mukta Bold" } };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** English display type: Eczar outlines, wrapped to maxW. */
async function eczar(str, size, color, maxW) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ECZAR.getAdvanceWidth(test, size) > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  const lh = size * 1.0;
  const h = Math.ceil(lh * lines.length + size * 0.3);
  const paths = lines.map((l, i) => ECZAR.getPath(l, 0, size * 0.82 + i * lh, size, { kerning: true }).toPathData(2));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${maxW}" height="${h}">${paths.map((d) => `<path d="${d}" fill="${color}"/>`).join("")}</svg>`;
  return { data: await sharp(Buffer.from(svg)).png().toBuffer(), h };
}

/** Text through Pango (Mukta, Latin or Devanagari), wrapped to maxW. */
async function mukta(str, weight, size, color, maxW, spacing = 0) {
  const f = MUKTA[weight];
  const { data, info } = await sharp({
    text: { text: `<span foreground="${color}">${esc(str)}</span>`, font: `${f.family} ${size}`, fontfile: f.file, rgba: true, dpi: 72, width: maxW, spacing, wrap: "word" },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, h: info.height, w: info.width };
}

const CONCEPT_EN = "Concept proposal by Divora. Not the official website of National Agro Foods.";
const CONCEPT_HI = "Divora का कॉन्सेप्ट प्रस्ताव। यह National Agro Foods की आधिकारिक वेबसाइट नहीं है।";

async function card({ name, lang, bg, ink, kicker, title, sub, art }) {
  const layers = [];
  const textW = art ? 640 : W - PAD * 2;
  if (art) layers.push(...(await art()));
  let y = 60;
  const k = await mukta(kicker, "bold", 30, ink, textW);
  layers.push({ input: k.data, left: PAD, top: y });
  y += k.h + 22;
  const t = lang === "hi" ? await mukta(title, "bold", 76, ink, textW, -26) : await eczar(title, art ? 84 : 92, ink, textW);
  layers.push({ input: t.data, left: PAD, top: y });
  y += t.h + (lang === "hi" ? 34 : 14); // Devanagari lines are set tight, so give the subtitle more air
  if (sub) {
    const s = await mukta(sub, "semi", 30, ink, Math.min(textW, 600));
    layers.push({ input: s.data, left: PAD, top: Math.min(y, H - BAND - s.h - 30) });
  }
  // concept band, always in English; Hindi pages add the Hindi line
  layers.push({ input: { create: { width: W, height: BAND, channels: 4, background: "#0C2B28" } }, left: 0, top: H - BAND });
  const c1 = await mukta(CONCEPT_EN, "semi", lang === "hi" ? 20 : 24, "#EAF2EF", W - PAD * 2);
  if (lang === "hi") {
    const c2 = await mukta(CONCEPT_HI, "semi", 20, "#A9C2BB", W - PAD * 2);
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

/** The transparent hero render, right side. */
const heroArt = async () => {
  const img = await sharp(join(root, "public/images/hero-jerrycan.webp")).resize({ width: 520 }).png().toBuffer();
  const m = await sharp(img).metadata();
  return [{ input: img, left: W - 520 - 30, top: Math.round((H - BAND - m.height) / 2) + 10 }];
};

/** A big Hindi word as the graphic, right side. */
const wordArt = (word, color) => async () => {
  const t = await mukta(word, "bold", 150, color, 560);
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
  { name: "home", en: ["From Village Chang to your kadhai.", "Edible oils and vanaspati, made and packed in Bhiwani, Haryana."], hi: ["गाँव चांग से आपकी कड़ाही तक।", "भिवानी, हरियाणा में बने और पैक किए गए खाद्य तेल और वनस्पति।"], art: heroArt },
  { name: "products", en: ["What we make", "Four oils and vanaspati, under four brands."], hi: ["हम क्या बनाते हैं", "चार तेल और वनस्पति, चार ब्रांड के नाम से।"], art: wordArt("तेल", "#F59A2F") },
  { name: "dealers", en: ["Today's rates for dealers", "Check the rate, then order from your phone."], hi: ["डीलरों के लिए आज के भाव", "भाव देखें, फिर फ़ोन से ऑर्डर करें।"], bg: "#F59A2F", ink: "#071C1A" },
  { name: "about", en: ["About National Agro Foods", "Village Chang, Bhiwani, Haryana."], hi: ["नेशनल एग्रो फ़ूड्स के बारे में", "गाँव चांग, भिवानी, हरियाणा।"], art: wordArt("चांग", "#F7C948") },
  { name: "quality", en: ["Quality", "What is on our packs, and the documents behind it."], hi: ["गुणवत्ता", "पैक पर क्या लिखा है, और उसके दस्तावेज़।"] },
  { name: "kitchen", en: ["Kitchen", "Which oil to reach for."], hi: ["रसोई", "किस काम के लिए कौन सा तेल।"], art: wordArt("कड़ाही", "#F59A2F") },
  { name: "contact", en: ["Contact", "Village Chang, Bhiwani, Haryana."], hi: ["संपर्क", "गाँव चांग, भिवानी, हरियाणा।"] },
];

for (const p of pages) {
  for (const lang of ["en", "hi"]) {
    const [title, sub] = p[lang];
    const bg = p.bg ?? site.bg;
    const ink = p.ink ?? site.ink;
    const art = p.name === "dealers" ? wordArt("भाव", "#071C1A") : p.art;
    await card({ name: p.name, lang, bg, ink, kicker: lang === "hi" ? "नेशनल एग्रो फ़ूड्स" : "National Agro Foods", title, sub, art });
  }
}

// Products: their own colour worlds (same values as src/content/products.ts)
const products = [
  { slug: "cottonseed-oil", word: "बिनौला", en: "Refined cottonseed oil", hi: "रिफाइंड बिनौला तेल", bg: "#2E2219", ink: "#F3EDE4", accent: "#E2A93B", art: posterArt("public/posters/cottonseed/beat-1-landscape.webp") },
  { slug: "soyabean-oil", word: "सोयाबीन", en: "Refined soyabean oil", hi: "रिफाइंड सोयाबीन तेल", bg: "#C9B07A", ink: "#2C2A14", accent: "#6F8A3A" },
  { slug: "mustard-oil", word: "सरसों", en: "Mustard oil", hi: "सरसों का तेल", bg: "#ECC22B", ink: "#1B1A12", accent: "#3A2A12" },
  { slug: "palmolein", word: "पामोलीन", en: "Refined palmolein", hi: "रिफाइंड पामोलीन", bg: "#D9792B", ink: "#241307", accent: "#3D5A2A" },
  { slug: "vanaspati", word: "वनस्पति", en: "Vanaspati", hi: "वनस्पति", bg: "#EFE8D2", ink: "#1E3A22", accent: "#2F6B3A" },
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
      art: p.art ?? wordArt(p.word, p.accent),
    });
  }
}
