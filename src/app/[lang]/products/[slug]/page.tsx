import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FatBar } from "@/components/FatBar";
import { JsonLd } from "@/components/JsonLd";
import { Placeholder } from "@/components/Placeholder";
import { ProductStory } from "@/components/story/ProductStory";
import type { Story } from "@/components/story/framing";
import { company } from "@/content/company";
import { ui } from "@/content/dict";
import { hasLocale, SITE_URL, type Locale } from "@/content/i18n";
import { cottonseedLabel, getProduct, products, type Product } from "@/content/products";
import { share } from "@/lib/share";
import { readableAccent } from "@/lib/color";
import cottonseedStory from "@/content/stories/cottonseed.json";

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
    later: "3D story after approval",
    laterBody: "This oil gets its own 3D scroll story, in its own colour, once the cottonseed story is approved.",
    noPacks: "Pack sizes are not known yet.",
    statements: "Also printed on the label",
    renders: "Pack images are 3D renders with concept labels, not photos of the real packs.",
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
    later: "मंज़ूरी के बाद 3D कहानी",
    laterBody: "बिनौला तेल की कहानी मंज़ूर होने के बाद इस तेल की भी अपनी 3D स्क्रॉल कहानी, अपने रंग में बनेगी।",
    noPacks: "पैक साइज़ अभी पता नहीं हैं।",
    statements: "लेबल पर यह भी छपा है",
    renders: "पैक की तस्वीरें कॉन्सेप्ट लेबल वाले 3D रेंडर हैं, असली पैक की फ़ोटो नहीं।",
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
    ...(p.status === "story" ? { image: `${SITE_URL}/posters/cottonseed/beat-1-landscape.webp` } : {}),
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

      {p.slug === "cottonseed-oil" ? <CottonseedStory lang={lang} p={p} /> : <Later lang={lang} p={p} />}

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

function Later({ lang, p }: { lang: Locale; p: Product }) {
  const t = copy[lang];
  return (
    <section className="section" style={{ paddingBottom: "1rem" }}>
      <p style={{ maxWidth: "38ch", fontSize: "1.125rem" }}>{p.use[lang]}</p>
      <div className="story-later">
        <h2 style={{ fontSize: "1.35rem" }}>{t.later}</h2>
        <p style={{ marginTop: ".4rem" }}>{t.laterBody}</p>
      </div>
    </section>
  );
}

const story = {
  en: {
    alt: [
      "Viva Lite GEM 15 kg tin of refined cottonseed oil, turned to show its front label",
      "Close view of the tin's yellow screw cap and wire handle",
      "The 15 kg tin among cotton bolls, with cottonseeds in the air around it",
      "Four packs in a row: 1 litre pouch, 5 litre jerry can, 15 litre tin and 15 kg tin",
      "Puris frying in oil in a black kadhai, with the 15 kg tin behind",
    ],
    beats: [
      { h: "The 15 kg tin", p: "Viva Lite GEM refined cottonseed oil. The label says the 15 kg tin holds 16.48 litres. The same tin is also sold as Wealthy." },
      { h: "Tin, cap and handle", p: "A square tinplate tin with a screw cap and a wire handle. The model follows the standard Indian 15 kg tin size." },
      { h: "From the cotton seed", p: "Cottonseed oil comes from the seed inside the cotton boll, once the cotton fibre has been taken off." },
      { h: "Four packs", p: "Viva Lite GEM comes in four packs, from a 1 litre pouch to a 15 kg tin." },
      { h: "Into the kadhai", p: "Light and neutral, so the food keeps its own taste. Made for frying and everyday cooking." },
    ],
    brands: [
      { id: "vivalite", label: "Viva Lite GEM" },
      { id: "wealthy", label: "Wealthy" },
    ],
  },
  hi: {
    alt: [
      "Viva Lite GEM रिफाइंड बिनौला तेल का 15 किलो टिन, सामने का लेबल दिखाते हुए",
      "टिन के पीले पेंच वाले ढक्कन और तार के हैंडल का पास से दृश्य",
      "कपास के डोडों के बीच 15 किलो टिन, चारों ओर हवा में बिनौले",
      "चार पैक एक लाइन में: 1 लीटर पाउच, 5 लीटर जैरी कैन, 15 लीटर टिन और 15 किलो टिन",
      "काली कड़ाही में तेल में तलती पूरियाँ, पीछे 15 किलो टिन",
    ],
    beats: [
      { h: "15 किलो का टिन", p: "Viva Lite GEM रिफाइंड बिनौला तेल। लेबल के अनुसार 15 किलो टिन में 16.48 लीटर तेल होता है। यही टिन Wealthy के नाम से भी बिकता है।" },
      { h: "टिन, ढक्कन और हैंडल", p: "पेंच वाले ढक्कन और तार के हैंडल वाला चौकोर टिन। मॉडल भारत के मानक 15 किलो टिन के नाप पर बना है।" },
      { h: "बिनौले से", p: "बिनौला तेल कपास के डोडे के अंदर के बीज से आता है, जब कपास का रेशा अलग कर लिया जाता है।" },
      { h: "चार पैक", p: "Viva Lite GEM चार पैक में आता है, 1 लीटर पाउच से 15 किलो टिन तक।" },
      { h: "कड़ाही में", p: "हल्का और सादा, ताकि खाने का अपना स्वाद बना रहे। तलने और रोज़ के खाने के लिए।" },
    ],
    brands: [
      { id: "vivalite", label: "Viva Lite GEM" },
      { id: "wealthy", label: "Wealthy" },
    ],
  },
};

function CottonseedStory({ lang, p }: { lang: Locale; p: Product }) {
  const s = story[lang];
  const t = copy[lang];
  const packs = p.packs.filter((k) => k.brand === "Viva Lite GEM");
  return (
    <>
      <ProductStory lang={lang} story={cottonseedStory as unknown as Story} posters="/posters/cottonseed" posterAlt={s.alt} brands={s.brands}>
        {s.beats.map((b, i) => (
          <div key={b.h} className="story-beat" data-beat={i}>
            <div className="story-card spot">
              <h2>{b.h}</h2>
              <p>{b.p}</p>
              {i === 1 && (
                <p className="note">
                  <Placeholder k="packSizes" lang={lang} />
                </p>
              )}
              {i === 2 && (
                <p className="note">
                  <Placeholder k="process" lang={lang} />
                </p>
              )}
              {i === 3 && (
                <ul>
                  {packs.map((k) => (
                    <li key={k.size}>
                      {k.size} {k.kind[lang]}
                      {k.note ? ` (${k.note[lang]})` : ""}
                    </li>
                  ))}
                </ul>
              )}
              {i === 4 && (
                <>
                  <p className="note">
                    <Placeholder k="cookingUse" lang={lang} />
                  </p>
                  <div className="actions">
                    <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
                      {ui.seeRates[lang]}
                    </Link>
                    <Link className="btn btn-line" href={`/${lang}/dealers#bulk`}>
                      {ui.bulkPrice[lang]}
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </ProductStory>
      <p className="story-after">{t.renders}</p>
    </>
  );
}
