import type { Locale } from "@/content/i18n";

const t = {
  en: { head: "Sales phone", demo: "Preview only. Nothing was sent.", now: "now" },
  hi: { head: "सेल्स फ़ोन", demo: "सिर्फ़ झलक। कुछ भी भेजा नहीं गया।", now: "अभी" },
};

/** A plain phone frame showing a message as the receiving phone would show it. Demo only. */
export function PhoneMock({ lang, text, from }: { lang: Locale; text: string; from?: string }) {
  const tx = t[lang];
  return (
    <figure className="phone">
      <div className="phone-screen">
        <div className="phone-top">
          <span className="phone-avatar" aria-hidden="true">NAF</span>
          <span>{from ?? tx.head}</span>
        </div>
        <div className="phone-chat">
          <p className="bubble">
            {text}
            <time className="bubble-time">{tx.now}</time>
          </p>
        </div>
      </div>
      <figcaption>{tx.demo}</figcaption>
    </figure>
  );
}
