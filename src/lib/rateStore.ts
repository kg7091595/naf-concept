"use client";

import { useSyncExternalStore } from "react";
import { SKUS, type Stock } from "@/content/rates";

/**
 * Demo rate store. Lives only in this browser (localStorage), so the staff
 * "Update rates" screen and the dealer card stay in step, even across tabs.
 * Nothing is sent anywhere. A live version would use a small database (DECISIONS.md).
 */
export type Row = { rate: number; prev: number; stock: Stock };
export type RateState = {
  /** ISO time of the last publish; null means the default sample stamp "today, 9:40 am". */
  publishedAt: string | null;
  rows: Record<string, Row>;
  /** The last change set, for the dealer nudge. */
  lastChange?: { id: string; from: number; to: number }[];
};

const KEY = "naf-demo-rates-v1";
const EVENT = "naf-rates";

export const DEFAULT_STATE: RateState = {
  publishedAt: null,
  rows: Object.fromEntries(SKUS.map((s) => [s.id, { rate: s.rate, prev: s.rate - s.change, stock: s.stock }])),
};

let cacheRaw: string | null = null;
let cacheState: RateState = DEFAULT_STATE;

function read(): RateState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw === cacheRaw) return cacheState;
  cacheRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as RateState) : null;
    cacheState = parsed && parsed.rows ? { ...DEFAULT_STATE, ...parsed, rows: { ...DEFAULT_STATE.rows, ...parsed.rows } } : DEFAULT_STATE;
  } catch {
    cacheState = DEFAULT_STATE;
  }
  return cacheState;
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, cb);
  };
}

export function useRates() {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STATE);
}

export function publishRates(next: Record<string, { rate: number; stock: Stock }>) {
  const cur = read();
  const rows: Record<string, Row> = {};
  const changes: { id: string; from: number; to: number }[] = [];
  for (const s of SKUS) {
    const old = cur.rows[s.id];
    const n = next[s.id] ?? old;
    rows[s.id] = { rate: n.rate, prev: old.rate, stock: n.stock };
    if (n.rate !== old.rate) changes.push({ id: s.id, from: old.rate, to: n.rate });
  }
  const state: RateState = { publishedAt: new Date().toISOString(), rows, lastChange: changes };
  window.localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT));
  return state;
}

/** Demo only: make the current rates look older, to show the stale-rate warning. */
export function backdateRates(hours: number) {
  const cur = read();
  const at = new Date(Date.now() - hours * 3600_000).toISOString();
  window.localStorage.setItem(KEY, JSON.stringify({ ...cur, publishedAt: at, lastChange: [] }));
  window.dispatchEvent(new Event(EVENT));
}

export const STALE_MS = 24 * 3600_000;

export function resetRates() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

/** The publish time as a Date; the default sample is today at 9:40 am. */
export function publishedDate(state: RateState, now = new Date()) {
  if (state.publishedAt) return new Date(state.publishedAt);
  const d = new Date(now);
  d.setHours(9, 40, 0, 0);
  return d;
}

export function formatTime(d: Date, lang: "en" | "hi") {
  const t = d.toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  return t.replace("AM", "am").replace("PM", "pm");
}

/** "9:40 am" text that renders the same on server and client for the default sample. */
export function stampText(state: RateState, lang: "en" | "hi") {
  if (!state.publishedAt) return lang === "hi" ? "सुबह 9:40" : "9:40 am";
  return formatTime(new Date(state.publishedAt), lang);
}
