import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RateUpdate } from "@/components/rates/RateUpdate";
import { hasLocale } from "@/content/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/dealers/update">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: lang === "hi" ? "भाव बदलें (ऑफ़िस)" : "Update rates (office)",
    description: lang === "hi" ? "ऑफ़िस स्टाफ़ के लिए भाव बदलने की स्क्रीन। डेमो।" : "The office screen for publishing dealer rates. Demo.",
  };
}

export default async function UpdatePage({ params }: PageProps<"/[lang]/dealers/update">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <RateUpdate lang={lang} />;
}
