"use client";

import { useMemo, useState } from "react";
import { useHistory } from "@/hooks/useHistory";
import { CopyButton } from "@/components/CopyButton";
import { QrCodeModal } from "@/components/QrCodeModal";
import { ShortenButton } from "@/components/ShortenButton";
import { Button } from "@/components/ui/Button";

type Filter = "all" | "single" | "bulk";

export default function HistoryPage() {
  const { entries, hydrated, remove, clear, update } = useHistory();
  const [filter, setFilter] = useState<Filter>("all");
  const [qrUrl, setQrUrl] = useState<string | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? entries : entries.filter((e) => e.source === filter)),
    [entries, filter]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-semibold">History</h1>
          <p className="mt-1 text-sm text-muted">
            Links you saved, stored in this browser only.
          </p>
        </div>
        {entries.length > 0 && (
          <Button
            variant="danger"
            size="sm"
            className="ml-auto"
            onClick={() => {
              if (confirm("Clear all saved links? This cannot be undone.")) {
                clear();
              }
            }}
          >
            Clear history
          </Button>
        )}
      </div>

      <div className="inline-flex w-fit rounded-lg border border-border bg-surface p-1">
        {(["all", "single", "bulk"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              filter === f ? "bg-accent text-white" : "text-muted hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {!hydrated ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted">No saved links yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span className="rounded-full bg-background px-2 py-0.5 capitalize">
                  {entry.source}
                </span>
                <span>{new Date(entry.createdAt).toLocaleString()}</span>
                <span className="truncate">
                  {entry.params.utm_source} / {entry.params.utm_medium} /{" "}
                  {entry.params.utm_campaign}
                </span>
              </div>

              <div className="break-all font-mono text-sm">{entry.finalUrl}</div>

              <div className="flex flex-wrap items-center gap-2">
                <CopyButton value={entry.finalUrl} size="sm" />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setQrUrl(entry.finalUrl)}
                >
                  QR
                </Button>
                <ShortenButton
                  url={entry.finalUrl}
                  size="sm"
                  initialShortUrl={entry.shortUrl}
                  onShortened={(short) => update(entry.id, { shortUrl: short })}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={() => remove(entry.id)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {qrUrl && <QrCodeModal url={qrUrl} onClose={() => setQrUrl(null)} />}
    </div>
  );
}
