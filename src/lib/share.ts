import type { Metadata } from "next";
import type { Locale } from "@/content/i18n";

/**
 * Open Graph and Twitter card fields for a page. The images are built by
 * scripts/make-og.mjs (public/og/<name>-<lang>.png) and carry the concept line.
 * Page-level openGraph replaces the layout's, so siteName and locale are repeated here.
 */
export function share(lang: Locale, image: string, title: string, description: string, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: `/og/${image}-${lang}.png`, width: 1200, height: 630, alt: title }];
  return {
    openGraph: {
      siteName: "National Agro Foods (concept)",
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      type: "website",
      url: path,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
