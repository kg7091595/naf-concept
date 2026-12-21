import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Interactions } from "@/components/Interactions";
import { JsonLd } from "@/components/JsonLd";
import { ConceptBanner, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { company } from "@/content/company";
import { ui } from "@/content/dict";
import { hasLocale, locales, SITE_URL } from "@/content/i18n";
import { fontVars } from "../fonts";
import "../globals.css";


export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const hi = lang === "hi";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: hi ? "नेशनल एग्रो फ़ूड्स, भिवानी: खाद्य तेल और वनस्पति" : "National Agro Foods, Bhiwani: edible oils and vanaspati",
      template: hi ? "%s | नेशनल एग्रो फ़ूड्स (कॉन्सेप्ट)" : "%s | National Agro Foods (concept)",
    },
    description: hi
      ? "भिवानी, हरियाणा में बने और पैक किए गए खाद्य तेल और वनस्पति। खाद्य उत्पाद निर्माताओं के लिए थोक सप्लाई। (कॉन्सेप्ट प्रस्ताव)"
      : "Edible oils and vanaspati made and packed in Bhiwani, Haryana. Bulk supply for food manufacturers. (Concept proposal)",
    // Unapproved concept: never indexed (also sent as an X-Robots-Tag header and in robots.txt).
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    openGraph: { siteName: "National Agro Foods (concept)", locale: hi ? "hi_IN" : "en_IN", type: "website" },
    icons: { icon: "/favicon.ico" },
  };
}

export const viewport: Viewport = { themeColor: "#071C1A", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name.en,
    alternateName: company.name.hi,
    url: SITE_URL,
    brand: company.brands.map((name) => ({ "@type": "Brand", name })),
    address: { "@type": "PostalAddress", ...company.addressParts },
  };
  return (
    <html lang={lang} className={fontVars}>
      <body>
        <a className="skip" href="#main">
          {ui.skip[lang]}
        </a>
        <ConceptBanner lang={lang} />
        <SiteHeader lang={lang} />
        <main id="main">{children}</main>
        <SiteFooter lang={lang} />
        <JsonLd data={org} />
        <Interactions />
      </body>
    </html>
  );
}
