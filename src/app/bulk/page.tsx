"use client";

import { useState } from "react";
import { BulkCsvUpload } from "@/components/bulk/BulkCsvUpload";
import { BulkMatrixForm } from "@/components/bulk/BulkMatrixForm";
import { BulkResultsTable, BulkRow } from "@/components/bulk/BulkResultsTable";

type Mode = "csv" | "matrix";

export default function BulkPage() {
  const [mode, setMode] = useState<Mode>("csv");
  const [rows, setRows] = useState<BulkRow[]>([]);

  function switchMode(next: Mode) {
    setMode(next);
    setRows([]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Bulk URL Builder</h1>
        <p className="mt-1 text-sm text-muted">
          Generate many UTM links at once from a CSV, or expand a matrix of
          sources, mediums and campaigns.
        </p>
      </div>

      <div className="inline-flex w-fit rounded-lg border border-border bg-surface p-1">
        {(["csv", "matrix"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
              mode === m
                ? "bg-accent text-white"
                : "text-muted hover:text-foreground"
            }`}
          >
            {m === "csv" ? "CSV import" : "Matrix"}
          </button>
        ))}
      </div>

      {mode === "csv" ? (
        <BulkCsvUpload onRows={setRows} />
      ) : (
        <BulkMatrixForm onRows={setRows} />
      )}

      <BulkResultsTable rows={rows} />
    </div>
  );
}
