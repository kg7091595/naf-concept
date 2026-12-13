import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { hasLocale } from "@/content/i18n";
import { share } from "@/lib/share";
import { products } from "@/content/products";

const copy = {
  en: {
    title: "Kitchen",
    lede: "Which of our oils to reach for, and recipes once they are approved.",
    description: "Which National Agro Foods oil to use for frying, tadka, sweets and everyday cooking.",
    which: "Which oil for what",
    recipes: "Recipes",
    recipesNote: "The old site's recipes looked copied from elsewhere, so none are reused here.",
  },
  hi: {
    title: "रसोई",
    lede: "किस काम के लिए कौन सा तेल, और मंज़ूरी के बाद रेसिपी।",
    description: "तलने, तड़के, मिठाई और रोज़ के खाने के लिए नेशनल एग्रो फ़ूड्स का कौन सा तेल।",
    which: "किस काम के लिए कौन सा तेल",
    recipes: "रेसिपी",
    recipesNote: "पुरानी साइट की रेसिपी कहीं और से ली गई लगती थीं, इसलिए यहाँ कोई दोबारा नहीं ली गई।",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/kitchen">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { title, description } = copy[lang];
  return {
    title,
    description,
    alternates: { canonical: `/${lang}/kitchen`, languages: { en: "/en/kitchen", hi: "/hi/kitchen" } },
    ...share(lang, "kitchen", title, description, `/${lang}/kitchen`),
  };
}

export default async function KitchenPage({ params }: PageProps<"/[lang]/kitchen">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head" style={{ background: "var(--oil-lit)" }}>
        <h1>{t.title}</h1>
        <p>{t.lede}</p>
      </header>
      <section className="section">
        <h2 className="section-head">{t.which}</h2>
        <dl className="uses">
          {products.map((p) => (
            <div key={p.slug} style={{ ["--swatch" as string]: p.world.stage }}>
              <dt>
                <Link href={`/${lang}/products/${p.slug}`}>{p.name[lang]}</Link>
              </dt>
              <dd>{p.use[lang]}</dd>
            </div>
          ))}
        </dl>
        <p style={{ marginTop: "1rem" }}>
          <Placeholder k="cookingUse" lang={lang} />
        </p>
        <h2 style={{ fontSize: "1.6rem", marginTop: "2.5rem" }}>{t.recipes}</h2>
        <p style={{ marginTop: ".5rem" }}>
          <Placeholder k="recipes" lang={lang} />
        </p>
        <p className="note" style={{ marginTop: ".5rem" }}>
          {t.recipesNote}
        </p>
      </section>
    </>
  );
}
