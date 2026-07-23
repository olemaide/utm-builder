import Papa from "papaparse";
import { UtmParams } from "./types";

export interface ParsedCsvRow {
  rowNumber: number;
  params: UtmParams;
}

export interface ParseCsvResult {
  rows: ParsedCsvRow[];
  errors: string[];
}

const HEADER_MAP: Record<string, keyof UtmParams> = {
  base_url: "baseUrl",
  baseurl: "baseUrl",
  url: "baseUrl",
  utm_source: "utm_source",
  utm_medium: "utm_medium",
  utm_campaign: "utm_campaign",
  utm_term: "utm_term",
  utm_content: "utm_content",
};

function toParams(raw: Record<string, string>): UtmParams {
  const params: UtmParams = {
    baseUrl: "",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    utm_term: "",
    utm_content: "",
  };
  for (const [key, value] of Object.entries(raw)) {
    const field = HEADER_MAP[key.trim().toLowerCase()];
    if (field) params[field] = (value ?? "").trim();
  }
  return params;
}

export function parseUtmCsv(file: File): Promise<ParseCsvResult> {
  return new Promise((resolve) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        const errors = results.errors.map(
          (e) => `Row ${(e.row ?? 0) + 2}: ${e.message}`
        );
        const rows: ParsedCsvRow[] = results.data.map((raw, i) => ({
          rowNumber: i + 2, // +1 for header, +1 for 1-based
          params: toParams(raw),
        }));
        resolve({ rows, errors });
      },
      error: (err) => resolve({ rows: [], errors: [err.message] }),
    });
  });
}

export function toCsv(rows: Record<string, unknown>[]): string {
  return Papa.unparse(rows);
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
