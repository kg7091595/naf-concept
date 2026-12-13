"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { DEMO_DEALER, SAMPLE_NOTE, SKUS, formatINR, history, type Sku } from "@/content/rates";
import type { Locale } from "@/content/i18n";
import { STALE_MS, publishedDate, stampText, useRates, type RateState } from "@/lib/rateStore";
import { PhoneMock } from "./PhoneMock";
import { RateChart } from "./RateChart";

/* ---------- demo dealer login (this browser tab only) ---------- */
const LOGIN_KEY = "naf-demo-dealer";
const LOGIN_EVENT = "naf-dealer";
const loginSub = (cb: () => void) => {
  window.addEventListener(LOGIN_EVENT, cb);
  return () => window.removeEventListener(LOGIN_EVENT, cb);
};
const loginGet = () => {
  try {
    return window.sessionStorage.getItem(LOGIN_KEY) === "1";
  } catch {
    return false;
  }
};
const setLogin = (on: boolean) => {
  if (on) window.sessionStorage.setItem(LOGIN_KEY, "1");
  else window.sessionStorage.removeItem(LOGIN_KEY);
  window.dispatchEvent(new Event(LOGIN_EVENT));
};

const T = {
  en: {
    loginTitle: "Dealer login",
    loginBody: "Dealers see today's rate for every pack and can order at that rate.",
    code: "Dealer code",
    demoCode: `Demo code: ${DEMO_DEALER.code}`,
    open: "See today's rates",
    wrong: "That code is not right. For the demo, use 4821.",
    hello: "Today's rates",
    published: (t: string, day: string) => `Rates published ${day} at ${t}`,
    today: "today",
    stale: "These rates are more than a day old. They may have changed. Check with the sales team before you order.",
    staleOk: "I understand. Let me order at these rates.",
    nudgeTitle: "A rate has changed",
    nudgeBody: "Every dealer would get this message:",
    gotIt: "Got it",
    pack: "Pack",
    rate: "Rate per pack",
    qty: "Quantity",
    less: "One less",
    more: "One more",
    ten: "+10",
    stock: { in: "In stock", limited: "Limited", out: "Out of stock" },
    chg: (d: number) => (d > 0 ? `▲ up ₹${d}` : d < 0 ? `▼ down ₹${-d}` : "no change"),
    totals: "Your order",
    packs: "Packs",
    kg: "Weight",
    litres: "Volume",
    value: "Value at today's rates",
    toConfirm: "to confirm",
    gst: "Whether rates include GST and freight: to be supplied (CN-32)",
    order: "Order at today's rate",
    pickSome: "Add a quantity to any pack to start an order.",
    sentTitle: "Your order request",
    sentBody: "In the live site this opens WhatsApp on your phone with the message ready. Here it is only shown.",
    edit: "Change the order",
    fresh: "Start a new order",
    moves: "30-day movement",
    movesBody: "Sample rate for each 15 kg tin over the last 30 days.",
    logout: "Log out",
    staff: "Office screen: update rates",
    who: "Logged in as",
    msg: {
      head: (ref: string) => `Order request ${ref}`,
      dealer: (n: string) => `Dealer: ${n} (code ${DEMO_DEALER.code})`,
      at: (s: string) => `At rates published ${s}`,
      packs: (n: number) => `Packs: ${n}`,
      weight: "Weight",
      volume: "Volume",
      value: (v: string) => `Value at these rates: ${v}`,
      gst: "GST and freight: to confirm",
      sample: "Sample rates. Demo only.",
      plus: (n: number, u: "kg" | "L") => `, plus ${n} ${n === 1 ? "pack" : "packs"} whose ${u === "kg" ? "weight" : "volume"} is to confirm`,
    },
    nudge: (lines: string[], t: string) => `National Agro Foods rate update, ${t}\n\n${lines.join("\n")}\n\nSee today's rates and order: [dealer link]`,
  },
  hi: {
    loginTitle: "डीलर लॉगिन",
    loginBody: "डीलर हर पैक का आज का भाव देखते हैं और उसी भाव पर ऑर्डर कर सकते हैं।",
    code: "डीलर कोड",
    demoCode: `डेमो कोड: ${DEMO_DEALER.code}`,
    open: "आज के भाव देखें",
    wrong: "यह कोड सही नहीं है। डेमो के लिए 4821 लिखें।",
    hello: "आज के भाव",
    published: (t: string, day: string) => `भाव ${day} ${t} पर जारी`,
    today: "आज",
    stale: "ये भाव एक दिन से पुराने हैं। ये बदल चुके हो सकते हैं। ऑर्डर से पहले सेल्स टीम से पूछ लें।",
    staleOk: "ठीक है, इन्हीं भावों पर ऑर्डर करना है।",
    nudgeTitle: "एक भाव बदला है",
    nudgeBody: "हर डीलर को यह संदेश मिलेगा:",
    gotIt: "ठीक है",
    pack: "पैक",
    rate: "प्रति पैक भाव",
    qty: "मात्रा",
    less: "एक कम",
    more: "एक ज़्यादा",
    ten: "+10",
    stock: { in: "स्टॉक में", limited: "सीमित", out: "स्टॉक ख़त्म" },
    chg: (d: number) => (d > 0 ? `▲ ₹${d} बढ़ा` : d < 0 ? `▼ ₹${-d} घटा` : "कोई बदलाव नहीं"),
    totals: "आपका ऑर्डर",
    packs: "पैक",
    kg: "वज़न",
    litres: "मात्रा (लीटर)",
    value: "आज के भाव पर कीमत",
    toConfirm: "पुष्टि बाकी",
    gst: "भाव में GST और भाड़ा शामिल है या नहीं: जानकारी बाकी (CN-32)",
    order: "आज के भाव पर ऑर्डर करें",
    pickSome: "ऑर्डर शुरू करने के लिए किसी पैक की मात्रा जोड़ें।",
    sentTitle: "आपका ऑर्डर अनुरोध",
    sentBody: "असली साइट पर यह आपके फ़ोन पर WhatsApp में तैयार संदेश के साथ खुलेगा। यहाँ सिर्फ़ दिखाया गया है।",
    edit: "ऑर्डर बदलें",
    fresh: "नया ऑर्डर",
    moves: "30 दिन का उतार-चढ़ाव",
    movesBody: "हर 15 किलो टिन का पिछले 30 दिनों का नमूना भाव।",
    logout: "लॉग आउट",
    staff: "ऑफ़िस स्क्रीन: भाव बदलें",
    who: "लॉगिन:",
    msg: {
      head: (ref: string) => `ऑर्डर अनुरोध ${ref}`,
      dealer: (n: string) => `डीलर: ${n} (कोड ${DEMO_DEALER.code})`,
      at: (s: string) => `${s} पर जारी भाव पर`,
      packs: (n: number) => `पैक: ${n}`,
      weight: "वज़न",
      volume: "लीटर",
      value: (v: string) => `इन भावों पर कीमत: ${v}`,
      gst: "GST और भाड़ा: पुष्टि बाकी",
      sample: "नमूना भाव। सिर्फ़ डेमो।",
      plus: (n: number, u: "kg" | "L") => `, और ${n} पैक जिनका ${u === "kg" ? "वज़न" : "लीटर"} पुष्टि बाकी`,
    },
    nudge: (lines: string[], t: string) => `नेशनल एग्रो फ़ूड्स भाव अपडेट, ${t}\n\n${lines.join("\n")}\n\nआज के भाव देखें और ऑर्डर करें: [डीलर लिंक]`,
  },
};

const num = (n: number, lang: Locale) => n.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { maximumFractionDigits: 1 });
const skuName = (s: Sku, lang: Locale) => `${s.brand} ${s.product[lang]}`;

export function RateBoard({ lang }: { lang: Locale }) {
  const loggedIn = useSyncExternalStore(loginSub, loginGet, () => false);
  return loggedIn ? <Board lang={lang} /> : <Login lang={lang} />;
}

function Login({ lang }: { lang: Locale }) {
  const tx = T[lang];
  const [error, setError] = useState(false);
  return (
    <section className="section">
      <div className="gate-card" style={{ boxShadow: "none", border: "2px solid var(--stalk)" }}>
        <h2>{tx.loginTitle}</h2>
        <p>{tx.loginBody}</p>
        <form
          className="form"
          style={{ marginTop: "1rem" }}
          onSubmit={(e) => {
            e.preventDefault();
            const code = String(new FormData(e.currentTarget).get("code") ?? "").trim();
            if (code === DEMO_DEALER.code) setLogin(true);
            else setError(true);
          }}
        >
          <p className="demo-banner">{tx.demoCode}</p>
          <div className="field">
            <label htmlFor="dealer-code">{tx.code}</label>
            <input id="dealer-code" name="code" inputMode="numeric" autoComplete="off" required aria-describedby={error ? "dealer-err" : undefined} />
          </div>
          {error && (
            <p id="dealer-err" className="error" role="alert">
              {tx.wrong}
            </p>
          )}
          <button className="btn btn-solid" type="submit">
            {tx.open}
          </button>
        </form>
      </div>
    </section>
  );
}

function Board({ lang }: { lang: Locale }) {
  const tx = T[lang];
  const state = useRates();
  const [now] = useState(() => Date.now());
  const [qty, setQty] = useState<Record<string, number>>({});
  const [staleOk, setStaleOk] = useState(false);
  const [seenNudge, setSeenNudge] = useState<string | null>(null);
  const [order, setOrder] = useState<{ ref: string; text: string } | null>(null);

  const published = publishedDate(state, new Date(now));
  const stale = now - published.getTime() > STALE_MS;
  const isToday = new Date(now).toDateString() === published.toDateString();
  const day = isToday ? tx.today : published.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });
  const stamp = tx.published(stampText(state, lang), day);

  const picked = SKUS.filter((s) => (qty[s.id] ?? 0) > 0);
  const totals = useMemo(() => totalsFor(picked, qty, state), [picked, qty, state]);
  const canOrder = picked.length > 0 && (!stale || staleOk);

  const nudge =
    state.publishedAt && state.lastChange?.length && seenNudge !== state.publishedAt
      ? tx.nudge(
          state.lastChange.map((c) => {
            const s = SKUS.find((k) => k.id === c.id)!;
            return `${skuName(s, lang)}, ${s.pack[lang]}: ${formatINR(c.from)} → ${formatINR(c.to)} (${tx.chg(c.to - c.from)})`;
          }),
          stampText(state, lang),
        )
      : null;

  const clamp = (n: number) => Math.max(0, Math.min(9999, Math.round(n) || 0));
  const set = (id: string, n: number) => {
    setOrder(null);
    setQty((q) => ({ ...q, [id]: clamp(n) }));
  };
  const add = (id: string, d: number) => {
    setOrder(null);
    setQty((q) => ({ ...q, [id]: clamp((q[id] ?? 0) + d) }));
  };

  const placeOrder = () => {
    const ref = nextRef(new Date());
    const m = tx.msg;
    const lines = picked.map((s) => {
      const n = qty[s.id];
      const r = state.rows[s.id].rate;
      return `${n} × ${skuName(s, lang)}, ${s.pack[lang]} @ ${formatINR(r)} = ${formatINR(n * r)}`;
    });
    const text = [
      m.head(ref),
      m.dealer(DEMO_DEALER.name[lang]),
      m.at(`${day}, ${stampText(state, lang)}`),
      "",
      ...lines,
      "",
      m.packs(totals.packs),
      `${m.weight}: ${num(totals.kg, lang)} kg${totals.kgUnknown ? m.plus(totals.kgUnknown, "kg") : ""}`,
      `${m.volume}: ${num(totals.litres, lang)} L${totals.lUnknown ? m.plus(totals.lUnknown, "L") : ""}`,
      m.value(formatINR(totals.value)),
      m.gst,
      "",
      m.sample,
    ].join("\n");
    setOrder({ ref, text });
    requestAnimationFrame(() => document.getElementById("order-preview")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      <section className="board-head">
        <div>
          <p className="board-who">
            {tx.who} {DEMO_DEALER.name[lang]}{" "}
            <button type="button" className="linkish" onClick={() => setLogin(false)}>
              {tx.logout}
            </button>
          </p>
          <h1>{tx.hello}</h1>
          <p className="board-stamp" data-stale={stale ? "1" : "0"}>
            {stamp}
          </p>
        </div>
        <p className="note">{SAMPLE_NOTE[lang]}</p>
      </section>

      {nudge && (
        <section className="nudge" aria-live="polite">
          <div>
            <h2>{tx.nudgeTitle}</h2>
            <p>{tx.nudgeBody}</p>
            <button type="button" className="btn btn-line" onClick={() => setSeenNudge(state.publishedAt)}>
              {tx.gotIt}
            </button>
          </div>
          <PhoneMock lang={lang} text={nudge} from="National Agro Foods" />
        </section>
      )}

      {stale && (
        <div className="stale" role="alert">
          <p>{tx.stale}</p>
          <label>
            <input type="checkbox" checked={staleOk} onChange={(e) => setStaleOk(e.target.checked)} /> {tx.staleOk}
          </label>
        </div>
      )}

      <section className="board" aria-label={tx.hello}>
        <ul className="rate-rows">
          {SKUS.map((s) => {
            const r = state.rows[s.id];
            const d = r.rate - r.prev;
            const n = qty[s.id] ?? 0;
            const out = r.stock === "out";
            return (
              <li key={s.id} className="rate-row" data-picked={n > 0 ? "1" : "0"}>
                <div className="rr-what">
                  <span className="rr-name">{skuName(s, lang)}</span>
                  <span className="rr-pack">{s.pack[lang]}</span>
                  <span className={`stock stock-${r.stock}`}>{tx.stock[r.stock]}</span>
                </div>
                <div className="rr-rate">
                  <span className="rr-num">{formatINR(r.rate)}</span>
                  <span className={d > 0 ? "chg chg-up" : d < 0 ? "chg chg-down" : "chg chg-same"}>{tx.chg(d)}</span>
                </div>
                <div className="stepper" role="group" aria-label={`${tx.qty}: ${skuName(s, lang)}, ${s.pack[lang]}`}>
                  <button type="button" onClick={() => add(s.id, -1)} disabled={out || n === 0} aria-label={tx.less}>
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={9999}
                    value={n || ""}
                    placeholder="0"
                    disabled={out}
                    onChange={(e) => set(s.id, Number(e.target.value))}
                    aria-label={tx.qty}
                  />
                  <button type="button" onClick={() => add(s.id, 1)} disabled={out} aria-label={tx.more}>
                    +
                  </button>
                  <button type="button" className="ten" onClick={() => add(s.id, 10)} disabled={out}>
                    {tx.ten}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {picked.length > 0 && (
          <div className="order-bar">
            <span>
              <strong>{formatINR(totals.value)}</strong>
              <small>
                {num(totals.packs, lang)} {tx.packs.toLowerCase()}
              </small>
            </span>
            <button type="button" className="btn btn-solid" disabled={!canOrder} onClick={placeOrder}>
              {tx.order}
            </button>
          </div>
        )}

        <aside className="totals" aria-live="polite">
          <h2>{tx.totals}</h2>
          {picked.length ? (
            <dl>
              <dt>{tx.packs}</dt>
              <dd>{num(totals.packs, lang)}</dd>
              <dt>{tx.kg}</dt>
              <dd>
                {num(totals.kg, lang)} kg
                {totals.kgUnknown ? <small>{tx.msg.plus(totals.kgUnknown, "kg").replace(/^, /, "")}</small> : null}
              </dd>
              <dt>{tx.litres}</dt>
              <dd>
                {num(totals.litres, lang)} L{totals.lUnknown ? <small>{tx.msg.plus(totals.lUnknown, "L").replace(/^, /, "")}</small> : null}
              </dd>
              <dt>{tx.value}</dt>
              <dd className="total-value">{formatINR(totals.value)}</dd>
            </dl>
          ) : (
            <p>{tx.pickSome}</p>
          )}
          <p className="note">{tx.gst}</p>
          <button type="button" className="btn btn-solid" disabled={!canOrder} onClick={placeOrder}>
            {tx.order}
          </button>
        </aside>
      </section>

      {order && (
        <section className="section order-preview" id="order-preview">
          <div>
            <h2>{tx.sentTitle}</h2>
            <p>{tx.sentBody}</p>
            <div className="actions" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-line" onClick={() => setOrder(null)}>
                {tx.edit}
              </button>
              <button
                type="button"
                className="btn btn-line"
                onClick={() => {
                  setOrder(null);
                  setQty({});
                }}
              >
                {tx.fresh}
              </button>
            </div>
          </div>
          <PhoneMock lang={lang} text={order.text} />
        </section>
      )}

      <section className="section" aria-labelledby="moves-title">
        <div className="section-head">
          <h2 id="moves-title">{tx.moves}</h2>
          <p>{tx.movesBody}</p>
        </div>
        <div className="charts">
          {SKUS.filter((s) => s.id.endsWith("15kg") && !s.id.startsWith("we")).map((s) => {
            const vals = history(s);
            vals[vals.length - 1] = state.rows[s.id].rate;
            return <RateChart key={s.id} title={`${skuName(s, lang)}, ${s.pack[lang]}`} values={vals} lang={lang} />;
          })}
        </div>
        <p className="note" style={{ marginTop: "1rem" }}>
          {SAMPLE_NOTE[lang]}
        </p>
        <p style={{ marginTop: "1.5rem" }}>
          <Link href={`/${lang}/dealers/update`}>{tx.staff}</Link>
        </p>
      </section>
    </>
  );
}

function totalsFor(picked: Sku[], qty: Record<string, number>, state: RateState) {
  let packs = 0,
    kg = 0,
    litres = 0,
    value = 0,
    kgUnknown = 0,
    lUnknown = 0;
  for (const s of picked) {
    const n = qty[s.id] ?? 0;
    packs += n;
    value += n * state.rows[s.id].rate;
    if (s.kg == null) kgUnknown += n;
    else kg += n * s.kg;
    if (s.litres == null) lUnknown += n;
    else litres += n * s.litres;
  }
  return { packs, kg, litres, value, kgUnknown, lUnknown };
}

/** A readable demo reference: NAF-MMDD-0042, counting up in this browser. */
function nextRef(d: Date) {
  const key = "naf-demo-order-seq";
  let n = 41;
  try {
    n = Number(window.localStorage.getItem(key) ?? "41") + 1;
    window.localStorage.setItem(key, String(n));
  } catch {
    n += 1;
  }
  const mmdd = `${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `NAF-${mmdd}-${String(n).padStart(4, "0")}`;
}
