"use client";

import { useState } from "react";
import { buildUtmUrl } from "@/lib/utm";
import { UtmParams } from "@/lib/types";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { BulkRow } from "./BulkResultsTable";

interface Props {
  onRows: (rows: BulkRow[]) => void;
}

function splitList(value: string): string[] {
  const items = value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : [""];
}

export function BulkMatrixForm({ onRows }: Props) {
  const [baseUrl, setBaseUrl] = useState("");
  const [sources, setSources] = useState("");
  const [mediums, setMediums] = useState("");
  const [campaigns, setCampaigns] = useState("");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");

  function generate() {
    const rows: BulkRow[] = [];
    let n = 1;
    for (const source of splitList(sources)) {
      for (const medium of splitList(mediums)) {
        for (const campaign of splitList(campaigns)) {
          const params: UtmParams = {
            baseUrl,
            utm_source: source,
            utm_medium: medium,
            utm_campaign: campaign,
            utm_term: term,
            utm_content: content,
          };
          rows.push({ rowNumber: n++, params, result: buildUtmUrl(params) });
        }
      }
    }
    onRows(rows);
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
      <p className="text-sm text-muted">
        Enter one base URL and comma-separated lists. Every combination of
        source × medium × campaign is generated.
      </p>
      <Field label="Website URL" required htmlFor="m-base">
        <Input
          id="m-base"
          value={baseUrl}
          placeholder="https://example.com"
          onChange={(e) => setBaseUrl(e.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Sources" required hint="e.g. google, facebook">
          <Input value={sources} onChange={(e) => setSources(e.target.value)} />
        </Field>
        <Field label="Mediums" required hint="e.g. cpc, social">
          <Input value={mediums} onChange={(e) => setMediums(e.target.value)} />
        </Field>
        <Field label="Campaigns" required hint="e.g. launch, retarget">
          <Input
            value={campaigns}
            onChange={(e) => setCampaigns(e.target.value)}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Term (optional)">
          <Input value={term} onChange={(e) => setTerm(e.target.value)} />
        </Field>
        <Field label="Content (optional)">
          <Input value={content} onChange={(e) => setContent(e.target.value)} />
        </Field>
      </div>
      <div>
        <Button onClick={generate}>Generate combinations</Button>
      </div>
    </div>
  );
}
