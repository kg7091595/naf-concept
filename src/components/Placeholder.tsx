import { needed, type NeededKey } from "@/content/company";
import { ui } from "@/content/dict";
import type { Locale } from "@/content/i18n";

/** A clearly marked gap: the fact is missing and listed in CONTENT-NEEDED.md. */
export function Placeholder({ k, lang }: { k: NeededKey; lang: Locale }) {
  const item = needed[k];
  return (
    <span className="ph">
      <b>{ui.toBeSupplied[lang]}:</b> {item.label[lang]} ({item.id})
    </span>
  );
}
