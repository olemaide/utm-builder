import { beforeEach, describe, expect, it, vi } from "vitest";
import { readHistory, writeHistory } from "./history";
import { HISTORY_KEY, HISTORY_LIMIT } from "./keys";
import { HistoryEntry } from "../types";

function makeEntry(i: number): HistoryEntry {
  return {
    id: `id-${i}`,
    createdAt: new Date(2026, 0, 1, 0, 0, i).toISOString(),
    source: "single",
    params: {
      baseUrl: "https://example.com",
      utm_source: "s",
      utm_medium: "m",
      utm_campaign: `c${i}`,
    },
    finalUrl: `https://example.com/?utm_campaign=c${i}`,
  };
}

describe("history storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns an empty array when nothing has been saved yet", () => {
    expect(readHistory()).toEqual([]);
  });

  it("round-trips entries through localStorage", () => {
    const entries = [makeEntry(1), makeEntry(2)];
    writeHistory(entries);
    expect(readHistory()).toEqual(entries);
  });

  it("namespaces data under the versioned history key", () => {
    writeHistory([makeEntry(1)]);
    const raw = JSON.parse(window.localStorage.getItem(HISTORY_KEY) as string);
    expect(raw.version).toBe(1);
    expect(raw.entries).toHaveLength(1);
  });

  it("caps stored entries at HISTORY_LIMIT", () => {
    const entries = Array.from({ length: HISTORY_LIMIT + 50 }, (_, i) => makeEntry(i));
    writeHistory(entries);
    expect(readHistory()).toHaveLength(HISTORY_LIMIT);
  });

  it("resets to an empty list rather than throwing on corrupt data", () => {
    window.localStorage.setItem(HISTORY_KEY, "{not valid json");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(readHistory()).toEqual([]);
    warn.mockRestore();
  });

  it("resets to an empty list when the stored shape is unexpected", () => {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify({ entries: "oops" }));
    expect(readHistory()).toEqual([]);
  });
});
