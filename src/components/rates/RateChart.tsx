"use client";

import { useId, useMemo, useRef, useState } from "react";
import { formatINR } from "@/content/rates";
import type { Locale } from "@/content/i18n";

const W = 320;
const H = 140;
const PAD = { l: 46, r: 14, t: 14, b: 24 };

const t = {
  en: { table: "See as a table", date: "Date", rate: "Rate", today: "Today", label: "30-day rate chart" },
  hi: { table: "तालिका के रूप में देखें", date: "तारीख़", rate: "भाव", today: "आज", label: "30 दिन का भाव चार्ट" },
};

/**
 * One pack's sample rate over 30 days: a 2px line, recessive grid, the latest value labelled,
 * a crosshair and tooltip on hover or arrow keys, and a table view.
 */
export function RateChart({ title, values, lang }: { title: string; values: number[]; lang: Locale }) {
  const tx = t[lang];
  const id = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const days = useMemo(() => {
    const today = new Date();
    return values.map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (values.length - 1 - i));
      return d;
    });
  }, [values]);
  const fmtDate = (d: Date, i: number) =>
    i === values.length - 1 ? tx.today : d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" });

  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const step = niceStep((hi - lo) / 2 || 10);
  const yMin = Math.floor(lo / step) * step;
  const yMax = Math.max(yMin + step * 2, Math.ceil(hi / step) * step);
  const ticks = [];
  for (let v = yMin; v <= yMax + 0.1; v += step) ticks.push(v);
  const pw = W - PAD.l - PAD.r;
  const ph = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (i / (values.length - 1)) * pw;
  const y = (v: number) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * ph;
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = values.length - 1;

  const pick = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return;
    const vx = ((clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(last, Math.round(((vx - PAD.l) / pw) * last))));
  };

  const h = hover;
  return (
    <figure className="rate-chart spot">
      <figcaption id={`${id}-t`}>{title}</figcaption>
      <div className="rate-chart-plot">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby={`${id}-t`}
          aria-describedby={`${id}-d`}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerDown={(e) => pick(e.clientX)}
          onPointerLeave={() => setHover(null)}
          onFocus={() => setHover(last)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? last) - 1));
            else if (e.key === "ArrowRight") setHover((v) => Math.min(last, (v ?? last) + 1));
            else return;
            e.preventDefault();
          }}
        >
          <desc id={`${id}-d`}>
            {tx.label}: {formatINR(values[0])} → {formatINR(values[last])}
          </desc>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
              <text x={PAD.l - 6} y={y(v) + 3.5} textAnchor="end" className="tick">
                {formatINR(v)}
              </text>
            </g>
          ))}
          <text x={PAD.l} y={H - 6} className="tick">
            {fmtDate(days[0], 0)}
          </text>
          <text x={W - PAD.r} y={H - 6} textAnchor="end" className="tick">
            {tx.today}
          </text>
          <path d={d} className="line" />
          <circle cx={x(last)} cy={y(values[last])} r={4} className="dot" />
          {h !== null && (
            <g>
              <line x1={x(h)} x2={x(h)} y1={PAD.t} y2={PAD.t + ph} className="cross" />
              <circle cx={x(h)} cy={y(values[h])} r={4.5} className="dot" />
            </g>
          )}
        </svg>
        {h !== null && (
          <div className="rate-tip" style={{ left: `${(x(h) / W) * 100}%` }} data-edge={h > last * 0.7 ? "r" : h < last * 0.3 ? "l" : "c"}>
            <strong>{formatINR(values[h])}</strong>
            <span>{fmtDate(days[h], h)}</span>
          </div>
        )}
      </div>
      <details>
        <summary>{tx.table}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{tx.date}</th>
              <th scope="col">{tx.rate}</th>
            </tr>
          </thead>
          <tbody>
            {values.map((v, i) => (
              <tr key={i}>
                <th scope="row">{fmtDate(days[i], i)}</th>
                <td>{formatINR(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
