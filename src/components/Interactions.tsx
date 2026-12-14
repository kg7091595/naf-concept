"use client";

import { useEffect } from "react";

/**
 * Pointer polish for the whole site, with one listener instead of one per element:
 * - buttons lean toward the cursor (magnetic), then spring back when it leaves;
 * - `.spot` cards keep a soft light under the cursor.
 * Mouse and trackpad only, and nothing at all when the user prefers reduced motion.
 * The visual work is all CSS: this only writes four custom properties.
 */
const MAGNETIC = ".btn, .rates-pill";
const STRENGTH = 0.28;
const MAX = 10; // px

export function Interactions() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || calm.matches) return;

    let magnet: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const release = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };

    const paint = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const target = e.target instanceof Element ? e.target : null;

      const m = target?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (m !== magnet) {
        release(magnet);
        magnet = m;
      }
      if (m && !(m as HTMLButtonElement).disabled) {
        const r = m.getBoundingClientRect();
        const dx = Math.max(-MAX, Math.min(MAX, (e.clientX - (r.left + r.width / 2)) * STRENGTH));
        const dy = Math.max(-MAX, Math.min(MAX, (e.clientY - (r.top + r.height / 2)) * STRENGTH));
        m.style.setProperty("--mx", `${dx.toFixed(1)}px`);
        m.style.setProperty("--my", `${dy.toFixed(1)}px`);
      }

      const s = target?.closest<HTMLElement>(".spot");
      if (s) {
        const r = s.getBoundingClientRect();
        s.style.setProperty("--x", `${Math.round(e.clientX - r.left)}px`);
        s.style.setProperty("--y", `${Math.round(e.clientY - r.top)}px`);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      release(magnet);
      magnet = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      release(magnet);
    };
  }, []);

  return null;
}
