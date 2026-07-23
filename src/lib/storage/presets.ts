import { Preset } from "../types";
import { PRESETS_KEY } from "./keys";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readPresets(): Preset[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.presets)) return parsed.presets as Preset[];
    return [];
  } catch (err) {
    console.warn("Failed to read UTM presets, resetting.", err);
    return [];
  }
}

export function writePresets(presets: Preset[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      PRESETS_KEY,
      JSON.stringify({ version: 1, presets })
    );
  } catch (err) {
    console.warn("Failed to write UTM presets.", err);
  }
}
