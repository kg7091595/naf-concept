"use client";

import Link from "next/link";
import { useState } from "react";
import { SAMPLE_NOTE, SKUS, formatINR, type Stock } from "@/content/rates";
import type { Locale } from "@/content/i18n";
import { backdateRates, publishRates, resetRates, stampText, useRates } from "@/lib/rateStore";
import { PhoneMock } from "./PhoneMock";

const T = {
  en: {
    title: "Update rates",
    body: "The office screen. Change a rate, tap Publish, and every dealer's rate card changes at once.",
    live: "In the live site only office staff can open this screen.",
    tip: "Tip: open the dealer card in a second tab or phone to watch it change.",
    current: (s: string) => `Current rates published at ${s}`,
    rate: "Rate per pack (₹)",
    stock: "Stock",
    stocks: { in: "In stock", limited: "Limited", out: "Out of stock" } as Record<Stock, string>,
    publish: "Publish rates",
    nothing: "Nothing has changed yet.",
    changed: (n: number) => (n === 1 ? "1 change ready to publish" : `${n} changes ready to publish`),
    done: (t: string, n: number) => `Published at ${t}. ${n === 1 ? "1 rate changed" : `${n} rates changed`}.`,
    nudge: "Dealers would get this message:",
    card: "Open the dealer rate card",
    demo: "Demo controls",
    reset: "Reset to the sample rates",
    yesterday: "Make the rates a day old (shows the warning dealers see)",
    msg: (lines: string[], t: string) => `National Agro Foods rate update, ${t}\n\n${lines.join("\n")}\n\nSee today's rates and order: [dealer link]`,
  },
  hi: {
    title: "भाव बदलें",
    body: "ऑफ़िस की स्क्रीन। भाव बदलें, जारी करें दबाएँ, और हर डीलर का भाव कार्ड तुरंत बदल जाएगा।",
    live: "असली साइट पर यह स्क्रीन सिर्फ़ ऑफ़िस स्टाफ़ खोल सकेगा।",
    tip: "सुझाव: बदलाव देखने के लिए डीलर कार्ड दूसरे टैब या फ़ोन पर खोलें।",
    current: (s: string) => `मौजूदा भाव ${s} पर जारी`,
    rate: "प्रति पैक भाव (₹)",
    stock: "स्टॉक",
    stocks: { in: "स्टॉक में", limited: "सीमित", out: "स्टॉक ख़त्म" } as Record<Stock, string>,
    publish: "भाव जारी करें",
    nothing: "अभी कुछ नहीं बदला।",
    changed: (n: number) => `${n} बदलाव जारी करने के लिए तैयार`,
    done: (t: string, n: number) => `${t} पर जारी। ${n} भाव बदले।`,
    nudge: "डीलरों को यह संदेश मिलेगा:",
    card: "डीलर भाव कार्ड खोलें",
    demo: "डेमो कंट्रोल",
    reset: "नमूना भाव पर वापस जाएँ",
    yesterday: "भाव एक दिन पुराने कर दें (डीलर को दिखने वाली चेतावनी देखें)",
    msg: (lines: string[], t: string) => `नेशनल एग्रो फ़ूड्स भाव अपडेट, ${t}\n\n${lines.join("\n")}\n\nआज के भाव देखें और ऑर्डर करें: [डीलर लिंक]`,
  },
};

type Draft = Record<string, { rate?: string; stock?: Stock }>;

export function RateUpdate({ lang }: { lang: Locale }) {
  const tx = T[lang];
  const state = useRates();
  const [draft, setDraft] = useState<Draft>({});
  const [result, setResult] = useState<{ text: string; msg: string | null } | null>(null);

  const value = (id: string) => draft[id]?.rate ?? String(state.rows[id].rate);
  const stock = (id: string) => draft[id]?.stock ?? state.rows[id].stock;
  const changes = SKUS.filter((s) => {
    const v = Number(value(s.id));
    return (Number.isFinite(v) && v > 0 && v !== state.rows[s.id].rate) || stock(s.id) !== state.rows[s.id].stock;
  });
  const invalid = SKUS.some((s) => !(Number(value(s.id)) > 0));

  const publish = () => {
    const next = Object.fromEntries(SKUS.map((s) => [s.id, { rate: Math.round(Number(value(s.id))), stock: stock(s.id) }]));
    const st = publishRates(next);
    const lines = (st.lastChange ?? []).map((c) => {
      const s = SKUS.find((k) => k.id === c.id)!;
      const d = c.to - c.from;
      return `${s.brand} ${s.product[lang]}, ${s.pack[lang]}: ${formatINR(c.from)} → ${formatINR(c.to)} (${d > 0 ? "▲" : "▼"} ₹${Math.abs(d)})`;
    });
    const t = stampText(st, lang);
    setDraft({});
    setResult({ text: tx.done(t, lines.length), msg: lines.length ? tx.msg(lines, t) : null });
    requestAnimationFrame(() => document.getElementById("publish-result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      <header className="page-head">
        <h1>{tx.title}</h1>
        <p>{tx.body}</p>
        <p className="note" style={{ marginTop: ".6rem" }}>
          {tx.live} {SAMPLE_NOTE[lang]}
        </p>
      </header>
      <section className="section">
        <p className="board-stamp">{tx.current(stampText(state, lang))}</p>
        <form
          className="update-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!invalid) publish();
          }}
        >
          <ul className="update-rows">
            {SKUS.map((s) => {
              const changed = changes.includes(s);
              const v = Number(value(s.id));
              const d = Number.isFinite(v) ? Math.round(v) - state.rows[s.id].rate : 0;
              return (
                <li key={s.id} data-changed={changed ? "1" : "0"}>
                  <span className="ur-name">
                    {s.brand} {s.product[lang]}
                    <small>{s.pack[lang]}</small>
                  </span>
                  <label className="ur-field">
                    <span className="visually-hidden">
                      {tx.rate}: {s.brand} {s.pack[lang]}
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={value(s.id)}
                      onChange={(e) => setDraft((x) => ({ ...x, [s.id]: { ...x[s.id], rate: e.target.value } }))}
                    />
                    {d !== 0 && <small className={d > 0 ? "chg-up" : "chg-down"}>{d > 0 ? `▲ ₹${d}` : `▼ ₹${-d}`}</small>}
                  </label>
                  <label className="ur-field">
                    <span className="visually-hidden">
                      {tx.stock}: {s.brand} {s.pack[lang]}
                    </span>
                    <select value={stock(s.id)} onChange={(e) => setDraft((x) => ({ ...x, [s.id]: { ...x[s.id], stock: e.target.value as Stock } }))}>
                      {(["in", "limited", "out"] as Stock[]).map((k) => (
                        <option key={k} value={k}>
                          {tx.stocks[k]}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="publish-bar">
            <span>{changes.length ? tx.changed(changes.length) : tx.nothing}</span>
            <button className="btn btn-solid" type="submit" disabled={!changes.length || invalid}>
              {tx.publish}
            </button>
          </div>
        </form>

        {result && (
          <div className="order-preview" id="publish-result" role="status" style={{ marginTop: "1.5rem", scrollMarginTop: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.4rem" }}>{result.text}</h2>
              {result.msg && <p>{tx.nudge}</p>}
              <p style={{ marginTop: "1rem" }}>
                <Link className="btn btn-line" href={`/${lang}/dealers/rates`}>
                  {tx.card}
                </Link>
              </p>
            </div>
            {result.msg && <PhoneMock lang={lang} text={result.msg} from="National Agro Foods" />}
          </div>
        )}

        <p className="note" style={{ marginTop: "1.25rem" }}>
          {tx.tip}
        </p>
        <details className="demo-controls">
          <summary>{tx.demo}</summary>
          <div className="actions" style={{ marginTop: ".75rem" }}>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                resetRates();
                setDraft({});
                setResult(null);
              }}
            >
              {tx.reset}
            </button>
            <button type="button" className="btn btn-line" onClick={() => backdateRates(26)}>
              {tx.yesterday}
            </button>
          </div>
        </details>
      </section>
    </>
  );
}
