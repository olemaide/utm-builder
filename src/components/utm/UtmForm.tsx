"use client";

import { UtmParams, UtmValidationIssue } from "@/lib/types";
import { Field, Input } from "@/components/ui/Field";

interface Props {
  params: UtmParams;
  onChange: (params: UtmParams) => void;
  issues: UtmValidationIssue[];
}

const FIELDS: {
  key: keyof UtmParams;
  label: string;
  required?: boolean;
  placeholder: string;
  hint?: string;
}[] = [
  {
    key: "baseUrl",
    label: "Website URL",
    required: true,
    placeholder: "https://example.com/landing",
  },
  {
    key: "utm_source",
    label: "Campaign source (utm_source)",
    required: true,
    placeholder: "google, newsletter, facebook",
    hint: "Where the traffic comes from.",
  },
  {
    key: "utm_medium",
    label: "Campaign medium (utm_medium)",
    required: true,
    placeholder: "cpc, email, social",
    hint: "Marketing medium.",
  },
  {
    key: "utm_campaign",
    label: "Campaign name (utm_campaign)",
    required: true,
    placeholder: "summer_sale",
  },
  {
    key: "utm_term",
    label: "Campaign term (utm_term)",
    placeholder: "running+shoes",
    hint: "Optional — paid keywords.",
  },
  {
    key: "utm_content",
    label: "Campaign content (utm_content)",
    placeholder: "logolink, textlink",
    hint: "Optional — differentiate ads/links.",
  },
];

export function UtmForm({ params, onChange, issues }: Props) {
  function set(key: keyof UtmParams, value: string) {
    onChange({ ...params, [key]: value });
  }

  function fieldError(key: keyof UtmParams) {
    return issues.find((i) => i.field === key && i.level === "error");
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map((f) => {
        const err = fieldError(f.key);
        return (
          <div key={f.key} className={f.key === "baseUrl" ? "sm:col-span-2" : ""}>
            <Field label={f.label} required={f.required} hint={f.hint} htmlFor={f.key}>
              <Input
                id={f.key}
                value={params[f.key] ?? ""}
                placeholder={f.placeholder}
                onChange={(e) => set(f.key, e.target.value)}
                className={err ? "border-red-500 focus:border-red-500" : ""}
              />
            </Field>
          </div>
        );
      })}
    </div>
  );
}
