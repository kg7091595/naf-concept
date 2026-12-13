"use client";

/** Decide whether this device should get the live 3D story or the still posters. */
export type Mode = "pending" | "3d" | "stills";
export type Reason = "ok" | "reduced-motion" | "no-webgl" | "low-power" | "save-data" | "user";

let cached: { mode: Mode; reason: Reason } | null = null;
const PENDING = { mode: "pending", reason: "ok" } as const;

/** For useSyncExternalStore: the server and the first client render both say "pending". */
export const capabilityServer = () => PENDING;
export const capabilityClient = () => (cached ??= detect());
export const capabilitySubscribe = () => () => {};

export function detect(): { mode: Mode; reason: Reason } {
  if (typeof window === "undefined") return { mode: "pending", reason: "ok" };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return { mode: "stills", reason: "reduced-motion" };
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return { mode: "stills", reason: "save-data" };
  if ((nav.deviceMemory && nav.deviceMemory < 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency < 4)) {
    return { mode: "stills", reason: "low-power" };
  }
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return { mode: "stills", reason: "no-webgl" };
  } catch {
    return { mode: "stills", reason: "no-webgl" };
  }
  return { mode: "3d", reason: "ok" };
}
