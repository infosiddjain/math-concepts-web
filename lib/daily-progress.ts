"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dateKey, type DailyScores } from "./daily";

const STORAGE_KEY = "math-concepts:daily-scores";
const listeners = new Set<() => void>();

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

function parse(raw: string): DailyScores {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" ? (value as DailyScores) : {};
  } catch {
    return {};
  }
}

function subscribeScores(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Coming back to the tab is when the date may have moved on. */
function subscribeDate(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** The visitor's own date. Null while rendering on the server, which can't know it. */
export function useTodayKey(): string | null {
  return useSyncExternalStore(subscribeDate, () => dateKey(new Date()), () => null);
}

export function useDailyScores(): DailyScores {
  const raw = useSyncExternalStore(subscribeScores, readRaw, () => "{}");
  return useMemo(() => parse(raw), [raw]);
}

export function saveDailyScore(date: string, score: number) {
  const scores = parse(readRaw());
  if ((scores[date] ?? -1) >= score) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...scores, [date]: score }));
  } catch {
    // Storage unavailable (private mode) — the score just isn't remembered.
    return;
  }
  listeners.forEach((notify) => notify());
}
