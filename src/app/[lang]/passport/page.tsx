import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { ui } from "@/content/dict";
import { hasLocale } from "@/content/i18n";
import { passportNeeds, samplesNote, statusText, tankers } from "@/content/passport";
import { getProduct } from "@/content/products";
import { share } from "@/lib/share";

const copy = {
  en: {
    lede: "One page for every bulk tanker. Your quality team sees the lab results before the truck reaches your gate.",
    description: "Tanker Passport: lab results, seals, previous loads and weight for every bulk oil tanker, on one page. A concept with sample data.",
    open: "Open a sample tanker",
    how: "How it works",
    steps: [
      ["You set your limits", "FFA, peroxide value, moisture and any other test you check on arrival."],
      ["We test before we seal", "Each load is checked against your limits. If one result misses, the tanker stays at the plant."],
      ["Your gate scans one code", "Match the seals, weigh the tanker, then accept it or raise a query on the same page."],
    ],
    samples: "Three sample tankers",
    view: "Open passport",
    real: "Needed before this goes live",
    realBody: "This is a proposal. National Agro Foods has not confirmed that it keeps these records today.",
  },
  hi: {
    lede: "हर थोक टैंकर का एक पेज। ट्रक आपके गेट पर पहुँचने से पहले आपकी क्वालिटी टीम लैब के नतीजे देख लेती है।",
    description: "टैंकर पासपोर्ट: हर थोक तेल टैंकर के लैब नतीजे, सील, पिछले लोड और वज़न, एक पेज पर। नमूना डेटा वाला कॉन्सेप्ट।",
    open: "नमूना टैंकर खोलें",
    how: "यह कैसे काम करता है",
    steps: [
      ["आप अपनी सीमाएँ बताते हैं", "FFA, पेरोक्साइड वैल्यू, नमी और जो भी टेस्ट आप माल आने पर करते हैं।"],
      ["हम सील करने से पहले जाँचते हैं", "हर लोड आपकी सीमाओं से मिलाया जाता है। एक भी नतीजा बाहर हो, तो टैंकर प्लांट पर ही रहता है।"],
      ["आपका गेट एक कोड स्कैन करता है", "सील मिलाएँ, टैंकर तौलें, फिर उसी पेज पर स्वीकार करें या सवाल दर्ज करें।"],
    ],
    samples: "तीन नमूना टैंकर",
    view: "पासपोर्ट खोलें",
    real: "असली साइट से पहले क्या चाहिए",
    realBody: "यह एक प्रस्ताव है। National Agro Foods ने अभी पुष्टि नहीं की है कि वे आज ये रिकॉर्ड रखते हैं।",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/passport">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = ui.nav.passport[lang];
  const { description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/passport`, languages: { en: "/en/passport", hi: "/hi/passport" } },
    ...share(lang, "passport", title, description, `/${lang}/passport`),
  };
}

export default async function PassportPage({ params }: PageProps<"/[lang]/passport">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head">
        <h1>{ui.nav.passport[lang]}</h1>
        <p>{t.lede}</p>
        <div className="actions">
          <Link className="btn btn-solid" href={`/${lang}/passport/${tankers[0].id}`}>
            {t.open}
          </Link>
        </div>
      </header>
      <section className="section" aria-labelledby="how-title">
        <h2 id="how-title" className="pp-title">
          {t.how}
        </h2>
        <ol className="pp-how">
          {t.steps.map(([h, p]) => (
            <li key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="section alt" aria-labelledby="samples-title">
        <h2 id="samples-title" className="pp-title">
          {t.samples}
        </h2>
        <p className="demo-banner" style={{ marginTop: "1rem" }}>
          {samplesNote[lang]}
        </p>
        <ul className="pp-samples">
          {tankers.map((x) => (
            <li key={x.id}>
              <Link href={`/${lang}/passport/${x.id}`} className="pp-card spot">
                <span className="pp-chip" data-tone={x.status === "ready" ? "ok" : x.status === "held" ? "bad" : "wait"}>
                  {statusText[x.status][lang]}
                </span>
                <h3>{getProduct(x.slug)?.name[lang]}</h3>
                <span className="note">
                  {x.id.toUpperCase()}, {x.netKg / 1000} {lang === "hi" ? "टन" : "tonnes"}
                </span>
                <span className="pp-open">{t.view}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="section" aria-labelledby="real-title">
        <h2 id="real-title" className="pp-title">
          {t.real}
        </h2>
        <p style={{ marginTop: ".75rem", maxWidth: "46ch" }}>{t.realBody}</p>
        <ul className="open-list">
          {passportNeeds.map((k) => (
            <li key={k}>
              <Placeholder k={k} lang={lang} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
