import Image from "next/image";
import Link from "next/link";
import { company } from "@/content/company";
import { nav, ui } from "@/content/dict";
import type { Locale } from "@/content/i18n";
import { LangSwitch } from "./LangSwitch";
import { MobileMenu, NavLinks } from "./NavLinks";
import { Placeholder } from "./Placeholder";

export function ConceptBanner({ lang }: { lang: Locale }) {
  return (
    <div className="concept" role="note">
      <span lang="en">{ui.concept.en}</span>
      {lang === "hi" && <span lang="hi">{ui.concept.hi}</span>}
    </div>
  );
}

export function SiteHeader({ lang }: { lang: Locale }) {
  const items = nav.map((n) => ({ href: `/${lang}${n.href}`, label: n.label[lang] }));
  return (
    <header className="site-header">
      <Link href={`/${lang}`} className="brand" aria-label={ui.home[lang]}>
        {/* The client's own logo file, as archived (265 x 54 px). Vector files requested (CN-40). */}
        <Image src="/brand/naf-logo-old.png" alt="" width={265} height={54} />
      </Link>
      <nav className="nav-desktop" aria-label={ui.menu[lang]}>
        <NavLinks items={items} />
      </nav>
      <Link className="quote-pill" href={`/${lang}/supply#enquiry`}>
        {ui.requestQuote[lang]}
      </Link>
      <LangSwitch lang={lang} label={ui.language[lang]} />
      <MobileMenu items={[{ href: `/${lang}/supply#enquiry`, label: ui.requestQuote[lang] }, ...items]} label={ui.menu[lang]} />
    </header>
  );
}

export function SiteFooter({ lang }: { lang: Locale }) {
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  return (
    <footer className="site-footer on-dark">
      <h2>{company.name[lang]}</h2>
      <div className="cols">
        <address>
          {company.address[lang]}
          <span className="note" style={{ display: "block", marginTop: ".4rem" }}>
            {t("Address as printed on the pack labels.", "पता पैक लेबल पर छपे अनुसार।")}
          </span>
        </address>
        <ul>
          <li>
            <Placeholder k="phone" lang={lang} />
          </li>
          <li>
            <Placeholder k="email" lang={lang} />
          </li>
          <li>
            <Placeholder k="fssai" lang={lang} />
          </li>
        </ul>
        <ul>
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={`/${lang}${n.href}`}>{n.label[lang]}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="small">
        <p lang="en">{ui.concept.en}</p>
        {lang === "hi" && <p>{ui.hindiReview.hi}</p>}
        <p>
          {t(
            "Pack images are 3D renders with concept labels. Brand names belong to National Agro Foods.",
            "पैक की तस्वीरें कॉन्सेप्ट लेबल वाले 3D रेंडर हैं। ब्रांड नाम National Agro Foods के हैं।",
          )}
        </p>
      </div>
    </footer>
  );
}
