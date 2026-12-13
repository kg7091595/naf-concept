import Link from "next/link";
import type { Locale } from "@/content/i18n";
import { products } from "@/content/products";

/** The five products as typographic rows, each in its own colour world. */
export function ProductList({ lang }: { lang: Locale }) {
  return (
    <ul className="product-list">
      {products.map((p) => (
        <li key={p.slug} style={{ ["--swatch" as string]: tint(p.world.stage) }}>
          <Link href={`/${lang}/products/${p.slug}`}>
            <span className="word" lang="hi" aria-hidden="true">
              {p.word}
            </span>
            <span className="name">{p.name[lang]}</span>
            <span className="meta">{p.brands[lang]}</span>
            <span className="state">
              {p.status === "story" ? (lang === "hi" ? "3D कहानी" : "3D story") : lang === "hi" ? "जल्द" : "Next"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The product colour for the big Hindi word, readable as large text on white (3.3:1, above
 * the WCAG 3:1 floor). Colours that already pass are used as they are; light ones are mixed
 * toward the stalk green only as far as needed.
 */
function tint(hex: string) {
  const rgb = toRgb(hex);
  const white: Rgb = [255, 255, 255];
  const stalk = toRgb("#1f3320");
  for (let t = 100; t >= 0; t--) {
    const c = mix(rgb, stalk, t / 100);
    if (contrast(c, white) >= 3.3) return toHex(c);
  }
  return "#1f3320";
}

type Rgb = [number, number, number];
const toRgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const toHex = (c: Rgb) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => Math.round(v * t + b[i] * (1 - t))) as Rgb;
const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (c: Rgb) => 0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);
const contrast = (a: Rgb, b: Rgb) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
