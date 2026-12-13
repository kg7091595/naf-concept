import type { Metadata } from "next";
import { hasLocale } from "@/content/i18n";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Concept preview" };

const copy = {
  en: {
    title: "Concept preview",
    body: "This is an unapproved concept website for National Agro Foods, prepared by Divora. Enter the passcode you were given.",
    label: "Passcode",
    submit: "Open the concept",
    wrong: "That passcode didn't match. Check it and try again.",
    setup: "The passcode isn't set on this server yet. Set CONCEPT_PASSCODE and restart.",
  },
  hi: {
    title: "कॉन्सेप्ट प्रीव्यू",
    body: "यह National Agro Foods के लिए Divora की तैयार की हुई, अभी मंज़ूर न हुई कॉन्सेप्ट वेबसाइट है। आपको दिया गया पासकोड डालें।",
    label: "पासकोड",
    submit: "कॉन्सेप्ट खोलें",
    wrong: "पासकोड मेल नहीं खाया। जाँचकर फिर से डालें।",
    setup: "इस सर्वर पर अभी पासकोड सेट नहीं है। CONCEPT_PASSCODE सेट करके रीस्टार्ट करें।",
  },
};

export default async function GatePage({ params, searchParams }: PageProps<"/[lang]/gate">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = copy[lang];
  return (
    <section className="gate">
      <div className="gate-card">
        <h1>{t.title}</h1>
        <p>{t.body}</p>
        <Suspense fallback={<GateForm lang={lang} next={`/${lang}`} error={null} />}>
          <GateFormFromQuery lang={lang} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function GateFormFromQuery({ lang, searchParams }: { lang: "en" | "hi"; searchParams: PageProps<"/[lang]/gate">["searchParams"] }) {
  const sp = await searchParams;
  const t = copy[lang];
  const next = typeof sp.next === "string" ? sp.next : `/${lang}`;
  const error = sp.e === "wrong" ? t.wrong : sp.e === "setup" ? t.setup : null;
  return <GateForm lang={lang} next={next} error={error} />;
}

function GateForm({ lang, next, error }: { lang: "en" | "hi"; next: string; error: string | null }) {
  const t = copy[lang];
  return (
    <form className="form" method="post" action="/api/gate">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="lang" value={lang} />
      <div className="field">
        <label htmlFor="passcode">{t.label}</label>
        <input id="passcode" name="passcode" type="password" autoComplete="off" required aria-describedby={error ? "gate-error" : undefined} />
      </div>
      {error && (
        <p id="gate-error" className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-solid" type="submit">
        {t.submit}
      </button>
    </form>
  );
}
