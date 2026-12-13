import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductList } from "@/components/ProductList";
import { share } from "@/lib/share";
import { hasLocale } from "@/content/i18n";

const copy = {
  en: {
    title: "Products",
    body: "Four oils and vanaspati from one plant in Bhiwani. Cottonseed oil has a 3D story; the others follow once it is approved.",
    description: "Refined cottonseed, soyabean and palmolein oils, mustard oil and vanaspati from National Agro Foods, Bhiwani.",
  },
  hi: {
    title: "उत्पाद",
    body: "भिवानी के एक प्लांट से चार तेल और वनस्पति। बिनौला तेल की 3D कहानी तैयार है; बाकी उसकी मंज़ूरी के बाद।",
    description: "नेशनल एग्रो फ़ूड्स, भिवानी के रिफाइंड बिनौला, सोयाबीन और पामोलीन तेल, सरसों का तेल और वनस्पति।",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/products">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: copy[lang].title,
    description: copy[lang].description,
    alternates: { canonical: `/${lang}/products`, languages: { en: "/en/products", hi: "/hi/products" } },
    ...share(lang, "products", copy[lang].title, copy[lang].description, `/${lang}/products`),
  };
}

export default async function ProductsPage({ params }: PageProps<"/[lang]/products">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head">
        <h1>{t.title}</h1>
        <p>{t.body}</p>
      </header>
      <section className="section" style={{ paddingTop: "1rem" }}>
        <ProductList lang={lang} />
      </section>
    </>
  );
}
