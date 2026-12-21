import type { L } from "./i18n";
import type { NeededKey } from "./company";

/**
 * Tanker Passport: SAMPLE DATA ONLY. Every tanker, result, seal, weight and limit below is made up
 * to show the idea. None of it is a real National Agro Foods record or a claim about their oil.
 * Only soyabean oil and vanaspati are used, the two products known to be sold loose by tanker.
 */
export type TestKey = "ffa" | "peroxide" | "moisture" | "melting";

export const tests: Record<TestKey, { label: L; unit: string; step: number; sampleMax: number }> = {
  ffa: { label: { en: "Free fatty acid (FFA)", hi: "फ्री फैटी एसिड (FFA)" }, unit: "%", step: 0.01, sampleMax: 0.1 },
  peroxide: { label: { en: "Peroxide value", hi: "पेरोक्साइड वैल्यू" }, unit: "meq/kg", step: 0.1, sampleMax: 1 },
  moisture: { label: { en: "Moisture", hi: "नमी" }, unit: "%", step: 0.01, sampleMax: 0.1 },
  melting: { label: { en: "Melting point", hi: "गलनांक" }, unit: "°C", step: 0.5, sampleMax: 39 },
};

export type Tanker = {
  id: string;
  slug: string; // product
  netKg: number;
  /** ready: tested, sealed and on its way. lab: waiting for results. held: a result missed the limit. */
  status: "ready" | "lab" | "held";
  results: { test: TestKey; value: number | null }[];
  seals: string[];
  previous: L[];
};

const soya: L = { en: "Refined soyabean oil", hi: "रिफाइंड सोयाबीन तेल" };
const palm: L = { en: "Refined palmolein", hi: "रिफाइंड पामोलीन" };
const vana: L = { en: "Vanaspati", hi: "वनस्पति" };

export const tankers: Tanker[] = [
  {
    id: "demo-101",
    slug: "soyabean-oil",
    netKg: 20000,
    status: "ready",
    results: [
      { test: "ffa", value: 0.06 },
      { test: "peroxide", value: 0.6 },
      { test: "moisture", value: 0.04 },
    ],
    seals: ["DEMO-4471", "DEMO-4472", "DEMO-4473"],
    previous: [soya, palm, soya],
  },
  {
    id: "demo-102",
    slug: "vanaspati",
    netKg: 15000,
    status: "lab",
    results: [
      { test: "ffa", value: null },
      { test: "peroxide", value: null },
      { test: "moisture", value: null },
      { test: "melting", value: null },
    ],
    seals: [],
    previous: [vana, vana, palm],
  },
  {
    id: "demo-103",
    slug: "soyabean-oil",
    netKg: 20000,
    status: "held",
    results: [
      { test: "ffa", value: 0.07 },
      { test: "peroxide", value: 0.8 },
      { test: "moisture", value: 0.14 },
    ],
    seals: [],
    previous: [palm, soya, soya],
  },
];

export const getTanker = (id: string) => tankers.find((x) => x.id === id);

/** Largest gap between the plant's and the factory's weighbridge before a query is needed (sample). */
export const WEIGHT_GAP_KG = 50;

export const statusText: Record<Tanker["status"], L> = {
  ready: { en: "On its way", hi: "रास्ते में" },
  lab: { en: "Waiting for lab results", hi: "लैब के नतीजों का इंतज़ार" },
  held: { en: "Held at the plant", hi: "प्लांट पर रोका गया" },
};

export const sampleNote: L = {
  en: "Sample data. This tanker, its results and its records are made up to show how the page would work.",
  hi: "नमूना डेटा। यह टैंकर, इसके नतीजे और रिकॉर्ड सिर्फ़ यह दिखाने के लिए बनाए गए हैं कि पेज कैसे काम करेगा।",
};

export const samplesNote: L = {
  en: "Sample data. These tankers, their results and their records are made up to show how the page would work.",
  hi: "नमूना डेटा। ये टैंकर, इनके नतीजे और रिकॉर्ड सिर्फ़ यह दिखाने के लिए बनाए गए हैं कि पेज कैसे काम करेगा।",
};

/** What National Agro Foods must confirm before any of this can be real. */
export const passportNeeds: NeededKey[] = ["tankerOils", "lotTests", "tankerRecords"];
