import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RateBoard } from "@/components/rates/RateBoard";
import { hasLocale } from "@/content/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/dealers/rates">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: lang === "hi" ? "आज के भाव (डीलर)" : "Today's rates for dealers",
    description: lang === "hi" ? "डीलरों के लिए हर पैक का आज का भाव, स्टॉक और 30 दिन का चार्ट। डेमो, नमूना भाव।" : "Today's rate, stock and 30-day chart for every pack, for dealers. Demo with sample rates.",
    alternates: { canonical: `/${lang}/dealers/rates`, languages: { en: "/en/dealers/rates", hi: "/hi/dealers/rates" } },
  };
}

export default async function RatesPage({ params }: PageProps<"/[lang]/dealers/rates">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <RateBoard lang={lang} />;
}
