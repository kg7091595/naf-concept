import type { L } from "./i18n";

/**
 * SAMPLE DATA for the Dealer Rate Board demo. Not real prices.
 * Pack contents come from the client's own labels where we have them;
 * other conversions are marked "to confirm" (CN-32).
 */
export type Stock = "in" | "limited" | "out";

export type Sku = {
  id: string;
  brand: string;
  product: L;
  pack: L;
  /** Contents per pack. null = not known, shown as "to confirm". */
  kg: number | null;
  litres: number | null;
  /** Sample rate per pack, in rupees, and the sample change since the last update. */
  rate: number;
  change: number;
  stock: Stock;
};

const cotton: L = { en: "cottonseed oil", hi: "बिनौला तेल" };
const soya: L = { en: "soyabean oil", hi: "सोयाबीन तेल" };
const vanas: L = { en: "vanaspati", hi: "वनस्पति" };

// Cottonseed: the 15 kg label says 16.484 L, so about 0.91 kg per litre.
const KG_PER_L = 15 / 16.484;
const round2 = (n: number) => Math.round(n * 100) / 100;

export const SKUS: Sku[] = [
  { id: "vl-cs-15kg", brand: "Viva Lite GEM", product: cotton, pack: { en: "15 kg tin", hi: "15 किलो टिन" }, kg: 15, litres: 16.484, rate: 2140, change: 20, stock: "in" },
  { id: "vl-cs-15l", brand: "Viva Lite GEM", product: cotton, pack: { en: "15 L tin", hi: "15 लीटर टिन" }, kg: round2(15 * KG_PER_L), litres: 15, rate: 1950, change: 20, stock: "in" },
  { id: "vl-cs-5l", brand: "Viva Lite GEM", product: cotton, pack: { en: "5 L jerry can", hi: "5 लीटर जैरी कैन" }, kg: round2(5 * KG_PER_L), litres: 5, rate: 690, change: 5, stock: "in" },
  { id: "vl-cs-1l", brand: "Viva Lite GEM", product: cotton, pack: { en: "1 L pouch", hi: "1 लीटर पाउच" }, kg: round2(KG_PER_L), litres: 1, rate: 142, change: 1, stock: "in" },
  { id: "we-cs-15kg", brand: "Wealthy", product: cotton, pack: { en: "15 kg tin", hi: "15 किलो टिन" }, kg: 15, litres: 16.484, rate: 2090, change: 0, stock: "in" },
  { id: "up-sy-15kg", brand: "Uphaar", product: soya, pack: { en: "15 kg tin", hi: "15 किलो टिन" }, kg: 15, litres: null, rate: 2050, change: -15, stock: "in" },
  { id: "up-sy-15l", brand: "Uphaar", product: soya, pack: { en: "15 L tin", hi: "15 लीटर टिन" }, kg: null, litres: 15, rate: 1880, change: -15, stock: "in" },
  { id: "ra-vn-15kg", brand: "Rass", product: vanas, pack: { en: "15 kg tin", hi: "15 किलो टिन" }, kg: 15, litres: null, rate: 2230, change: 10, stock: "limited" },
];

export const SAMPLE_NOTE: L = {
  en: "Sample rates for demonstration. Not real prices.",
  hi: "डेमो के लिए नमूना भाव। ये असली कीमतें नहीं हैं।",
};

/** The demo dealer. Clearly a sample, not a real business. */
export const DEMO_DEALER = { code: "4821", name: { en: "Sample dealer, Rohtak", hi: "नमूना डीलर, रोहतक" } };

/** A deterministic 30-day sample history that ends at today's rate. */
export function history(sku: Sku, days = 30): number[] {
  let seed = [...sku.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const step = Math.max(1, Math.round(sku.rate * 0.006));
  const out = [sku.rate];
  let r = sku.rate - sku.change;
  out.unshift(r);
  for (let i = days - 2; i > 0; i--) {
    const move = rnd() < 0.45 ? 0 : Math.round((rnd() - 0.5) * 3) * step;
    r -= move;
    out.unshift(r);
  }
  return out;
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
