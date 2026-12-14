import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FatBar } from "@/components/FatBar";
import { JsonLd } from "@/components/JsonLd";
import { Placeholder } from "@/components/Placeholder";
import { ProductStory } from "@/components/story/ProductStory";
import { company } from "@/content/company";
import { ui } from "@/content/dict";
import { hasLocale, SITE_URL, type Locale } from "@/content/i18n";
import { cottonseedLabel, getProduct, products, type Product } from "@/content/products";
import { share } from "@/lib/share";
import { readableAccent } from "@/lib/color";
import { stories, type StoryCopy } from "@/content/stories/copy";

/** Every product page is prerendered whole; a click waits for that page rather than showing a skeleton. */
export const instant = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

const copy = {
  en: {
    products: "Products",
    label: "What the label says",
    packs: "Packs",
    brand: "Brand",
    size: "Size",
    kind: "Pack",
    open: "Still to confirm with National Agro Foods",
    others: "Other products",
    noPacks: "Pack sizes are not known yet.",
    statements: "Also printed on the label",
    renders: "Images are 3D renders with concept labels, not photos of the real packs.",
  },
  hi: {
    products: "उत्पाद",
    label: "लेबल पर क्या लिखा है",
    packs: "पैक",
    brand: "ब्रांड",
    size: "साइज़",
    kind: "पैक",
    open: "National Agro Foods से पुष्टि बाकी",
    others: "दूसरे उत्पाद",
    noPacks: "पैक साइज़ अभी पता नहीं हैं।",
    statements: "लेबल पर यह भी छपा है",
    renders: "तस्वीरें कॉन्सेप्ट लेबल वाले 3D रेंडर हैं, असली पैक की फ़ोटो नहीं।",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!p || !hasLocale(lang)) return {};
  const title = p.name[lang];
  const description = `${p.use[lang]} ${p.summary[lang]}`;
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/products/${slug}`, languages: { en: `/en/products/${slug}`, hi: `/hi/products/${slug}` } },
    ...share(lang, `product-${slug}`, title, description, `/${lang}/products/${slug}`),
  };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const p = getProduct(slug);
  if (!p) notFound();
  const t = copy[lang];
  // The big Hindi word uses the accent only where it reads on the stage colour (3:1); otherwise the ink.
  const world = {
    ["--stage" as string]: p.world.stage,
    ["--ink" as string]: p.world.ink,
    ["--accent" as string]: readableAccent(p.world.accent, p.world.stage, p.world.ink),
  };

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name.en,
    alternateName: p.name.hi,
    description: `${p.use.en} ${p.summary.en}`,
    category: "Edible oil",
    url: `${SITE_URL}/${lang}/products/${p.slug}`,
    ...(stories[p.slug] ? { image: `${SITE_URL}${stories[p.slug].posters}/beat-1-landscape.webp` } : {}),
    brand: brandNames(p).map((name) => ({ "@type": "Brand", name })),
    manufacturer: { "@type": "Organization", name: company.name.en },
  };

  return (
    <>
      <header className="product-head" style={world}>
        <nav className="crumbs" aria-label={lang === "hi" ? "आप यहाँ हैं" : "You are here"}>
          <Link href={`/${lang}/products`}>{t.products}</Link>
        </nav>
        <span className="word" lang="hi" aria-hidden="true">
          {p.word}
        </span>
        <h1>{p.name[lang]}</h1>
        <p>
          {p.brands[lang]}
          {lang === "hi" ? "। " : ". "}
          {p.summary[lang]}
        </p>
        <div className="actions">
          <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
            {ui.seeRates[lang]}
          </Link>
          <Link className="btn btn-line" href={`/${lang}/dealers#bulk`}>
            {ui.bulkPrice[lang]}
          </Link>
        </div>
      </header>

      {stories[p.slug] && <StoryBlock lang={lang} p={p} s={stories[p.slug]} />}

      {p.slug === "cottonseed-oil" && (
        <section className="section" aria-labelledby="label-title">
          <h2 id="label-title" className="section-head">
            {t.label}
          </h2>
          <div className="label-facts">
            <FatBar parts={cottonseedLabel.fats} lang={lang} />
            <dl>
              {cottonseedLabel.rows.map((r) => (
                <div key={r.label.en} style={{ display: "contents" }}>
                  <dt>{r.label[lang]}</dt>
                  <dd>{r.value[lang]}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 style={{ fontSize: "1.1rem" }}>{t.statements}</h3>
              <ul className="label-says" style={{ marginTop: ".5rem" }}>
                {cottonseedLabel.statements.map((s) => (
                  <li key={s.en}>{s[lang]}</li>
                ))}
              </ul>
            </div>
            <p className="source">{cottonseedLabel.source[lang]}</p>
          </div>
        </section>
      )}

      <section className="section alt" aria-labelledby="packs-title">
        <h2 id="packs-title" className="section-head">
          {t.packs}
        </h2>
        {p.packs.length ? (
          <table className="pack-table">
            <thead>
              <tr>
                <th scope="col">{t.size}</th>
                <th scope="col">{t.kind}</th>
                <th scope="col">{t.brand}</th>
              </tr>
            </thead>
            <tbody>
              {p.packs.map((k, i) => (
                <tr key={i}>
                  <td className="size">{k.size}</td>
                  <td>
                    {k.kind[lang]}
                    {k.note && <span className="note"> ({k.note[lang]})</span>}
                  </td>
                  <td>{k.brand}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ marginTop: "1rem" }}>{t.noPacks}</p>
        )}
        <p className="source" style={{ marginTop: ".9rem" }}>
          {p.packsSource[lang]}
        </p>
      </section>

      <section className="section" aria-labelledby="open-title">
        <h2 id="open-title" className="section-head" style={{ fontSize: "1.5rem" }}>
          {t.open}
        </h2>
        <ul className="open-list">
          {p.open.map((o) => (
            <li key={o.id}>
              <code>{o.id}</code> {o.label[lang]}
            </li>
          ))}
        </ul>
        <h2 style={{ fontSize: "1.5rem", marginTop: "2.25rem" }}>{t.others}</h2>
        <div className="next-products">
          {products
            .filter((x) => x.slug !== p.slug)
            .map((x) => (
              <Link key={x.slug} className="btn btn-line" href={`/${lang}/products/${x.slug}`}>
                {x.name[lang]}
              </Link>
            ))}
        </div>
      </section>
      <JsonLd data={productLd} />
    </>
  );
}

function brandNames(p: Product) {
  return [...new Set(p.packs.flatMap((k) => k.brand.split(",").map((b) => b.trim())))];
}

function StoryBlock({ lang, p, s }: { lang: Locale; p: Product; s: StoryCopy }) {
  const c = s[lang];
  const t = copy[lang];
  const last = c.beats.length - 1;
  const packs = s.packList ? p.packs.filter((k) => !s.packList?.brand || k.brand === s.packList.brand) : [];
  return (
    <>
      <ProductStory lang={lang} story={s.story} posters={s.posters} posterAlt={c.alt} brands={c.brands}>
        {c.beats.map((b, i) => (
          <div key={b.h} className="story-beat" data-beat={i}>
            <div className="story-card spot">
              <h2>{b.h}</h2>
              <p>{b.p}</p>
              {s.packList?.beat === i && packs.length > 0 && (
                <ul>
                  {packs.map((k) => (
                    <li key={k.brand + k.size}>
                      {k.size} {k.kind[lang]}
                      {s.packList?.brand ? "" : `, ${k.brand}`}
                      {k.note ? ` (${k.note[lang]})` : ""}
                    </li>
                  ))}
                </ul>
              )}
              {s.notes[i] && (
                <p className="note">
                  <Placeholder k={s.notes[i]} lang={lang} />
                </p>
              )}
              {i === last && (
                <div className="actions">
                  <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
                    {ui.seeRates[lang]}
                  </Link>
                  <Link className="btn btn-line" href={`/${lang}/dealers#bulk`}>
                    {ui.bulkPrice[lang]}
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}
      </ProductStory>
      <p className="story-after">{t.renders}</p>
    </>
  );
}
