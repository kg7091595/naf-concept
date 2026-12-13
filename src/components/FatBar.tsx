import type { Locale } from "@/content/i18n";

type Part = { key: string; grams: number; label: { en: string; hi: string }; colour: string };

const t = {
  en: { title: "Fat in 100 g, by type", table: "See as a table", type: "Type", grams: "Grams per 100 g", share: "share" },
  hi: { title: "100 ग्राम में वसा, प्रकार के अनुसार", table: "तालिका के रूप में देखें", type: "प्रकार", grams: "ग्राम प्रति 100 ग्राम", share: "हिस्सा" },
};

/** Near-black on the light steps, white on the dark one (contrast checked). */
const inkOn = (hex: string) => (["#7A5634"].includes(hex) ? "#fff" : "#1d140b");

/**
 * One whole split into parts: a tall segmented bar (28px), share printed inside each block,
 * a legend in block order, hover and focus tooltips, and a table view.
 * Colours are one amber hue stepped light to dark, ordered from polyunsaturated to saturated.
 */
export function FatBar({ parts, lang }: { parts: Part[]; lang: Locale }) {
  const total = parts.reduce((s, p) => s + p.grams, 0);
  const tx = t[lang];
  const name = parts.map((p) => `${p.label[lang]} ${p.grams} g`).join(", ");
  return (
    <figure className="fatbar-wrap">
      <figcaption className="fatbar-title">{tx.title}</figcaption>
      <div className="fatbar" role="img" aria-label={`${tx.title}: ${name}`}>
        {parts.map((p) =>
          p.grams > 0 ? (
            <span
              key={p.key}
              className="part"
              tabIndex={0}
              style={{ flex: `${p.grams} 1 0`, background: p.colour, color: inkOn(p.colour) }}
              aria-label={`${p.label[lang]}: ${p.grams} g`}
            >
              {p.grams / total >= 0.12 ? `${p.grams} g` : null}
              <span className="tip" aria-hidden="true">
                {p.label[lang]}: {p.grams} g ({Math.round((p.grams / total) * 100)}% {tx.share})
              </span>
            </span>
          ) : null,
        )}
      </div>
      <ul className="fatbar-legend">
        {parts.map((p) => (
          <li key={p.key}>
            <span className="swatch" style={{ background: p.colour }} aria-hidden="true" />
            {p.label[lang]}
          </li>
        ))}
      </ul>
      <details>
        <summary>{tx.table}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{tx.type}</th>
              <th scope="col">{tx.grams}</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.key}>
                <th scope="row">{p.label[lang]}</th>
                <td>{p.grams}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
