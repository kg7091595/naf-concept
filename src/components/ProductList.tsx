import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/content/i18n";
import { products } from "@/content/products";
import { contrast, mix, readableAccent, toHex, toRgb } from "@/lib/color";

/** The five products as large rows. On hover or focus a row floods with that product's colour world. */
export function ProductList({ lang }: { lang: Locale }) {
  return (
    <ul className="product-list">
      {products.map((p) => {
        const style = {
          "--swatch": tint(p.world.stage),
          "--world": p.world.stage,
          "--world-ink": p.world.ink,
          "--world-accent": readableAccent(p.world.accent, p.world.stage, p.world.ink),
        } as CSSProperties;
        return (
          <li key={p.slug} style={style} className="reveal">
            <Link href={`/${lang}/products/${p.slug}`}>
              <span className="word" lang="hi" aria-hidden="true">
                {p.word}
              </span>
              <span className="name">{p.name[lang]}</span>
              <span className="meta">{p.brands[lang]}</span>
              <span className="state">
                {p.status === "story" ? (lang === "hi" ? "3D कहानी" : "3D story") : lang === "hi" ? "जल्द" : "Next"}
                <span className="go" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The product colour for the big Hindi word, readable as large text on white (3.3:1, above
 * the WCAG 3:1 floor). Colours that already pass are used as they are; light ones are mixed
 * toward the deep teal only as far as needed.
 */
function tint(hex: string) {
  const rgb = toRgb(hex);
  const night = toRgb("#0c2b28");
  for (let t = 100; t >= 0; t--) {
    const c = mix(rgb, night, t / 100);
    if (contrast(c, "#ffffff") >= 3.3) return toHex(c);
  }
  return "#0c2b28";
}
