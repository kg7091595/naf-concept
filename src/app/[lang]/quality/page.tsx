import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { share } from "@/lib/share";
import { hasLocale } from "@/content/i18n";

const copy = {
  en: {
    title: "Quality",
    lede: "What is printed on our packs today, and the documents we will show here once they are supplied.",
    description: "Pack statements, certificates and lab reports for National Agro Foods edible oils. Concept page with placeholders.",
    label: "Printed on the cottonseed oil label (2024)",
    labelRows: [
      "Fortified with vitamins A and D, with the +F mark",
      "Free from argemone oil",
      "Trans fat not more than 2%",
      "Antioxidant: TBHQ",
      "Not to be sold loose",
    ],
    labelNote: "As printed on the 2024 Viva Lite GEM 15 kg label. Still to be confirmed by National Agro Foods.",
    licence: "FSSAI licence",
    licenceNote: "Two different numbers appear on older packs, so we will show only the current one.",
    certs: "Certificates",
    certsNote: "Older packs and websites say the company is ISO 22000:2018 certified and HACCP approved. We will show each certificate here, with the certifying body and expiry date, once it is supplied.",
    lab: "Lab reports",
    labBody: "Our proposal is to show each bulk tanker's results on its own page.",
    labLink: "See the Tanker Passport",
    process: "How the oil is made",
  },
  hi: {
    title: "गुणवत्ता",
    lede: "आज हमारे पैक पर क्या छपा है, और कौन से दस्तावेज़ मिलने पर यहाँ दिखाएँगे।",
    description: "नेशनल एग्रो फ़ूड्स के खाद्य तेल के पैक की जानकारी, प्रमाणपत्र और लैब रिपोर्ट। प्लेसहोल्डर वाला कॉन्सेप्ट पेज।",
    label: "बिनौला तेल के लेबल (2024) पर छपा",
    labelRows: ["+F निशान के साथ विटामिन A और D से फोर्टिफाइड", "आर्जीमोन तेल से मुक्त", "ट्रांस वसा 2% से अधिक नहीं", "एंटीऑक्सीडेंट: TBHQ", "खुला बेचना मना है"],
    labelNote: "2024 के Viva Lite GEM 15 किलो लेबल पर छपे अनुसार। National Agro Foods से पुष्टि बाकी।",
    licence: "FSSAI लाइसेंस",
    licenceNote: "पुराने पैक पर दो अलग नंबर छपे हैं, इसलिए यहाँ सिर्फ़ मौजूदा नंबर दिखाएँगे।",
    certs: "प्रमाणपत्र",
    certsNote: "पुराने पैक और वेबसाइटों पर लिखा है कि कंपनी ISO 22000:2018 प्रमाणित और HACCP स्वीकृत है। हर प्रमाणपत्र, जारी करने वाली संस्था और समाप्ति तिथि के साथ, मिलने पर यहाँ दिखाएँगे।",
    lab: "लैब रिपोर्ट",
    labBody: "हमारा प्रस्ताव है कि हर थोक टैंकर के नतीजे उसके अपने पेज पर दिखें।",
    labLink: "टैंकर पासपोर्ट देखें",
    process: "तेल कैसे बनता है",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/quality">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/quality`, languages: { en: "/en/quality", hi: "/hi/quality" } },
    ...share(lang, "quality", title, description, `/${lang}/quality`),
  };
}

export default async function QualityPage({ params }: PageProps<"/[lang]/quality">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head tone-teal">
        <h1>{t.title}</h1>
        <p>{t.lede}</p>
      </header>
      <section className="section prose">
        <h2>{t.label}</h2>
        <ul className="label-says" style={{ marginTop: ".75rem" }}>
          {t.labelRows.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="source" style={{ marginTop: ".75rem" }}>
          {t.labelNote}
        </p>
        <h2>{t.licence}</h2>
        <p>
          <Placeholder k="fssai" lang={lang} />
        </p>
        <p className="note">{t.licenceNote}</p>
        <h2>{t.certs}</h2>
        <p>{t.certsNote}</p>
        <p>
          <Placeholder k="iso" lang={lang} />
        </p>
        <p>
          <Placeholder k="haccp" lang={lang} />
        </p>
        <h2>{t.lab}</h2>
        <p>
          {t.labBody} <Link href={`/${lang}/passport`}>{t.labLink}</Link>
        </p>
        <p>
          <Placeholder k="labReports" lang={lang} />
        </p>
        <h2>{t.process}</h2>
        <p>
          <Placeholder k="process" lang={lang} />
        </p>
      </section>
    </>
  );
}
