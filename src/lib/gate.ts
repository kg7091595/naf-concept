/**
 * Concept access gate. The whole site sits behind a passcode set in CONCEPT_PASSCODE,
 * so it stays private however it is deployed (Vercel Hobby has no password protection).
 * The cookie holds a hash of the passcode, never the passcode itself.
 */
export const GATE_COOKIE = "naf_concept_access";
export const GATE_MAX_AGE = 60 * 60 * 24 * 14; // two weeks

export async function gateToken(passcode: string) {
  const data = new TextEncoder().encode(`naf-concept-v1|${passcode}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string compare. */
export function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Only allow redirects back into this site. */
export function safeNext(next: string | null | undefined, fallback: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
