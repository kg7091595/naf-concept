import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Passport } from "@/components/passport/Passport";
import { Qr } from "@/components/passport/Qr";
import { ui } from "@/content/dict";
import { hasLocale, SITE_URL } from "@/content/i18n";
import { getTanker, sampleNote, statusText, tankers } from "@/content/passport";
import { getProduct } from "@/content/products";
import { share } from "@/lib/share";

/** Like the product pages: every passport is prerendered whole. */
export const instant = false;

export function generateStaticParams() {
  return tankers.map((t) => ({ id: t.id }));
}

const copy = {
  en: {
    tanker: "Tanker",
    description: "A sample Tanker Passport: lab results, seals, previous loads and weight for one bulk oil tanker. Made-up data.",
    scan: "Scan to open this page on a phone",
    scanBody: "The driver carries this code. Your gate team scans it and sees the same page.",
    qr: "QR code that opens this tanker's page",
    others: "Other sample tankers",
  },
  hi: {
    tanker: "टैंकर",
    description: "नमूना टैंकर पासपोर्ट: एक थोक तेल टैंकर के लैब नतीजे, सील, पिछले लोड और वज़न। बनाया हुआ डेटा।",
    scan: "फ़ोन पर यही पेज खोलने के लिए स्कैन करें",
    scanBody: "यह कोड ड्राइवर के पास रहता है। आपकी गेट टीम इसे स्कैन करके यही पेज देखती है।",
    qr: "QR कोड, जो इस टैंकर का पेज खोलता है",
    others: "दूसरे नमूना टैंकर",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/passport/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const tk = getTanker(id);
  if (!tk || !hasLocale(lang)) return {};
  const title = `${copy[lang].tanker} ${id.toUpperCase()}`;
  const path = `/passport/${id}`;
  return {
    title,
    description: copy[lang].description,
    alternates: { canonical: `/${lang}${path}`, languages: { en: `/en${path}`, hi: `/hi${path}` } },
    ...share(lang, "passport", title, copy[lang].description, `/${lang}${path}`),
  };
}

export default async function TankerPage({ params }: PageProps<"/[lang]/passport/[id]">) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const tk = getTanker(id);
  const product = tk && getProduct(tk.slug);
  if (!tk || !product) notFound();
  const t = copy[lang];
  return (
    <>
      <header className="page-head pp-head">
        <nav className="crumbs" aria-label={lang === "hi" ? "आप यहाँ हैं" : "You are here"}>
          <Link href={`/${lang}/passport`}>{ui.nav.passport[lang]}</Link>
        </nav>
        <h1>{product.name[lang]}</h1>
        <p>
          {t.tanker} {tk.id.toUpperCase()}. {statusText[tk.status][lang]}
          {lang === "hi" ? "।" : "."}
        </p>
      </header>
      <section className="section alt pp-page">
        <p className="demo-banner">{sampleNote[lang]}</p>
        <div className="pp-grid">
          <Passport key={tk.id} tanker={tk} lang={lang} />
          <aside className="pp-side">
            <div className="pp-card">
              <Qr url={`${SITE_URL}/${lang}/passport/${tk.id}`} label={t.qr} />
              <h2>{t.scan}</h2>
              <p className="note">{t.scanBody}</p>
            </div>
            <div className="pp-card">
              <h2>{t.others}</h2>
              <ul className="pp-others">
                {tankers
                  .filter((x) => x.id !== tk.id)
                  .map((x) => (
                    <li key={x.id}>
                      <Link className="link" href={`/${lang}/passport/${x.id}`}>
                        {x.id.toUpperCase()}
                      </Link>
                      <span className="note">{statusText[x.status][lang]}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
