/** Small colour helpers (WCAG 2 relative luminance and contrast), shared by server components. */
export type Rgb = [number, number, number];

export const toRgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
export const toHex = (c: Rgb) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => Math.round(v * t + b[i] * (1 - t))) as Rgb;

const channel = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (c: Rgb) => 0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);

export function contrast(a: string | Rgb, b: string | Rgb) {
  const [x, y] = [luminance(typeof a === "string" ? toRgb(a) : a), luminance(typeof b === "string" ? toRgb(b) : b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The accent if it reads as large text on the background (3:1), otherwise the fallback ink. */
export const readableAccent = (accent: string, background: string, fallback: string) =>
  contrast(accent, background) >= 3 ? accent : fallback;
