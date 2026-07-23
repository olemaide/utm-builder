"use client";

import { useState } from "react";
import { BuildUtmResult, UtmParams } from "@/lib/types";
import { CopyButton } from "@/components/CopyButton";
import { Button } from "@/components/ui/Button";
import { QrCodeModal } from "@/components/QrCodeModal";
import { downloadCsv, toCsv } from "@/lib/csv";
import { useHistory } from "@/hooks/useHistory";

export interface BulkRow {
  rowNumber: number;
  params: UtmParams;
  result: BuildUtmResult;
}

interface Props {
  rows: BulkRow[];
}

function statusOf(row: BulkRow): "ok" | "warning" | "error" {
  if (!row.result.url) return "error";
  if (row.result.issues.some((i) => i.level === "warning")) return "warning";
  return "ok";
}

const BADGE: Record<string, string> = {
  ok: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  error: "bg-red-500/15 text-red-600 dark:text-red-300",
};

export function BulkResultsTable({ rows }: Props) {
  const { addMany } = useHistory();
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const valid = rows.filter((r) => r.result.url);

  function exportCsv() {
    const records = rows.map((r) => ({
      base_url: r.params.baseUrl,
      utm_source: r.params.utm_source,
      utm_medium: r.params.utm_medium,
      utm_campaign: r.params.utm_campaign,
      utm_term: r.params.utm_term ?? "",
      utm_content: r.params.utm_content ?? "",
      final_url: r.result.url ?? "",
      status: statusOf(r),
    }));
    downloadCsv("utm-links.csv", toCsv(records));
  }

  function saveAll() {
    addMany(
      valid.map((r) => ({
        source: "bulk" as const,
        params: r.params,
        finalUrl: r.result.url as string,
      }))
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (rows.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">
          {valid.length} of {rows.length} rows generated
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={saveAll}
            disabled={valid.length === 0}
          >
            {saved ? "Saved!" : "Save all to history"}
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-background text-left text-xs uppercase text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">#</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Result</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const status = statusOf(row);
              return (
                <tr key={row.rowNumber} className="border-t border-border align-top">
                  <td className="px-3 py-2 text-muted">{row.rowNumber}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${BADGE[status]}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {row.result.url ? (
                      <span className="break-all font-mono text-xs">
                        {row.result.url}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                    {row.result.issues.length > 0 && (
                      <ul className="mt-1 space-y-0.5">
                        {row.result.issues.map((issue, i) => (
                          <li
                            key={i}
                            className={`text-xs ${
                              issue.level === "error"
                                ? "text-red-500"
                                : "text-amber-500"
                            }`}
                          >
                            {issue.message}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    {row.result.url && (
                      <div className="flex gap-1.5">
                        <CopyButton value={row.result.url} size="sm" />
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setQrUrl(row.result.url)}
                        >
                          QR
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {qrUrl && <QrCodeModal url={qrUrl} onClose={() => setQrUrl(null)} />}
    </div>
  );
}
