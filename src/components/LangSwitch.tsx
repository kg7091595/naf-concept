"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { switchLocalePath, type Locale } from "@/content/i18n";

export function LangSwitch({ lang, label }: { lang: Locale; label: string }) {
  const pathname = usePathname() ?? `/${lang}`;
  return (
    <div className="lang" role="group" aria-label={label}>
      <Link href={switchLocalePath(pathname, "en")} hrefLang="en" lang="en" aria-current={lang === "en" ? "true" : undefined}>
        EN
      </Link>
      <Link href={switchLocalePath(pathname, "hi")} hrefLang="hi" lang="hi" aria-current={lang === "hi" ? "true" : undefined}>
        हिं
      </Link>
    </div>
  );
}
