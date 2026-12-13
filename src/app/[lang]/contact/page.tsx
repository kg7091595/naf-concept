import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoForm } from "@/components/DemoForm";
import { Placeholder } from "@/components/Placeholder";
import { company } from "@/content/company";
import { ui } from "@/content/dict";
import { share } from "@/lib/share";
import { hasLocale } from "@/content/i18n";

const copy = {
  en: {
    title: "Contact",
    lede: "Call, write or visit the plant. Dealers and bulk buyers can also use the dealer page.",
    description: "Address and contact details for National Agro Foods, Village Chang, Bhiwani, Haryana.",
    visit: "Visit",
    addrNote: "Address as printed on our pack labels.",
    reach: "Phone, WhatsApp and email",
    write: "Send a message",
    send: "Send message",
    name: "Your name",
    phone: "Phone number",
    phoneHint: "Demo: you can type any number. It is not sent.",
    message: "Message",
    dealers: "Dealers and bulk buyers",
  },
  hi: {
    title: "संपर्क",
    lede: "फ़ोन करें, लिखें या प्लांट आएँ। डीलर और थोक खरीदार डीलर पेज भी इस्तेमाल कर सकते हैं।",
    description: "नेशनल एग्रो फ़ूड्स, गाँव चांग, भिवानी, हरियाणा का पता और संपर्क।",
    visit: "पता",
    addrNote: "पैक लेबल पर छपे अनुसार पता।",
    reach: "फ़ोन, WhatsApp और ईमेल",
    write: "संदेश भेजें",
    send: "संदेश भेजें",
    name: "आपका नाम",
    phone: "फ़ोन नंबर",
    phoneHint: "डेमो: कोई भी नंबर लिखें। यह भेजा नहीं जाएगा।",
    message: "संदेश",
    dealers: "डीलर और थोक खरीदार",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/contact`, languages: { en: "/en/contact", hi: "/hi/contact" } },
    ...share(lang, "contact", title, description, `/${lang}/contact`),
  };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head">
        <h1>{t.title}</h1>
        <p>{t.lede}</p>
      </header>
      <div className="form-pair">
        <section className="section">
          <h2 style={{ fontSize: "1.6rem" }}>{t.visit}</h2>
          <address style={{ fontStyle: "normal", marginTop: ".5rem", maxWidth: "34ch" }}>{company.address[lang]}</address>
          <p className="note">{t.addrNote}</p>
          <p style={{ marginTop: ".5rem" }}>
            <Placeholder k="map" lang={lang} />
          </p>
          <h2 style={{ fontSize: "1.6rem", marginTop: "2rem" }}>{t.reach}</h2>
          <ul className="open-list">
            <li>
              <Placeholder k="phone" lang={lang} />
            </li>
            <li>
              <Placeholder k="whatsapp" lang={lang} />
            </li>
            <li>
              <Placeholder k="email" lang={lang} />
            </li>
          </ul>
          <h2 style={{ fontSize: "1.6rem", marginTop: "2rem" }}>{t.dealers}</h2>
          <div className="actions" style={{ marginTop: ".75rem" }}>
            <Link className="btn btn-solid" href={`/${lang}/dealers/rates`}>
              {ui.dealerLogin[lang]}
            </Link>
            <Link className="btn btn-line" href={`/${lang}/dealers#bulk`}>
              {ui.bulkPrice[lang]}
            </Link>
          </div>
        </section>
        <section className="section" style={{ background: "var(--mist)" }}>
          <h2 style={{ fontSize: "1.6rem", marginBottom: "1rem" }}>{t.write}</h2>
          <DemoForm
            id="contact"
            lang={lang}
            submit={t.send}
            fields={[
              { name: "name", label: t.name, required: true },
              { name: "phone", label: t.phone, type: "tel", hint: t.phoneHint },
              { name: "message", label: t.message, type: "textarea", required: true },
            ]}
          />
        </section>
      </div>
    </>
  );
}
