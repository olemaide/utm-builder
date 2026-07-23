export interface UtmParams {
  baseUrl: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term?: string;
  utm_content?: string;
}

export interface UtmValidationIssue {
  field: keyof UtmParams;
  level: "error" | "warning";
  message: string;
}

export interface BuildUtmResult {
  url: string | null;
  issues: UtmValidationIssue[];
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  source: "single" | "bulk";
  params: UtmParams;
  finalUrl: string;
  shortUrl?: string;
}

export interface Preset {
  id: string;
  name: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  createdAt: string;
}

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
