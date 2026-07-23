import { HistoryEntry } from "../types";
import { HISTORY_KEY, HISTORY_LIMIT } from "./keys";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readHistory(): HistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.entries)) return parsed.entries as HistoryEntry[];
    return [];
  } catch (err) {
    console.warn("Failed to read UTM history, resetting.", err);
    return [];
  }
}

export function writeHistory(entries: HistoryEntry[]): void {
  if (!isBrowser()) return;
  const capped = entries.slice(0, HISTORY_LIMIT);
  try {
    window.localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify({ version: 1, entries: capped })
    );
  } catch (err) {
    console.warn("Failed to write UTM history.", err);
  }
}
