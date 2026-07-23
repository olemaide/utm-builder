"use client";

import { useState } from "react";
import { usePresets, PresetInput } from "@/hooks/usePresets";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

const EMPTY: PresetInput = {
  name: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_term: "",
  utm_content: "",
};

export default function PresetsPage() {
  const { presets, hydrated, add, remove } = usePresets();
  const [draft, setDraft] = useState<PresetInput>(EMPTY);

  const canSave =
    draft.name.trim() && draft.utm_source.trim() && draft.utm_medium.trim();

  function set<K extends keyof PresetInput>(key: K, value: string) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function save() {
    if (!canSave) return;
    add({
      name: draft.name.trim(),
      utm_source: draft.utm_source.trim(),
      utm_medium: draft.utm_medium.trim(),
      utm_campaign: draft.utm_campaign?.trim() || undefined,
      utm_term: draft.utm_term?.trim() || undefined,
      utm_content: draft.utm_content?.trim() || undefined,
    });
    setDraft(EMPTY);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Presets</h1>
        <p className="mt-1 text-sm text-muted">
          Save common source / medium combos to quick-fill the builder form.
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <Field label="Preset name" required htmlFor="p-name">
          <Input
            id="p-name"
            value={draft.name}
            placeholder="Newsletter"
            onChange={(e) => set("name", e.target.value)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="utm_source" required>
            <Input
              value={draft.utm_source}
              placeholder="newsletter"
              onChange={(e) => set("utm_source", e.target.value)}
            />
          </Field>
          <Field label="utm_medium" required>
            <Input
              value={draft.utm_medium}
              placeholder="email"
              onChange={(e) => set("utm_medium", e.target.value)}
            />
          </Field>
          <Field label="utm_campaign (optional)">
            <Input
              value={draft.utm_campaign ?? ""}
              onChange={(e) => set("utm_campaign", e.target.value)}
            />
          </Field>
          <Field label="utm_content (optional)">
            <Input
              value={draft.utm_content ?? ""}
              onChange={(e) => set("utm_content", e.target.value)}
            />
          </Field>
        </div>
        <div>
          <Button onClick={save} disabled={!canSave}>
            Add preset
          </Button>
        </div>
      </section>

      {hydrated && presets.length > 0 && (
        <ul className="flex flex-col gap-2">
          {presets.map((preset) => (
            <li
              key={preset.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4"
            >
              <span className="font-medium">{preset.name}</span>
              <span className="font-mono text-xs text-muted">
                source={preset.utm_source} · medium={preset.utm_medium}
                {preset.utm_campaign ? ` · campaign=${preset.utm_campaign}` : ""}
                {preset.utm_content ? ` · content=${preset.utm_content}` : ""}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => remove(preset.id)}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}

      {hydrated && presets.length === 0 && (
        <p className="text-sm text-muted">No presets yet.</p>
      )}
    </div>
  );
}
