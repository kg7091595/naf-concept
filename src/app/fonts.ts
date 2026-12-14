import localFont from "next/font/local";

/**
 * Type: Anek (Ek Type) for the interface and headings, Eczar for the big Hindi display words.
 * Both are drawn for Latin and Devanagari together, so English and Hindi pages match.
 * Each subset is its own family; CSS lists Latin first, so Devanagari glyphs fall through
 * to the Devanagari file, which loads only when a page uses it.
 * Anek is one variable file per script (weights 100–800). Only Anek Latin is preloaded.
 * Fonts: SIL Open Font License (see src/assets/fonts/OFL-*.txt).
 */
export const anekLatin = localFont({
  src: [{ path: "../assets/fonts/anek-latin-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-anek-l",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "sans-serif"],
});

export const anekDeva = localFont({
  src: [{ path: "../assets/fonts/anek-devanagari-devanagari-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-anek-d",
  display: "swap",
  preload: false,
});

// Eczar is used only for the big Hindi product words, so only its Devanagari files ship.
export const eczarDeva = localFont({
  // Cut down to the letters of the five product words (9 KB instead of 46 KB).
  // Adding a product word? Re-run scripts/subset-eczar.sh.
  src: [{ path: "../assets/fonts/eczar-devanagari-800-words.woff2", weight: "800" }],
  variable: "--font-eczar-d",
  display: "swap",
  preload: false,
});

export const fontVars = [anekLatin.variable, anekDeva.variable, eczarDeva.variable].join(" ");
