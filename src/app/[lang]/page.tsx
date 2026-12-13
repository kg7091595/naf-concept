import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { ProductList } from "@/components/ProductList";
import { RateTicker } from "@/components/rates/RateTicker";
import { ui } from "@/content/dict";
import { hasLocale, type Locale } from "@/content/i18n";
import { share } from "@/lib/share";
import { SAMPLE_NOTE } from "@/content/rates";

const copy = {
  en: {
    title: "From Village Chang to your kadhai.",
    lede: "Edible oils and vanaspati, made and packed in Bhiwani, Haryana.",
    still: "3D render with a concept label.",
    still_alt: "Viva Lite GEM refined cottonseed oil, 5 litre jerry can, beside two cotton bolls",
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
    title: "गाँव चांग से आपकी कड़ाही तक।",
    lede: "खाद्य तेल और वनस्पति, भिवानी, हरियाणा में बने और पैक किए गए।",
    still: "कॉन्सेप्ट लेबल वाला 3D रेंडर।",
    still_alt: "Viva Lite GEM रिफाइंड बिनौला तेल, 5 लीटर जैरी कैन, दो कपास के डोडों के साथ",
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
        <div>
          <h1 id="hero-title">{t.title}</h1>
          <p className="lede">{t.lede}</p>
          <p className="brands-line">
            <span>Viva Lite</span>
            <span>Wealthy</span>
            <span lang="hi">उपहार</span>
            <span>Rass</span>
          </p>
        </div>
        <figure className="hero-still" style={{ marginBlockEnd: 0 }}>
          <Image src="/images/hero-jerrycan.webp" alt={t.still_alt} width={720} height={543} preload fetchPriority="high" loading="eager" unoptimized />
          <figcaption>{t.still}</figcaption>
        </figure>
        <div className="stalks" aria-hidden="true" />
      </section>

      <DealerBand lang={lang} title={t.dealers} body={t.dealersBody} />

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
          <p style={{ marginTop: ".5rem" }}>{t.tankerBody}</p>
          <p style={{ marginTop: ".5rem" }}>
            <Placeholder k="bulk" lang={lang} />
          </p>
        </div>
        <div className="actions">
          <Link className="btn" href={`/${lang}/dealers#bulk`} style={{ background: "#fff", color: "var(--stalk)", borderColor: "#fff" }}>
            {ui.bulkPrice[lang]}
          </Link>
        </div>
      </section>

      <section className="section" aria-labelledby="plant-title">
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
        <p style={{ marginTop: "1.25rem" }}>
          <Link href={`/${lang}/about`}>{lang === "hi" ? "हमारे बारे में और पढ़ें" : "More about the company"}</Link>
        </p>
      </section>
    </>
  );
}

function DealerBand({ lang, title, body }: { lang: Locale; title: string; body: string }) {
  return (
    <section className="dealers-band on-dark" aria-labelledby="dealer-title">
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
      <div>
        <RateTicker lang={lang} ids={["vl-cs-15kg", "we-cs-15kg", "up-sy-15l"]} />
        <p className="note" style={{ marginTop: ".9rem" }}>
          {SAMPLE_NOTE[lang]}
        </p>
      </div>
    </section>
  );
}
