import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoForm, type Field } from "@/components/DemoForm";
import { Placeholder } from "@/components/Placeholder";
import { ui } from "@/content/dict";
import { hasLocale, type Locale } from "@/content/i18n";
import { products } from "@/content/products";
import { share } from "@/lib/share";

const copy = {
  en: {
    title: "Bulk supply",
    lede: "Edible oils and vanaspati for food manufacturers, in tins or by tanker.",
    description: "Bulk edible oils and vanaspati for food manufacturers from National Agro Foods, Bhiwani. Send your requirement.",
    terms: "Supply terms",
    loose: "Soyabean oil and vanaspati are supplied loose by tanker. The other oils are still to be confirmed.",
    enquiry: "Send your requirement",
    enquiryBody: "Tell us which oil you need, how much and where. The sales team replies with a quote.",
    send: "Send requirement",
    f: {
      company: "Company name",
      name: "Your name",
      role: "Your role",
      product: "Product",
      volume: "Volume in tonnes per month",
      form: "Supplied in",
      forms: ["Tanker, loose", "15 kg tins", "15 L tins", "Not sure yet"],
      order: "Type of order",
      orders: ["Trial lot", "One-time order", "Regular monthly supply", "Annual contract"],
      site: "Delivery location",
      phone: "Phone number",
      phoneHint: "Demo: you can type any number. It is not sent.",
      email: "Work email",
      message: "Specification or anything else",
    },
  },
  hi: {
    title: "थोक सप्लाई",
    lede: "खाद्य उत्पाद निर्माताओं के लिए खाद्य तेल और वनस्पति, टिन में या टैंकर से।",
    description: "नेशनल एग्रो फ़ूड्स, भिवानी से खाद्य उत्पाद निर्माताओं के लिए थोक खाद्य तेल और वनस्पति। अपनी ज़रूरत भेजें।",
    terms: "सप्लाई की शर्तें",
    loose: "सोयाबीन तेल और वनस्पति टैंकर में खुले मिलते हैं। बाकी तेलों की पुष्टि बाकी है।",
    enquiry: "अपनी ज़रूरत भेजें",
    enquiryBody: "बताएँ कि कौन सा तेल, कितना और कहाँ चाहिए। सेल्स टीम कोटेशन के साथ जवाब देगी।",
    send: "ज़रूरत भेजें",
    f: {
      company: "कंपनी का नाम",
      name: "आपका नाम",
      role: "आपका पद",
      product: "उत्पाद",
      volume: "मात्रा, टन प्रति माह",
      form: "किस रूप में",
      forms: ["टैंकर, खुला", "15 किलो टिन", "15 लीटर टिन", "अभी तय नहीं"],
      order: "ऑर्डर का प्रकार",
      orders: ["ट्रायल लॉट", "एक बार का ऑर्डर", "हर महीने नियमित सप्लाई", "सालाना कॉन्ट्रैक्ट"],
      site: "डिलीवरी की जगह",
      phone: "फ़ोन नंबर",
      phoneHint: "डेमो: कोई भी नंबर लिखें। यह भेजा नहीं जाएगा।",
      email: "ऑफ़िस का ईमेल",
      message: "स्पेसिफ़िकेशन या और कुछ",
    },
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/supply">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/supply`, languages: { en: "/en/supply", hi: "/hi/supply" } },
    ...share(lang, "supply", title, description, `/${lang}/supply`),
  };
}

export default async function SupplyPage({ params }: PageProps<"/[lang]/supply">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head">
        <h1>{t.title}</h1>
        <p>{t.lede}</p>
        <div className="actions">
          <a className="btn btn-solid" href="#enquiry">
            {ui.requestQuote[lang]}
          </a>
          <Link className="btn btn-line" href={`/${lang}/passport`}>
            {ui.nav.passport[lang]}
          </Link>
        </div>
      </header>
      <div className="form-pair">
        <section className="section" aria-labelledby="terms-title">
          <h2 id="terms-title">{t.terms}</h2>
          <p style={{ marginTop: ".6rem" }}>{t.loose}</p>
          <ul className="open-list">
            <li>
              <Placeholder k="bulk" lang={lang} />
            </li>
            <li>
              <Placeholder k="tankerOils" lang={lang} />
            </li>
            <li>
              <Placeholder k="regions" lang={lang} />
            </li>
            <li>
              <Placeholder k="labReports" lang={lang} />
            </li>
          </ul>
        </section>
        <section className="section alt" id="enquiry" aria-labelledby="enquiry-title">
          <h2 id="enquiry-title">{t.enquiry}</h2>
          <p style={{ margin: ".4rem 0 1.25rem" }}>{t.enquiryBody}</p>
          <DemoForm id="enquiry" lang={lang} fields={enquiryFields(lang)} submit={t.send} />
        </section>
      </div>
    </>
  );
}

function enquiryFields(lang: Locale): Field[] {
  const f = copy[lang].f;
  return [
    { name: "company", label: f.company, required: true },
    { name: "name", label: f.name, required: true },
    { name: "role", label: f.role },
    { name: "product", label: f.product, type: "select", options: products.map((p) => p.name[lang]), required: true },
    { name: "volume", label: f.volume, type: "number", required: true },
    { name: "form", label: f.form, type: "select", options: f.forms, required: true },
    { name: "order", label: f.order, type: "select", options: f.orders },
    { name: "site", label: f.site, required: true },
    { name: "phone", label: f.phone, type: "tel", required: true, hint: f.phoneHint },
    { name: "email", label: f.email, type: "email" },
    { name: "message", label: f.message, type: "textarea" },
  ];
}
