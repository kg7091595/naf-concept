import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { company } from "@/content/company";
import { share } from "@/lib/share";
import { hasLocale } from "@/content/i18n";

const copy = {
  en: {
    title: "About National Agro Foods",
    lede: "National Agro Foods makes and packs edible oil and vanaspati at Village Chang, on the Meham–Bhiwani road in Bhiwani district, Haryana.",
    description: "National Agro Foods makes and packs edible oil and vanaspati in Village Chang, Bhiwani, Haryana. Brands: Viva Lite, Wealthy, Uphaar, Rass.",
    brands: "Four brands",
    brandRows: [
      ["Viva Lite", "Viva Lite GEM refined cottonseed oil, in 1 L, 5 L, 15 L and 15 kg packs. A Viva Lite Health soyabean oil is to be confirmed."],
      ["Wealthy", "Refined cottonseed oil in a 15 kg tin."],
      ["Uphaar", "Refined soyabean oil in 15 kg and 15 L tins. Vanaspati to be confirmed."],
      ["Rass", "Vanaspati, to be confirmed."],
    ],
    story: "Our story",
    founded: "Started in",
    people: "The people behind it",
    motto: "What we stand for",
    where: "Where we are",
    contact: "Contact us",
  },
  hi: {
    title: "नेशनल एग्रो फ़ूड्स के बारे में",
    lede: "नेशनल एग्रो फ़ूड्स भिवानी ज़िले, हरियाणा में महम–भिवानी रोड पर गाँव चांग में खाद्य तेल और वनस्पति बनाता और पैक करता है।",
    description: "नेशनल एग्रो फ़ूड्स गाँव चांग, भिवानी, हरियाणा में खाद्य तेल और वनस्पति बनाता और पैक करता है। ब्रांड: Viva Lite, Wealthy, उपहार, रस।",
    brands: "चार ब्रांड",
    brandRows: [
      ["Viva Lite", "Viva Lite GEM रिफाइंड बिनौला तेल, 1 लीटर, 5 लीटर, 15 लीटर और 15 किलो पैक में। Viva Lite Health सोयाबीन तेल की पुष्टि बाकी।"],
      ["Wealthy", "15 किलो टिन में रिफाइंड बिनौला तेल।"],
      ["उपहार", "15 किलो और 15 लीटर टिन में रिफाइंड सोयाबीन तेल। वनस्पति की पुष्टि बाकी।"],
      ["रस", "वनस्पति, पुष्टि बाकी।"],
    ],
    story: "हमारी कहानी",
    founded: "शुरुआत",
    people: "इसके पीछे के लोग",
    motto: "हमारे मूल्य",
    where: "हम कहाँ हैं",
    contact: "संपर्क करें",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/about`, languages: { en: "/en/about", hi: "/hi/about" } },
    ...share(lang, "about", title, description, `/${lang}/about`),
  };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head" style={{ background: "var(--field)" }}>
        <h1>{t.title}</h1>
        <p>{t.lede}</p>
      </header>
      <section className="section prose">
        <h2>{t.brands}</h2>
        <dl className="brand-list">
          {t.brandRows.map(([b, d]) => (
            <div key={b}>
              <dt>{b}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        <h2>{t.story}</h2>
        <p>
          {t.founded}: <Placeholder k="founded" lang={lang} />
        </p>
        <p>
          {t.people}: <Placeholder k="people" lang={lang} />
        </p>
        <p>
          {t.motto}: <Placeholder k="motto" lang={lang} />
        </p>
        <h2>{t.where}</h2>
        <address style={{ fontStyle: "normal", marginTop: ".6rem" }}>{company.address[lang]}</address>
        <p>
          <Placeholder k="map" lang={lang} />
        </p>
        <p style={{ marginTop: "1.5rem" }}>
          <Link className="btn btn-line" href={`/${lang}/contact`}>
            {t.contact}
          </Link>
        </p>
      </section>
    </>
  );
}
