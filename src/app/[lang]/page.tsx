import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroStage } from "@/components/hero/HeroStage";
import { Placeholder } from "@/components/Placeholder";
import { ProductList } from "@/components/ProductList";
import { RateTicker } from "@/components/rates/RateTicker";
import { ui } from "@/content/dict";
import { hasLocale, type Locale } from "@/content/i18n";
import { share } from "@/lib/share";
import { SAMPLE_NOTE } from "@/content/rates";

const copy = {
  en: {
    title1: "From Village Chang",
    title2: "to your kadhai.",
    explore: "Explore the oils",
    brandsLabel: "Our brands",
    hint: "Drag a pack to spin it. Tap it to scatter.",
    live: "Today's rates",
    lede: "Edible oils and vanaspati, made and packed in Bhiwani, Haryana.",
    still: "3D renders with concept labels.",
    still_alt: "Viva Lite GEM refined cottonseed oil in a 5 litre jerry can, a 15 kg tin and a 1 litre pack, with cotton bolls",
    dealers: "Dealers: today's rates are up",
    dealersBody: "Check them, then order at today's rate from your phone.",
    products: "What we make",
    productsBody: "Four oils and vanaspati, sold under four brands: Viva Lite, Wealthy, Uphaar and Rass.",
    tanker: "Buying by the tanker?",
    tankerBody: "Soyabean oil is also supplied loose, by tanker.",
    plant: "Made and packed in Village Chang",
    plantBody: "National Agro Foods makes and packs edible oil on the Meham–Bhiwani road, in Bhiwani district, Haryana.",
  },
  hi: {
    title1: "गाँव चांग से",
    title2: "आपकी कड़ाही तक।",
    explore: "हमारे तेल देखें",
    brandsLabel: "हमारे ब्रांड",
    hint: "पैक को घुमाने के लिए खींचें। बिखेरने के लिए टैप करें।",
    live: "आज के भाव",
    lede: "खाद्य तेल और वनस्पति, भिवानी, हरियाणा में बने और पैक किए गए।",
    still: "कॉन्सेप्ट लेबल वाले 3D रेंडर।",
    still_alt: "Viva Lite GEM रिफाइंड बिनौला तेल: 5 लीटर जैरी कैन, 15 किलो टिन और 1 लीटर पैक, कपास के डोडों के साथ",
    dealers: "डीलर: आज के भाव जारी हो गए हैं",
    dealersBody: "भाव देखें और फ़ोन से आज के भाव पर ऑर्डर करें।",
    products: "हम क्या बनाते हैं",
    productsBody: "चार तेल और वनस्पति, चार ब्रांड के नाम से: Viva Lite, Wealthy, उपहार और रस।",
    tanker: "टैंकर में खरीदना है?",
    tankerBody: "सोयाबीन तेल टैंकर में खुला भी मिलता है।",
    plant: "गाँव चांग में बना और पैक हुआ",
    plantBody: "नेशनल एग्रो फ़ूड्स भिवानी ज़िले, हरियाणा में महम–भिवानी रोड पर खाद्य तेल बनाता और पैक करता है।",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = lang === "hi" ? "नेशनल एग्रो फ़ूड्स, भिवानी: खाद्य तेल और वनस्पति" : "National Agro Foods, Bhiwani: edible oils and vanaspati";
  const description =
    lang === "hi"
      ? "भिवानी, हरियाणा में बने और पैक किए गए खाद्य तेल और वनस्पति। डीलरों के लिए आज के भाव। (कॉन्सेप्ट प्रस्ताव)"
      : "Edible oils and vanaspati made and packed in Bhiwani, Haryana. Today's rates for dealers. (Concept proposal)";
  return {
    alternates: { canonical: `/${lang}`, languages: { en: "/en", hi: "/hi" } },
    ...share(lang, "home", title, description, `/${lang}`),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">
            {t.title1} <span className="sun">{t.title2}</span>
          </h1>
          <p className="lede">{t.lede}</p>
          <div className="actions">
            <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
              {ui.seeRates[lang]}
            </Link>
            <Link className="btn btn-line" href={`/${lang}/products`}>
              {t.explore}
            </Link>
          </div>
          <ul className="brands-line" aria-label={t.brandsLabel}>
            <li>Viva Lite</li>
            <li>Wealthy</li>
            <li lang="hi">उपहार</li>
            <li>Rass</li>
          </ul>
        </div>
        <HeroStage alt={t.still_alt} caption={t.still} hint={t.hint} />
      </section>

      <DealerBand lang={lang} title={t.dealers} body={t.dealersBody} live={t.live} />

      <section className="section" aria-labelledby="products-title">
        <div className="section-head">
          <h2 id="products-title">{t.products}</h2>
          <p>{t.productsBody}</p>
        </div>
        <ProductList lang={lang} />
      </section>

      <section className="strip" aria-labelledby="tanker-title">
        <div>
          <h2 id="tanker-title">{t.tanker}</h2>
          <p style={{ marginTop: ".6rem" }}>{t.tankerBody}</p>
          <p style={{ marginTop: ".6rem" }}>
            <Placeholder k="bulk" lang={lang} />
          </p>
        </div>
        <div className="actions">
          <Link className="btn btn-plain" href={`/${lang}/dealers#bulk`}>
            {ui.bulkPrice[lang]}
          </Link>
        </div>
      </section>

      <section className="section alt" aria-labelledby="plant-title">
        <div className="section-head">
          <h2 id="plant-title">{t.plant}</h2>
          <p>{t.plantBody}</p>
        </div>
        <ul className="open-list" style={{ maxWidth: "40rem" }}>
          <li>
            <Placeholder k="founded" lang={lang} />
          </li>
          <li>
            <Placeholder k="process" lang={lang} />
          </li>
          <li>
            <Placeholder k="iso" lang={lang} />
          </li>
        </ul>
        <div className="actions" style={{ marginTop: "1.75rem" }}>
          <Link className="btn btn-line" href={`/${lang}/about`}>
            {lang === "hi" ? "हमारे बारे में और पढ़ें" : "More about the company"}
          </Link>
        </div>
      </section>
    </>
  );
}

function DealerBand({ lang, title, body, live }: { lang: Locale; title: string; body: string; live: string }) {
  return (
    <section className="dealers-band" aria-labelledby="dealer-title">
      <div>
        <h2 id="dealer-title">{title}</h2>
        <p>{body}</p>
        <div className="actions">
          <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
            {ui.seeRates[lang]}
          </Link>
          <Link className="btn btn-line" href={`/${lang}/dealers#become`}>
            {ui.becomeDealer[lang]}
          </Link>
        </div>
      </div>
      <div className="rate-card spot">
        <div className="rate-card-head">
          <b>{live}</b>
          <span>{lang === "hi" ? "15 किलो / 15 लीटर टिन" : "15 kg / 15 L tins"}</span>
        </div>
        <RateTicker lang={lang} ids={["vl-cs-15kg", "we-cs-15kg", "up-sy-15l"]} />
        <p className="note">{SAMPLE_NOTE[lang]}</p>
      </div>
    </section>
  );
}
