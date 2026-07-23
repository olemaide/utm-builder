import {
  BuildUtmResult,
  UTM_KEYS,
  UtmParams,
  UtmValidationIssue,
} from "./types";

const REQUIRED_FIELDS: (keyof UtmParams)[] = [
  "baseUrl",
  "utm_source",
  "utm_medium",
  "utm_campaign",
];

const FIELD_LABELS: Record<keyof UtmParams, string> = {
  baseUrl: "Base URL",
  utm_source: "utm_source",
  utm_medium: "utm_medium",
  utm_campaign: "utm_campaign",
  utm_term: "utm_term",
  utm_content: "utm_content",
};

// Characters that are safe to leave unencoded in a UTM value.
const SAFE_VALUE = /^[\w.\-~]*$/;

export function buildUtmUrl(params: UtmParams): BuildUtmResult {
  const issues: UtmValidationIssue[] = [];

  for (const field of REQUIRED_FIELDS) {
    if (!params[field]?.trim()) {
      issues.push({
        field,
        level: "error",
        message: `${FIELD_LABELS[field]} is required`,
      });
    }
  }

  let normalizedBase = params.baseUrl?.trim() ?? "";
  if (normalizedBase && !/^https?:\/\//i.test(normalizedBase)) {
    normalizedBase = `https://${normalizedBase}`;
    issues.push({
      field: "baseUrl",
      level: "warning",
      message: "Added missing https:// prefix",
    });
  }

  let parsed: URL | null = null;
  if (normalizedBase) {
    try {
      parsed = new URL(normalizedBase);
    } catch {
      issues.push({
        field: "baseUrl",
        level: "error",
        message: "Base URL is not a valid URL",
      });
    }
  }

  if (parsed) {
    const existingKeys = [...parsed.searchParams.keys()];
    if (existingKeys.some((k) => k.toLowerCase().startsWith("utm_"))) {
      issues.push({
        field: "baseUrl",
        level: "warning",
        message: "Base URL already has utm_ params — they will be overwritten",
      });
    } else if (existingKeys.length > 0) {
      issues.push({
        field: "baseUrl",
        level: "warning",
        message:
          "Base URL already has query params — UTM params will be appended",
      });
    }

    for (const key of UTM_KEYS) {
      const value = params[key];
      if (!value?.trim()) continue;
      const trimmed = value.trim();
      if (!SAFE_VALUE.test(trimmed)) {
        issues.push({
          field: key,
          level: "warning",
          message: `${key} contains characters that will be URL-encoded`,
        });
      }
      parsed.searchParams.set(key, trimmed);
    }
  }

  const hasError = issues.some((i) => i.level === "error");
  return {
    url: hasError || !parsed ? null : parsed.toString(),
    issues,
  };
}

export function emptyUtmParams(): UtmParams {
  return {
    baseUrl: "",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    utm_term: "",
    utm_content: "",
  };
}
