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

/** A light tint of the product colour for the big Hindi word. */
function tint(hex: string) {
  return `color-mix(in srgb, ${hex} 38%, white)`;
}
