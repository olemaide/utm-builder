"use client";

import Link from "next/link";
import { usePresets } from "@/hooks/usePresets";
import { Preset } from "@/lib/types";

interface Props {
  onApply: (preset: Preset) => void;
}

export function PresetPicker({ onApply }: Props) {
  const { presets, hydrated } = usePresets();

  if (!hydrated) return null;

  if (presets.length === 0) {
    return (
      <p className="text-xs text-muted">
        No presets yet.{" "}
        <Link href="/presets" className="text-accent underline">
          Create one
        </Link>{" "}
        to quickly fill common source/medium combos.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted">Quick fill:</span>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onApply(preset)}
          className="rounded-full border border-border bg-surface px-3 py-1 text-xs hover:border-accent"
          title={`${preset.utm_source} / ${preset.utm_medium}`}
        >
          {preset.name}
        </button>
      ))}
    </div>
  );
}
