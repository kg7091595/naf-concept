import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroStage } from "@/components/hero/HeroStage";
import { Placeholder } from "@/components/Placeholder";
import { ProductList } from "@/components/ProductList";
import { ui } from "@/content/dict";
import { hasLocale } from "@/content/i18n";
import { tankers, tests } from "@/content/passport";
import { getProduct } from "@/content/products";
import { share } from "@/lib/share";

const copy = {
  en: {
    title1: "From Village Chang",
    title2: "to your factory.",
    explore: "See a Tanker Passport",
    ppTitle: "Know the oil before the tanker arrives",
    ppBody: "Every bulk tanker gets one page: lab results checked against your limits, seal numbers, the last three loads and the weight. Your gate team opens it with one scan.",
    ppOpen: "Open a sample passport",
    ppHow: "How it works",
    ppSample: "Sample data",
    ppInside: "Inside limit",
    ppMax: "max",
    brandsLabel: "Our brands",
    hint: "Drag the tanker or a tin to spin it. Tap to scatter.",
    lede: "Edible oils and vanaspati for food manufacturers, made and packed in Bhiwani, Haryana.",
    still: "3D renders with concept labels.",
    still_alt: "A steel road tanker in front of two Uphaar refined soyabean oil tins, 15 litre and 15 kg, with soya pods",
    products: "What we make",
    productsBody: "Four oils and vanaspati, sold under four brands: Viva Lite, Wealthy, Uphaar and Rass.",
    tanker: "Buying by the tanker?",
    tankerBody: "Soyabean oil and vanaspati are also supplied loose, by tanker.",
    plant: "Made and packed in Village Chang",
    plantBody: "National Agro Foods makes and packs edible oil on the Meham–Bhiwani road, in Bhiwani district, Haryana.",
  },
  hi: {
    title1: "गाँव चांग से",
    title2: "आपकी फ़ैक्ट्री तक।",
    explore: "टैंकर पासपोर्ट देखें",
    ppTitle: "टैंकर पहुँचने से पहले तेल को जानें",
    ppBody: "हर थोक टैंकर का एक पेज: आपकी सीमा से मिलाए गए लैब नतीजे, सील नंबर, पिछले तीन लोड और वज़न। आपकी गेट टीम इसे एक स्कैन में खोलती है।",
    ppOpen: "नमूना पासपोर्ट खोलें",
    ppHow: "यह कैसे काम करता है",
    ppSample: "नमूना डेटा",
    ppInside: "सीमा के अंदर",
    ppMax: "अधिकतम",
    brandsLabel: "हमारे ब्रांड",
    hint: "टैंकर या टिन को खींचकर घुमाएँ। बिखेरने के लिए टैप करें।",
    lede: "खाद्य उत्पाद निर्माताओं के लिए खाद्य तेल और वनस्पति, भिवानी, हरियाणा में बने और पैक किए गए।",
    still: "कॉन्सेप्ट लेबल वाले 3D रेंडर।",
    still_alt: "स्टील का टैंकर, पीछे उपहार रिफाइंड सोयाबीन तेल के 15 लीटर और 15 किलो के दो टिन, सोयाबीन की फलियों के साथ",
    products: "हम क्या बनाते हैं",
    productsBody: "चार तेल और वनस्पति, चार ब्रांड के नाम से: Viva Lite, Wealthy, उपहार और रस।",
    tanker: "टैंकर में खरीदना है?",
    tankerBody: "सोयाबीन तेल और वनस्पति टैंकर में खुले भी मिलते हैं।",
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
      ? "भिवानी, हरियाणा में बने और पैक किए गए खाद्य तेल और वनस्पति। खाद्य उत्पाद निर्माताओं के लिए थोक सप्लाई। (कॉन्सेप्ट प्रस्ताव)"
      : "Edible oils and vanaspati made and packed in Bhiwani, Haryana. Bulk supply for food manufacturers. (Concept proposal)";
  return {
    alternates: { canonical: `/${lang}`, languages: { en: "/en", hi: "/hi" } },
    ...share(lang, "home", title, description, `/${lang}`),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  const sample = tankers[0]; // the one with every result inside its sample limit
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">
            {t.title1} <span className="sun">{t.title2}</span>
          </h1>
          <p className="lede">{t.lede}</p>
          <div className="actions">
            <Link className="btn btn-solid" href={`/${lang}/supply#enquiry`}>
              {ui.requestQuote[lang]}
            </Link>
            <Link className="btn btn-line" href={`/${lang}/passport`}>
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

      <section className="section alt pp-band" aria-labelledby="pp-title">
        <div className="section-head">
          <h2 id="pp-title">{t.ppTitle}</h2>
          <p>{t.ppBody}</p>
          <div className="actions" style={{ marginTop: "1.5rem" }}>
            <Link className="btn btn-solid" href={`/${lang}/passport/${sample.id}`}>
              {t.ppOpen}
            </Link>
            <Link className="btn btn-line" href={`/${lang}/passport`}>
              {t.ppHow}
            </Link>
          </div>
        </div>
        <div className="pp-card pp-mini">
          <span className="pp-chip">{t.ppSample}</span>
          <h3>
            {getProduct(sample.slug)?.name[lang]}, {sample.netKg / 1000} {lang === "hi" ? "टन" : "tonnes"}
          </h3>
          <dl>
            {sample.results.map((r) => (
              <div key={r.test}>
                <dt>{tests[r.test].label[lang]}</dt>
                <dd>
                  <b>{r.value}</b> <span className="note">({t.ppMax} {tests[r.test].sampleMax} {tests[r.test].unit})</span>
                </dd>
                <dd>
                  <span className="pp-chip" data-tone="ok">
                    {t.ppInside}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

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
          <Link className="btn btn-plain" href={`/${lang}/supply#enquiry`}>
            {ui.requestQuote[lang]}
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
