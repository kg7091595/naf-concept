"use client";

import { SKUS, formatINR } from "@/content/rates";
import type { Locale } from "@/content/i18n";
import { useRates } from "@/lib/rateStore";

/** Three rows of today's sample rates for the home page band. Reads the shared demo store. */
export function RateTicker({ lang, ids }: { lang: Locale; ids: string[] }) {
  const state = useRates();
  const rows = SKUS.filter((s) => ids.includes(s.id));
  return (
    <ul className="ticker">
      {rows.map((s) => {
        const r = state.rows[s.id];
        const d = r.rate - r.prev;
        const cls = d > 0 ? "chg-up" : d < 0 ? "chg-down" : "chg-same";
        const txt =
          d > 0
            ? lang === "hi" ? `▲ ₹${d} बढ़ा` : `▲ up ₹${d}`
            : d < 0
              ? lang === "hi" ? `▼ ₹${-d} घटा` : `▼ down ₹${-d}`
              : lang === "hi" ? "कोई बदलाव नहीं" : "no change";
        return (
          <li key={s.id}>
            <span className="what">
              {s.brand} {s.product[lang]}
              <small>{s.pack[lang]}</small>
            </span>
            <span className="rate">
              {formatINR(r.rate)}
              <small className={cls}>{txt}</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
