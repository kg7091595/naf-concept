import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoForm, type Field } from "@/components/DemoForm";
import { Placeholder } from "@/components/Placeholder";
import { ui } from "@/content/dict";
import { hasLocale, type Locale } from "@/content/i18n";
import { share } from "@/lib/share";
import { products } from "@/content/products";

const copy = {
  en: {
    title: "Dealers and bulk buyers",
    lede: "Dealers see today's rate for every pack and order at that rate from their phone. Bulk buyers can ask for a price.",
    description: "Dealer rate card, dealer enquiries and bulk prices for National Agro Foods edible oils and vanaspati.",
    how: "How the rate card works",
    steps: [
      ["The office publishes rates", "Each morning, or whenever a rate moves, someone in the office changes it on one phone screen and taps Publish."],
      ["Dealers check them", "Each dealer logs in and sees every pack's rate, what moved since the last update, and what is in stock."],
      ["Dealers order at that rate", "They tap quantities, see the total in packs, kg, litres and rupees, and send the order to the sales WhatsApp."],
    ],
    private: "Rates are only shown to logged-in dealers. Nothing is public.",
    regions: "Where we supply",
    become: "Become a dealer",
    becomeBody: "Tell us about your shop and the sales team will call you.",
    bulk: "Ask for a bulk price",
    bulkBody: "For caterers, halwais, hotels and factories buying in volume, and tanker loads.",
    send: "Send enquiry",
    f: {
      business: "Shop or business name",
      name: "Your name",
      town: "Town or district",
      phone: "Phone number",
      phoneHint: "Demo: you can type any number. It is not sent.",
      products: "Products you want to stock",
      message: "Anything else",
      product: "Product",
      qty: "How much",
      unit: "In",
      units: ["15 kg tins", "15 L tins", "kg, loose", "Tanker load"],
      when: "When do you need it",
      whenOptions: ["This week", "This month", "Regular monthly supply"],
    },
  },
  hi: {
    title: "डीलर और थोक खरीदार",
    lede: "डीलर हर पैक का आज का भाव देखते हैं और फ़ोन से उसी भाव पर ऑर्डर करते हैं। थोक खरीदार भाव पूछ सकते हैं।",
    description: "नेशनल एग्रो फ़ूड्स के खाद्य तेल और वनस्पति के लिए डीलर भाव कार्ड, डीलर पूछताछ और थोक भाव।",
    how: "भाव कार्ड कैसे काम करता है",
    steps: [
      ["ऑफ़िस भाव जारी करता है", "हर सुबह, या जब भी भाव बदले, ऑफ़िस में कोई एक फ़ोन स्क्रीन पर भाव बदलकर जारी करें दबाता है।"],
      ["डीलर भाव देखते हैं", "हर डीलर लॉगिन करके हर पैक का भाव, पिछले अपडेट से क्या बदला, और क्या स्टॉक में है, देखता है।"],
      ["डीलर उसी भाव पर ऑर्डर करते हैं", "मात्रा चुनते हैं, पैक, किलो, लीटर और रुपये में कुल देखते हैं, और ऑर्डर सेल्स WhatsApp पर भेजते हैं।"],
    ],
    private: "भाव सिर्फ़ लॉगिन किए डीलरों को दिखते हैं। कुछ भी सार्वजनिक नहीं।",
    regions: "हम कहाँ सप्लाई करते हैं",
    become: "डीलर बनें",
    becomeBody: "अपनी दुकान के बारे में बताएँ, सेल्स टीम आपको फ़ोन करेगी।",
    bulk: "थोक भाव पूछें",
    bulkBody: "कैटरर, हलवाई, होटल और फ़ैक्ट्री के लिए जो ज़्यादा मात्रा में खरीदते हैं, और टैंकर लोड।",
    send: "पूछताछ भेजें",
    f: {
      business: "दुकान या व्यापार का नाम",
      name: "आपका नाम",
      town: "शहर या ज़िला",
      phone: "फ़ोन नंबर",
      phoneHint: "डेमो: कोई भी नंबर लिखें। यह भेजा नहीं जाएगा।",
      products: "आप कौन से उत्पाद रखना चाहते हैं",
      message: "और कुछ",
      product: "उत्पाद",
      qty: "कितना",
      unit: "किसमें",
      units: ["15 किलो टिन", "15 लीटर टिन", "किलो, खुला", "टैंकर लोड"],
      when: "कब चाहिए",
      whenOptions: ["इस हफ़्ते", "इस महीने", "हर महीने नियमित सप्लाई"],
    },
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/dealers">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: copy[lang].title,
    description: copy[lang].description,
    alternates: { canonical: `/${lang}/dealers`, languages: { en: "/en/dealers", hi: "/hi/dealers" } },
    ...share(lang, "dealers", copy[lang].title, copy[lang].description, `/${lang}/dealers`),
  };
}

export default async function DealersPage({ params }: PageProps<"/[lang]/dealers">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head" style={{ background: "var(--stalk)", color: "#eef2e8" }}>
        <h1 style={{ color: "var(--field)" }}>{t.title}</h1>
        <p>{t.lede}</p>
        <div className="actions on-dark" style={{ marginTop: "1.25rem" }}>
          <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
            {ui.dealerLogin[lang]}
          </Link>
          <a className="btn btn-line" href="#become">
            {t.become}
          </a>
          <a className="btn btn-line" href="#bulk">
            {t.bulk}
          </a>
        </div>
      </header>

      <section className="section" aria-labelledby="how-title">
        <h2 id="how-title" className="section-head">
          {t.how}
        </h2>
        <ol className="steps">
          {t.steps.map(([h, p]) => (
            <li key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
        <p className="note" style={{ marginTop: "1rem" }}>
          {t.private}
        </p>
        <h2 style={{ fontSize: "1.5rem", marginTop: "2rem" }}>{t.regions}</h2>
        <p style={{ marginTop: ".5rem" }}>
          <Placeholder k="regions" lang={lang} />
        </p>
      </section>

      <div className="form-pair">
        <section className="section" id="become" aria-labelledby="become-title">
          <h2 id="become-title">{t.become}</h2>
          <p style={{ margin: ".4rem 0 1.25rem" }}>{t.becomeBody}</p>
          <DemoForm id="become" lang={lang} fields={becomeFields(lang)} submit={t.send} />
        </section>
        <section className="section" id="bulk" aria-labelledby="bulk-title" style={{ background: "var(--mist)" }}>
          <h2 id="bulk-title">{t.bulk}</h2>
          <p style={{ margin: ".4rem 0 .5rem" }}>{t.bulkBody}</p>
          <p style={{ marginBottom: "1.25rem" }}>
            <Placeholder k="bulk" lang={lang} />
          </p>
          <DemoForm id="bulk" lang={lang} fields={bulkFields(lang)} submit={t.send} />
        </section>
      </div>
    </>
  );
}

function becomeFields(lang: Locale): Field[] {
  const f = copy[lang].f;
  return [
    { name: "business", label: f.business, required: true },
    { name: "name", label: f.name, required: true },
    { name: "town", label: f.town, required: true },
    { name: "phone", label: f.phone, type: "tel", required: true, hint: f.phoneHint },
    { name: "products", label: f.products, type: "checkboxes", options: products.map((p) => p.name[lang]) },
    { name: "message", label: f.message, type: "textarea" },
  ];
}

function bulkFields(lang: Locale): Field[] {
  const f = copy[lang].f;
  return [
    { name: "product", label: f.product, type: "select", options: products.map((p) => p.name[lang]), required: true },
    { name: "qty", label: f.qty, type: "number", required: true },
    { name: "unit", label: f.unit, type: "select", options: f.units, required: true },
    { name: "town", label: f.town, required: true },
    { name: "when", label: f.when, type: "select", options: f.whenOptions },
    { name: "phone", label: f.phone, type: "tel", required: true, hint: f.phoneHint },
  ];
}
