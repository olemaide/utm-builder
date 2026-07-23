"use client";

import { useRef, useState } from "react";
import { parseUtmCsv } from "@/lib/csv";
import { buildUtmUrl } from "@/lib/utm";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { BulkRow } from "./BulkResultsTable";

interface Props {
  onRows: (rows: BulkRow[]) => void;
}

export function BulkCsvUpload({ onRows }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseErrors, setParseErrors] = useState<string[]>([]);

  async function handleFile(file: File) {
    setFileName(file.name);
    const { rows, errors } = await parseUtmCsv(file);
    setParseErrors(errors);
    onRows(
      rows.map((r) => ({
        rowNumber: r.rowNumber,
        params: r.params,
        result: buildUtmUrl(r.params),
      }))
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-surface p-6 text-center">
        <p className="text-sm text-muted">
          Upload a CSV with columns:{" "}
          <code className="font-mono text-xs">
            base_url, utm_source, utm_medium, utm_campaign, utm_term, utm_content
          </code>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <Button onClick={() => inputRef.current?.click()}>Choose CSV file</Button>
          <a
            href="/utm-bulk-template.csv"
            download
            className="rounded-md border border-border bg-surface px-4 py-2 text-sm hover:bg-background"
          >
            Download template
          </a>
        </div>
        {fileName && <p className="text-xs text-muted">Loaded: {fileName}</p>}
      </div>

      {parseErrors.length > 0 && (
        <Alert level="warning">
          <p className="mb-1 font-medium">CSV parse notes:</p>
          <ul className="list-inside list-disc">
            {parseErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </Alert>
      )}
    </div>
  );
}
