import { describe, expect, it } from "vitest";
import { buildUtmUrl, emptyUtmParams } from "./utm";

function valid() {
  return {
    baseUrl: "https://example.com",
    utm_source: "newsletter",
    utm_medium: "email",
    utm_campaign: "summer_sale",
  };
}

describe("buildUtmUrl", () => {
  it("builds a correct URL when all required fields are present", () => {
    const { url, issues } = buildUtmUrl(valid());
    expect(url).toBe(
      "https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=summer_sale"
    );
    expect(issues).toHaveLength(0);
  });

  it("includes optional utm_term and utm_content when provided", () => {
    const { url } = buildUtmUrl({
      ...valid(),
      utm_term: "running+shoes",
      utm_content: "logolink",
    });
    expect(url).toContain("utm_term=running%2Bshoes");
    expect(url).toContain("utm_content=logolink");
  });

  it("returns null and error issues when required fields are missing", () => {
    const { url, issues } = buildUtmUrl(emptyUtmParams());
    expect(url).toBeNull();
    const errorFields = issues.filter((i) => i.level === "error").map((i) => i.field);
    expect(errorFields).toEqual(
      expect.arrayContaining(["baseUrl", "utm_source", "utm_medium", "utm_campaign"])
    );
  });

  it("auto-prepends https:// to a schemeless base URL with a warning", () => {
    const { url, issues } = buildUtmUrl({ ...valid(), baseUrl: "example.com" });
    expect(url).toBe(
      "https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=summer_sale"
    );
    expect(
      issues.some((i) => i.level === "warning" && i.field === "baseUrl")
    ).toBe(true);
  });

  it("returns an error for a malformed base URL", () => {
    const { url, issues } = buildUtmUrl({ ...valid(), baseUrl: "http://" });
    expect(url).toBeNull();
    expect(
      issues.some((i) => i.level === "error" && i.field === "baseUrl")
    ).toBe(true);
  });

  it("overwrites existing utm_ params rather than duplicating them", () => {
    const { url, issues } = buildUtmUrl({
      ...valid(),
      baseUrl: "https://example.com/?utm_source=old&utm_medium=old",
    });
    const params = new URL(url as string).searchParams;
    expect(params.getAll("utm_source")).toEqual(["newsletter"]);
    expect(params.getAll("utm_medium")).toEqual(["email"]);
    expect(
      issues.some(
        (i) => i.level === "warning" && i.message.toLowerCase().includes("utm_")
      )
    ).toBe(true);
  });

  it("warns when the base URL already has non-utm query params", () => {
    const { issues } = buildUtmUrl({
      ...valid(),
      baseUrl: "https://example.com/?ref=abc",
    });
    expect(
      issues.some(
        (i) => i.level === "warning" && i.message.toLowerCase().includes("query params")
      )
    ).toBe(true);
  });

  it("warns when a utm value contains characters that need encoding", () => {
    const { url, issues } = buildUtmUrl({
      ...valid(),
      utm_campaign: "summer sale!",
    });
    expect(url).toContain("utm_campaign=summer");
    expect(
      issues.some((i) => i.level === "warning" && i.field === "utm_campaign")
    ).toBe(true);
  });

  it("treats whitespace-only required fields as missing", () => {
    const { url, issues } = buildUtmUrl({ ...valid(), utm_source: "   " });
    expect(url).toBeNull();
    expect(
      issues.some((i) => i.level === "error" && i.field === "utm_source")
    ).toBe(true);
  });
});
