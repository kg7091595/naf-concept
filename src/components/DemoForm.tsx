"use client";

import { useState } from "react";
import { ui } from "@/content/dict";
import type { Locale } from "@/content/i18n";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "select" | "textarea" | "checkboxes";
  options?: string[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
};

const t = {
  en: {
    title: "Not sent: this is a demo",
    body: "In the live site the sales team would receive this:",
    again: "Fill it in again",
    empty: "(left blank)",
  },
  hi: {
    title: "भेजा नहीं गया: यह डेमो है",
    body: "असली साइट पर सेल्स टीम को यह मिलेगा:",
    again: "फिर से भरें",
    empty: "(ख़ाली)",
  },
};

/**
 * A form that never leaves the browser. On submit it shows what the sales team would get.
 * Nothing is sent, stored or logged (brief: forms stay in demo mode).
 */
export function DemoForm({ id, lang, fields, submit }: { id: string; lang: Locale; fields: Field[]; submit: string }) {
  const tx = t[lang];
  const [summary, setSummary] = useState<[string, string][] | null>(null);

  if (summary) {
    return (
      <div className="demo-result" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
        <h3>{tx.title}</h3>
        <p>{tx.body}</p>
        <dl>
          {summary.map(([k, v]) => (
            <div key={k} style={{ display: "contents" }}>
              <dt>{k}</dt>
              <dd>{v || tx.empty}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn btn-line" style={{ marginTop: "1rem" }} onClick={() => setSummary(null)}>
          {tx.again}
        </button>
      </div>
    );
  }

  return (
    <form
      className="form"
      noValidate={false}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setSummary(fields.map((f) => [f.label, data.getAll(f.name).map(String).filter(Boolean).join(", ")]));
      }}
    >
      <p className="demo-banner">{ui.demoForm[lang]}</p>
      {fields.map((f) => {
        const fid = `${id}-${f.name}`;
        const hint = f.hint ? `${fid}-hint` : undefined;
        if (f.type === "checkboxes") {
          return (
            <fieldset key={f.name} className="field checks">
              <legend>{f.label}</legend>
              {f.options?.map((o) => (
                <label key={o}>
                  <input type="checkbox" name={f.name} value={o} /> {o}
                </label>
              ))}
            </fieldset>
          );
        }
        return (
          <div key={f.name} className="field">
            <label htmlFor={fid}>{f.label}</label>
            {f.type === "select" ? (
              <select id={fid} name={f.name} required={f.required} aria-describedby={hint} defaultValue="">
                <option value="" disabled>
                  {lang === "hi" ? "चुनें" : "Choose"}
                </option>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : f.type === "textarea" ? (
              <textarea id={fid} name={f.name} required={f.required} aria-describedby={hint} placeholder={f.placeholder} />
            ) : (
              <input
                id={fid}
                name={f.name}
                type={f.type ?? "text"}
                inputMode={f.type === "tel" || f.type === "number" ? "numeric" : undefined}
                required={f.required}
                aria-describedby={hint}
                placeholder={f.placeholder}
                autoComplete={f.autoComplete ?? "off"}
                min={f.type === "number" ? 1 : undefined}
              />
            )}
            {f.hint && (
              <span id={hint} className="hint">
                {f.hint}
              </span>
            )}
          </div>
        );
      })}
      <button className="btn btn-solid" type="submit">
        {submit}
      </button>
    </form>
  );
}
