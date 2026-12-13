import localFont from "next/font/local";

/**
 * Self-hosted Eczar (display) and Mukta (text), Latin and Devanagari subsets.
 * Each subset is its own family; CSS lists Latin first, so Devanagari glyphs fall through
 * to the Devanagari file. Devanagari files load only when a page uses them.
 * Only the two Eczar heading files are preloaded: preloading all six fought the CSS and the
 * LCP image for bandwidth on slow phones. Mukta swaps in from a size-matched fallback.
 * Fonts: SIL Open Font License (see src/assets/fonts/OFL-*.txt).
 */
export const eczarLatin = localFont({
  src: [
    { path: "../assets/fonts/eczar-latin-700-normal.woff2", weight: "700" },
    { path: "../assets/fonts/eczar-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-eczar-l",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const eczarDeva = localFont({
  src: [
    { path: "../assets/fonts/eczar-devanagari-700-normal.woff2", weight: "700" },
    { path: "../assets/fonts/eczar-devanagari-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-eczar-d",
  display: "swap",
  preload: false,
});

export const muktaLatin = localFont({
  src: [
    { path: "../assets/fonts/mukta-latin-400-normal.woff2", weight: "400" },
    { path: "../assets/fonts/mukta-latin-600-normal.woff2", weight: "600" },
    { path: "../assets/fonts/mukta-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-mukta-l",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "sans-serif"],
});

export const muktaDeva = localFont({
  src: [
    { path: "../assets/fonts/mukta-devanagari-400-normal.woff2", weight: "400" },
    { path: "../assets/fonts/mukta-devanagari-600-normal.woff2", weight: "600" },
    { path: "../assets/fonts/mukta-devanagari-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-mukta-d",
  display: "swap",
  preload: false,
});

export const fontVars = [eczarLatin, eczarDeva, muktaLatin, muktaDeva].map((f) => f.variable).join(" ");
