"use client";

import { useMemo, useState } from "react";
import { UtmForm } from "@/components/utm/UtmForm";
import { PresetPicker } from "@/components/utm/PresetPicker";
import { CopyButton } from "@/components/CopyButton";
import { QrCodeButton } from "@/components/QrCodeButton";
import { ShortenButton } from "@/components/ShortenButton";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { buildUtmUrl, emptyUtmParams } from "@/lib/utm";
import { Preset, UtmParams } from "@/lib/types";
import { useHistory } from "@/hooks/useHistory";

export default function HomePage() {
  const [params, setParams] = useState<UtmParams>(emptyUtmParams());
  const [saved, setSaved] = useState(false);
  const { add } = useHistory();

  const result = useMemo(() => buildUtmUrl(params), [params]);
  const errors = result.issues.filter((i) => i.level === "error");
  const warnings = result.issues.filter((i) => i.level === "warning");

  function applyPreset(preset: Preset) {
    setParams((prev) => ({
      ...prev,
      utm_source: preset.utm_source,
      utm_medium: preset.utm_medium,
      utm_campaign: preset.utm_campaign ?? prev.utm_campaign,
      utm_term: preset.utm_term ?? prev.utm_term,
      utm_content: preset.utm_content ?? prev.utm_content,
    }));
    setSaved(false);
  }

  function handleSave() {
    if (!result.url) return;
    add({ source: "single", params, finalUrl: result.url });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function reset() {
    setParams(emptyUtmParams());
    setSaved(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Campaign URL Builder</h1>
        <p className="mt-1 text-sm text-muted">
          Fill in the fields to build a UTM-tagged tracking URL. It updates live
          as you type.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface p-5">
        <div className="mb-4">
          <PresetPicker onApply={applyPreset} />
        </div>
        <UtmForm
          params={params}
          onChange={(p) => {
            setParams(p);
            setSaved(false);
          }}
          issues={result.issues}
        />
        <div className="mt-4">
          <Button variant="ghost" size="sm" onClick={reset}>
            Clear fields
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold text-muted">Generated URL</h2>

        {result.url ? (
          <div className="flex flex-col gap-3">
            <div className="break-all rounded-md border border-border bg-background px-3 py-3 font-mono text-sm">
              {result.url}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton value={result.url} />
              <QrCodeButton url={result.url} />
              <ShortenButton url={result.url} />
              <Button variant="secondary" onClick={handleSave}>
                {saved ? "Saved!" : "Save to history"}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Fill in the required fields to generate your URL.
          </p>
        )}

        {(errors.length > 0 || warnings.length > 0) && (
          <div className="mt-4 flex flex-col gap-2">
            {errors.map((issue, i) => (
              <Alert key={`e-${i}`} level="error">
                {issue.message}
              </Alert>
            ))}
            {warnings.map((issue, i) => (
              <Alert key={`w-${i}`} level="warning">
                {issue.message}
              </Alert>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
