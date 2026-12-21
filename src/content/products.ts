import type { L } from "./i18n";
import type { NeededKey } from "./company";

export type Pack = {
  /** Left out for loose supply by tanker. */
  brand?: string;
  size: L;
  kind: L;
  note?: L;
};

export type Product = {
  slug: string;
  name: L;
  /** The Hindi word used as the big graphic. */
  word: string;
  brands: L;
  use: L;
  summary: L;
  packs: Pack[];
  /** How sure we are about the pack list. */
  packsSource: L;
  status: "story" | "next";
  /** The product's colour world for its story and page header. */
  world: { stage: string; ink: string; accent: string };
  /** Open questions for this product (CONTENT-NEEDED ids). */
  open: { id: string; label: L }[];
  extra?: NeededKey[];
};

const tin: L = { en: "tin", hi: "टिन" };
const tanker: L = { en: "tanker", hi: "टैंकर" };

export const products: Product[] = [
  {
    slug: "cottonseed-oil",
    name: { en: "Refined cottonseed oil", hi: "रिफाइंड बिनौला तेल" },
    word: "बिनौला",
    brands: { en: "Sold as Viva Lite GEM and Wealthy", hi: "Viva Lite GEM और Wealthy के नाम से" },
    use: {
      en: "Light and neutral, so the food keeps its own taste. For frying namkeen, snacks and other foods.",
      hi: "हल्का और सादा, ताकि खाने का अपना स्वाद बना रहे। नमकीन, स्नैक्स और दूसरी चीज़ें तलने के लिए।",
    },
    summary: {
      en: "Our main oil, in 15 kg and 15 litre tins.",
      hi: "हमारा मुख्य तेल, 15 किलो और 15 लीटर टिन में।",
    },
    packs: [
      { brand: "Viva Lite GEM", size: { en: "15 L", hi: "15 लीटर" }, kind: tin },
      { brand: "Viva Lite GEM", size: { en: "15 kg", hi: "15 किलो" }, kind: tin, note: { en: "16.48 L", hi: "16.48 लीटर" } },
      { brand: "Wealthy", size: { en: "15 kg", hi: "15 किलो" }, kind: tin },
    ],
    packsSource: {
      en: "From pack photos on vivalite.in (2024) and a Wealthy tin image (2020). To be confirmed (CN-21).",
      hi: "vivalite.in (2024) की पैक तस्वीरों और Wealthy टिन की तस्वीर (2020) से। पुष्टि बाकी (CN-21)।",
    },
    status: "story",
    world: { stage: "#2E2219", ink: "#F3EDE4", accent: "#E2A93B" },
    open: [
      { id: "CN-21", label: { en: "Confirm packs for Viva Lite GEM and Wealthy", hi: "Viva Lite GEM और Wealthy के पैक की पुष्टि" } },
      { id: "CN-26", label: { en: "Current label text", hi: "वर्तमान लेबल का पाठ" } },
      { id: "CN-28", label: { en: "Lab report (fatty acids; smoke point only if measured)", hi: "लैब रिपोर्ट (फैटी एसिड; स्मोक पॉइंट केवल अगर मापा हो)" } },
      { id: "CN-29", label: { en: "How it is refined", hi: "यह कैसे रिफाइन होता है" } },
    ],
  },
  {
    slug: "soyabean-oil",
    name: { en: "Refined soyabean oil", hi: "रिफाइंड सोयाबीन तेल" },
    word: "सोयाबीन",
    brands: { en: "Sold as Uphaar, and loose by tanker", hi: "उपहार के नाम से, और टैंकर में खुला" },
    use: { en: "For frying and food processing.", hi: "तलने और फ़ूड प्रोसेसिंग के लिए।" },
    summary: {
      en: "In 15 kg and 15 L tins, and loose by tanker for bulk buyers.",
      hi: "15 किलो और 15 लीटर टिन में, और थोक खरीदारों के लिए टैंकर में खुला।",
    },
    packs: [
      { brand: "Uphaar", size: { en: "15 kg", hi: "15 किलो" }, kind: tin },
      { brand: "Uphaar", size: { en: "15 L", hi: "15 लीटर" }, kind: tin },
      { size: { en: "Loose", hi: "खुला" }, kind: tanker, note: { en: "tanker sizes to confirm", hi: "टैंकर साइज़ की पुष्टि बाकी" } },
      { brand: "Viva Lite Health", size: { en: "15 kg, 15 L", hi: "15 किलो, 15 लीटर" }, kind: tin, note: { en: "brand to confirm", hi: "ब्रांड की पुष्टि बाकी" } },
    ],
    packsSource: {
      en: "From the old soyabean page (2022). Is Viva Lite Health still sold? (CN-22)",
      hi: "पुराने सोयाबीन पेज (2022) से। क्या Viva Lite Health अभी भी बिकता है? (CN-22)",
    },
    status: "story",
    world: { stage: "#C9B07A", ink: "#2C2A14", accent: "#6F8A3A" },
    open: [{ id: "CN-22", label: { en: "Current brands and packs", hi: "वर्तमान ब्रांड और पैक" } }],
  },
  {
    slug: "mustard-oil",
    name: { en: "Mustard oil", hi: "सरसों का तेल" },
    word: "सरसों",
    brands: { en: "Brand to be confirmed", hi: "ब्रांड की पुष्टि बाकी" },
    use: { en: "For pickles, seasonings and foods that need its sharp taste.", hi: "अचार, मसालों और उन चीज़ों के लिए जिनमें इसका तीखा स्वाद चाहिए।" },
    summary: {
      en: "Listed on the old site with no pack details. Still made? To be confirmed.",
      hi: "पुरानी साइट पर बिना पैक जानकारी के। क्या अभी भी बनता है? पुष्टि बाकी।",
    },
    packs: [],
    packsSource: { en: "No pack details found (CN-25).", hi: "पैक की कोई जानकारी नहीं मिली (CN-25)।" },
    status: "story",
    // a mustard field at dusk: leaf green with the flower yellow
    world: { stage: "#1F2A12", ink: "#F4EFD8", accent: "#ECC22B" },
    open: [{ id: "CN-25", label: { en: "Still made? Kachi ghani or expeller? Brand and packs", hi: "क्या अभी बनता है? कच्ची घानी या एक्सपेलर? ब्रांड और पैक" } }],
  },
  {
    slug: "palmolein",
    name: { en: "Refined palmolein", hi: "रिफाइंड पामोलीन" },
    word: "पामोलीन",
    brands: { en: "Brand to be confirmed", hi: "ब्रांड की पुष्टि बाकी" },
    use: { en: "For deep frying in volume.", hi: "ज़्यादा मात्रा में डीप फ्राई के लिए।" },
    summary: {
      en: "Listed on the old site with no brand or pack details.",
      hi: "पुरानी साइट पर बिना ब्रांड या पैक जानकारी के।",
    },
    packs: [],
    packsSource: { en: "No brand or pack details found (CN-23).", hi: "ब्रांड या पैक की कोई जानकारी नहीं मिली (CN-23)।" },
    status: "story",
    // deep red-brown, so the orange palm fruit stands out
    world: { stage: "#3A1512", ink: "#F7E6D4", accent: "#F08A2C" },
    open: [{ id: "CN-23", label: { en: "Brands, packs and uses", hi: "ब्रांड, पैक और उपयोग" } }],
  },
  {
    slug: "vanaspati",
    name: { en: "Vanaspati", hi: "वनस्पति" },
    word: "वनस्पति",
    brands: { en: "Sold as Rass and Uphaar (to confirm)", hi: "रस और उपहार के नाम से (पुष्टि बाकी)" },
    use: { en: "For sweets, baking and frying.", hi: "मिठाई, बेकिंग और तलने के लिए।" },
    summary: {
      en: "In 15 kg tins, and loose by tanker. Tin sizes and process to be confirmed.",
      hi: "15 किलो टिन में, और टैंकर में खुला। टिन साइज़ और प्रक्रिया की पुष्टि बाकी।",
    },
    packs: [
      { brand: "Rass, Uphaar", size: { en: "15 kg", hi: "15 किलो" }, kind: tin, note: { en: "to confirm", hi: "पुष्टि बाकी" } },
      { size: { en: "Loose", hi: "खुला" }, kind: tanker, note: { en: "tanker sizes to confirm", hi: "टैंकर साइज़ की पुष्टि बाकी" } },
    ],
    packsSource: {
      en: "From the client's notes; no stored vanaspati page was found (CN-24).",
      hi: "क्लाइंट के नोट्स से; वनस्पति का कोई पुराना पेज नहीं मिला (CN-24)।",
    },
    status: "story",
    // sage green: वनस्पति means plants, and Rass's mark is green
    world: { stage: "#B7C59C", ink: "#1E3A22", accent: "#2F6B3A" },
    open: [{ id: "CN-24", label: { en: "Brands, packs, how it is made, latest trans-fat test", hi: "ब्रांड, पैक, कैसे बनता है, ताज़ा ट्रांस-फैट टेस्ट" } }],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

/** Label facts for cottonseed, as printed on the 2024 Viva Lite GEM 15 kg tin (AUDIT 3.3). */
export const cottonseedLabel = {
  source: {
    en: "As printed on the 2024 Viva Lite GEM 15 kg label. Still to be confirmed by National Agro Foods.",
    hi: "2024 के Viva Lite GEM 15 किलो लेबल पर छपे अनुसार। National Agro Foods से पुष्टि बाकी।",
  },
  fats: [
    { key: "poly", grams: 54, label: { en: "Polyunsaturated fat", hi: "बहु असंतृप्त वसा" }, colour: "#E2A93B" },
    { key: "mono", grams: 22, label: { en: "Monounsaturated fat", hi: "एकल असंतृप्त वसा" }, colour: "#B8731A" },
    { key: "sat", grams: 24, label: { en: "Saturated fat", hi: "संतृप्त वसा" }, colour: "#7A5634" },
  ],
  rows: [
    { label: { en: "Energy", hi: "ऊर्जा" }, value: { en: "900 kcal", hi: "900 kcal" } },
    { label: { en: "Trans fat", hi: "ट्रांस वसा" }, value: { en: "not more than 2%", hi: "2% से अधिक नहीं" } },
    { label: { en: "Added", hi: "मिलाया गया" }, value: { en: "vitamins A and D (fortified)", hi: "विटामिन A और D (फोर्टिफाइड)" } },
    { label: { en: "Antioxidant", hi: "एंटीऑक्सीडेंट" }, value: { en: "TBHQ", hi: "TBHQ" } },
    { label: { en: "Best before", hi: "उपयोग की अवधि" }, value: { en: "9 months from packing", hi: "पैकिंग से 9 महीने" } },
    { label: { en: "15 kg tin holds", hi: "15 किलो टिन में" }, value: { en: "16.484 L", hi: "16.484 लीटर" } },
  ],
  statements: [
    { en: "Free from argemone oil", hi: "आर्जीमोन तेल से मुक्त" },
    { en: "Not to be sold loose", hi: "खुला बेचना मना है" },
  ],
};
