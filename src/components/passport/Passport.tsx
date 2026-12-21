"use client";

import { useState } from "react";
import type { Locale } from "@/content/i18n";
import { tests, WEIGHT_GAP_KG, type Tanker, type TestKey } from "@/content/passport";

const copy = {
  en: {
    pass: "All results are inside your limits.",
    ready: "Tested, sealed and on its way to you.",
    fail: (n: number) => (n === 1 ? "1 result is outside your limit." : `${n} results are outside your limits.`),
    failReady: "Raise a query before it is unloaded.",
    held: "The tanker stays at the plant. It has not been sealed or sent.",
    released: "The plant could now seal it and send it.",
    lab: "The lab results are not in yet.",
    labBody: "The tanker is not sealed or sent until they are.",
    unset: "Enter a limit for every test.",
    unsetBody: "Each result is checked against the limit you set.",
    results: "Lab results against your limits",
    resultsBody: "Type your own limits. The check updates as you type.",
    test: "Test",
    result: "This lot",
    limit: "Your maximum",
    check: "Check",
    ok: "Inside",
    bad: "Outside",
    waiting: "Waiting",
    noLimit: "No limit",
    reset: "Use the sample limits",
    journey: "Where it is now",
    steps: ["Loaded", "Lab test", "Sealed", "Sent", "At your gate"],
    done: "done",
    now: "now",
    stopped: "stopped here",
    next: "not yet",
    records: "Tanker records",
    net: "Net weight at the plant",
    seals: "Seal numbers",
    noSeals: "Fitted only after the lab test passes",
    previous: "Last three loads, newest first",
    wash: "Wash record",
    washValue: "Attached (sample)",
    gate: "Check it at your gate",
    gateBody: "Your team matches the seals and weighs the tanker, then accepts it or raises a query.",
    sealTick: (s: string) => `Seal ${s} is unbroken and matches`,
    weight: "Net weight on your weighbridge, in kg",
    gap: (kg: number) => (kg === 0 ? "Same as the plant's weight." : `${Math.abs(kg).toLocaleString("en-IN")} kg ${kg < 0 ? "less" : "more"} than the plant's weight.`),
    gapLimit: `Sample limit: a gap of up to ${WEIGHT_GAP_KG} kg.`,
    accept: "Accept the tanker",
    query: "Raise a query",
    left: "Before you can accept:",
    needResults: "a result is outside your limit",
    needLimits: "a limit is missing",
    needSeals: "every seal must match",
    needWeight: "enter the weight",
    needGap: `the weight gap is over ${WEIGHT_GAP_KG} kg`,
    accepted: "Tanker accepted",
    queried: "Query raised",
    demo: "Demo only: nothing was sent. On the live site both teams would keep this record:",
    allFine: "Results and seals matched, and the weight is inside the limit.",
    general: "No mismatch found. The buyer asked for a call.",
    again: "Start the gate check again",
  },
  hi: {
    pass: "सभी नतीजे आपकी सीमा के अंदर हैं।",
    ready: "जाँचा गया, सील किया गया और आपके पास आ रहा है।",
    fail: (n: number) => (n === 1 ? "1 नतीजा आपकी सीमा से बाहर है।" : `${n} नतीजे आपकी सीमा से बाहर हैं।`),
    failReady: "खाली करने से पहले सवाल दर्ज करें।",
    held: "टैंकर प्लांट पर ही रहेगा। इसे न सील किया गया है, न भेजा गया है।",
    released: "अब प्लांट इसे सील करके भेज सकता है।",
    lab: "लैब के नतीजे अभी नहीं आए हैं।",
    labBody: "नतीजे आने तक टैंकर न सील होगा, न भेजा जाएगा।",
    unset: "हर टेस्ट की सीमा लिखें।",
    unsetBody: "हर नतीजा आपकी लिखी सीमा से मिलाया जाता है।",
    results: "लैब के नतीजे और आपकी सीमा",
    resultsBody: "अपनी सीमा लिखें। लिखते ही जाँच बदल जाती है।",
    test: "टेस्ट",
    result: "यह लॉट",
    limit: "आपकी अधिकतम सीमा",
    check: "जाँच",
    ok: "अंदर",
    bad: "बाहर",
    waiting: "इंतज़ार",
    noLimit: "सीमा नहीं",
    reset: "नमूना सीमाएँ लगाएँ",
    journey: "टैंकर अभी कहाँ है",
    steps: ["भरा गया", "लैब टेस्ट", "सील हुआ", "भेजा गया", "आपके गेट पर"],
    done: "पूरा",
    now: "अभी",
    stopped: "यहीं रुका है",
    next: "बाकी",
    records: "टैंकर के रिकॉर्ड",
    net: "प्लांट पर शुद्ध वज़न",
    seals: "सील नंबर",
    noSeals: "लैब टेस्ट पास होने के बाद ही लगती हैं",
    previous: "पिछले तीन लोड, सबसे नया पहले",
    wash: "धुलाई का रिकॉर्ड",
    washValue: "साथ में है (नमूना)",
    gate: "अपने गेट पर जाँचें",
    gateBody: "आपकी टीम सील मिलाती है, टैंकर तौलती है, फिर उसे स्वीकार करती है या सवाल दर्ज करती है।",
    sealTick: (s: string) => `सील ${s} सही-सलामत है और नंबर मिलता है`,
    weight: "आपके धर्मकाँटे पर शुद्ध वज़न, किलो में",
    gap: (kg: number) => (kg === 0 ? "प्लांट के वज़न के बराबर।" : `प्लांट के वज़न से ${Math.abs(kg).toLocaleString("en-IN")} किलो ${kg < 0 ? "कम" : "ज़्यादा"}।`),
    gapLimit: `नमूना सीमा: ${WEIGHT_GAP_KG} किलो तक का अंतर।`,
    accept: "टैंकर स्वीकार करें",
    query: "सवाल दर्ज करें",
    left: "स्वीकार करने से पहले:",
    needResults: "एक नतीजा आपकी सीमा से बाहर है",
    needLimits: "एक सीमा लिखना बाकी है",
    needSeals: "हर सील मिलनी चाहिए",
    needWeight: "वज़न लिखें",
    needGap: `वज़न का अंतर ${WEIGHT_GAP_KG} किलो से ज़्यादा है`,
    accepted: "टैंकर स्वीकार हुआ",
    queried: "सवाल दर्ज हुआ",
    demo: "सिर्फ़ डेमो: कुछ भेजा नहीं गया। असली साइट पर यह रिकॉर्ड दोनों टीमों के पास रहेगा:",
    allFine: "नतीजे और सील मिल गए, और वज़न सीमा के अंदर है।",
    general: "कोई अंतर नहीं मिला। खरीदार ने फ़ोन करने को कहा है।",
    again: "गेट की जाँच फिर से करें",
  },
};

const sampleLimits = (t: Tanker) => Object.fromEntries(t.results.map((r) => [r.test, String(tests[r.test].sampleMax)])) as Partial<Record<TestKey, string>>;
/** An empty or invalid box is "no limit yet", never zero. */
const num = (s: string | undefined) => (s === undefined || s.trim() === "" || !Number.isFinite(Number(s)) || Number(s) < 0 ? null : Number(s));

/** One tanker's passport. Everything is worked out in the browser from sample data; nothing is sent. */
export function Passport({ tanker, lang }: { tanker: Tanker; lang: Locale }) {
  const t = copy[lang];
  const [limits, setLimits] = useState(() => sampleLimits(tanker));
  const [ticked, setTicked] = useState<string[]>([]);
  const [weight, setWeight] = useState("");
  const [outcome, setOutcome] = useState<{ kind: "accepted" | "queried"; lines: string[] } | null>(null);

  const rows = tanker.results.map((r) => {
    const max = num(limits[r.test]);
    const state = r.value === null ? "waiting" : max === null ? "noLimit" : r.value <= max ? "ok" : "bad";
    return { ...r, ...tests[r.test], state } as const;
  });
  const bad = rows.filter((r) => r.state === "bad");
  const missing = rows.some((r) => r.state === "noLimit");
  const waiting = tanker.status === "lab";

  const tone = waiting || (missing && !bad.length) ? "wait" : bad.length ? "bad" : "ok";
  const [head, body] = waiting
    ? [t.lab, t.labBody]
    : bad.length
      ? [t.fail(bad.length), tanker.status === "held" ? t.held : t.failReady]
      : missing
        ? [t.unset, t.unsetBody]
        : [t.pass, tanker.status === "held" ? t.released : t.ready];

  // Steps finished, and the one it is at. "held" stops at the lab test.
  const at = tanker.status === "ready" ? 4 : 1;

  const kg = num(weight);
  const gap = kg === null ? null : kg - tanker.netKg;
  const todo = [
    bad.length ? t.needResults : "",
    missing ? t.needLimits : "",
    ticked.length < tanker.seals.length ? t.needSeals : "",
    gap === null ? t.needWeight : Math.abs(gap) > WEIGHT_GAP_KG ? t.needGap : "",
  ].filter(Boolean);

  const raise = () => {
    const lines = [
      ...bad.map((r) => `${r.label[lang]}: ${r.value} ${r.unit} (${t.limit}: ${limits[r.test]} ${r.unit})`),
      ...tanker.seals.filter((s) => !ticked.includes(s)).map((s) => (lang === "hi" ? `सील ${s} की पुष्टि नहीं हुई` : `Seal ${s} not confirmed`)),
      ...(gap !== null && Math.abs(gap) > WEIGHT_GAP_KG ? [t.gap(gap)] : []),
    ];
    setOutcome({ kind: "queried", lines: lines.length ? lines : [t.general] });
  };

  return (
    <div className="passport">
      <div className="pp-verdict" data-tone={tone} role="status">
        <span className="pp-mark" aria-hidden="true">
          {tone === "ok" ? "✓" : tone === "bad" ? "!" : "…"}
        </span>
        <div>
          <strong>{head}</strong>
          <p>{body}</p>
        </div>
      </div>

      <section className="pp-card" aria-labelledby="pp-results">
        <h2 id="pp-results">{t.results}</h2>
        <p className="note">{t.resultsBody}</p>
        <table className="pp-table">
          <thead>
            <tr>
              <th scope="col">{t.test}</th>
              <th scope="col">{t.result}</th>
              <th scope="col">{t.limit}</th>
              <th scope="col">{t.check}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.test}>
                <th scope="row">
                  {r.label[lang]} <span className="note">{r.unit}</span>
                </th>
                <td className="num">{r.value ?? "–"}</td>
                <td>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={r.step}
                    value={limits[r.test] ?? ""}
                    disabled={outcome !== null}
                    aria-label={`${t.limit}: ${r.label[lang]}, ${r.unit}`}
                    onChange={(e) => setLimits({ ...limits, [r.test]: e.target.value })}
                  />
                </td>
                <td>
                  <span className="pp-chip" data-tone={r.state === "ok" ? "ok" : r.state === "bad" ? "bad" : "wait"}>
                    {t[r.state]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="pp-reset" disabled={outcome !== null} onClick={() => setLimits(sampleLimits(tanker))}>
          {t.reset}
        </button>
      </section>

      <section className="pp-card" aria-labelledby="pp-journey">
        <h2 id="pp-journey">{t.journey}</h2>
        <ol className="pp-steps">
          {t.steps.map((s, i) => {
            const state = i < at ? "done" : i === at ? (tanker.status === "held" ? "stopped" : tanker.status === "lab" ? "now" : "next") : "next";
            return (
              <li key={s} data-state={state}>
                <b>{s}</b>
                <span className="note">{t[state]}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="pp-card" aria-labelledby="pp-records">
        <h2 id="pp-records">{t.records}</h2>
        <dl className="pp-records">
          <dt>{t.net}</dt>
          <dd>
            {tanker.netKg.toLocaleString("en-IN")} {lang === "hi" ? "किलो" : "kg"}
          </dd>
          <dt>{t.seals}</dt>
          <dd>{tanker.seals.length ? tanker.seals.join(", ") : t.noSeals}</dd>
          <dt>{t.previous}</dt>
          <dd>{tanker.previous.map((p) => p[lang]).join(", ")}</dd>
          <dt>{t.wash}</dt>
          <dd>{t.washValue}</dd>
        </dl>
      </section>

      {tanker.status === "ready" && (
        <section className="pp-card pp-gate" aria-labelledby="pp-gate">
          <h2 id="pp-gate">{t.gate}</h2>
          {outcome ? (
            <div className="demo-result" role="status" tabIndex={-1} ref={(el) => el?.focus()} style={{ marginTop: "1rem" }}>
              <h3>{t[outcome.kind]}</h3>
              <p>{t.demo}</p>
              <ul>
                {outcome.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-line"
                style={{ marginTop: "1rem" }}
                onClick={() => {
                  setOutcome(null);
                  setTicked([]);
                  setWeight("");
                }}
              >
                {t.again}
              </button>
            </div>
          ) : (
            <>
              <p className="note">{t.gateBody}</p>
              <div className="field checks">
                {tanker.seals.map((s) => (
                  <label key={s}>
                    <input
                      type="checkbox"
                      checked={ticked.includes(s)}
                      onChange={(e) => setTicked(e.target.checked ? [...ticked, s] : ticked.filter((x) => x !== s))}
                    />
                    {t.sealTick(s)}
                  </label>
                ))}
              </div>
              <div className="field">
                <label htmlFor="pp-weight">{t.weight}</label>
                <input id="pp-weight" type="number" inputMode="numeric" min={0} value={weight} aria-describedby="pp-gap" onChange={(e) => setWeight(e.target.value)} />
                <span className="hint" id="pp-gap">
                  {gap !== null && <b>{t.gap(gap)} </b>}
                  {t.gapLimit}
                </span>
              </div>
              {todo.length > 0 && (
                <p className="note" id="pp-todo">
                  {t.left} {todo.join("; ")}
                  {lang === "hi" ? "।" : "."}
                </p>
              )}
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-solid"
                  disabled={todo.length > 0}
                  aria-describedby={todo.length ? "pp-todo" : undefined}
                  onClick={() => setOutcome({ kind: "accepted", lines: [t.allFine, ...(gap === null ? [] : [t.gap(gap)])] })}
                >
                  {t.accept}
                </button>
                <button type="button" className="btn btn-line" onClick={raise}>
                  {t.query}
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
