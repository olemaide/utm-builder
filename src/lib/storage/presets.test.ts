import { beforeEach, describe, expect, it, vi } from "vitest";
import { readPresets, writePresets } from "./presets";
import { PRESETS_KEY } from "./keys";
import { Preset } from "../types";

function makePreset(name: string): Preset {
  return {
    id: `id-${name}`,
    name,
    utm_source: "newsletter",
    utm_medium: "email",
    createdAt: new Date().toISOString(),
  };
}

describe("presets storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns an empty array when nothing has been saved yet", () => {
    expect(readPresets()).toEqual([]);
  });

  it("round-trips presets through localStorage", () => {
    const presets = [makePreset("Newsletter"), makePreset("Instagram Bio")];
    writePresets(presets);
    expect(readPresets()).toEqual(presets);
  });

  it("namespaces data under the versioned presets key", () => {
    writePresets([makePreset("Newsletter")]);
    const raw = JSON.parse(window.localStorage.getItem(PRESETS_KEY) as string);
    expect(raw.version).toBe(1);
    expect(raw.presets).toHaveLength(1);
  });

  it("resets to an empty list rather than throwing on corrupt data", () => {
    window.localStorage.setItem(PRESETS_KEY, "{not valid json");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(readPresets()).toEqual([]);
    warn.mockRestore();
  });
});
