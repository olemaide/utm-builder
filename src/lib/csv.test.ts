import { describe, expect, it } from "vitest";
import { parseUtmCsv, toCsv } from "./csv";

function csvFile(contents: string, name = "test.csv"): File {
  return new File([contents], name, { type: "text/csv" });
}

describe("parseUtmCsv", () => {
  it("parses rows and maps headers to UtmParams fields", async () => {
    const csv =
      "base_url,utm_source,utm_medium,utm_campaign,utm_term,utm_content\n" +
      "https://example.com,newsletter,email,summer_sale,,\n" +
      "https://shop.example.com,google,cpc,summer_sale,shoes,ad_a\n";

    const { rows, errors } = await parseUtmCsv(csvFile(csv));

    expect(errors).toHaveLength(0);
    expect(rows).toHaveLength(2);
    expect(rows[0].params).toEqual({
      baseUrl: "https://example.com",
      utm_source: "newsletter",
      utm_medium: "email",
      utm_campaign: "summer_sale",
      utm_term: "",
      utm_content: "",
    });
    expect(rows[1].params.utm_term).toBe("shoes");
    expect(rows[1].params.utm_content).toBe("ad_a");
  });

  it("assigns 1-based row numbers accounting for the header row", async () => {
    const csv =
      "base_url,utm_source,utm_medium,utm_campaign\n" +
      "https://a.com,src,med,camp\n" +
      "https://b.com,src2,med2,camp2\n";

    const { rows } = await parseUtmCsv(csvFile(csv));
    expect(rows.map((r) => r.rowNumber)).toEqual([2, 3]);
  });

  it("handles quoted values containing commas", async () => {
    const csv =
      'base_url,utm_source,utm_medium,utm_campaign\n' +
      '"https://example.com","google, ads",cpc,"summer, sale"\n';

    const { rows } = await parseUtmCsv(csvFile(csv));
    expect(rows[0].params.utm_source).toBe("google, ads");
    expect(rows[0].params.utm_campaign).toBe("summer, sale");
  });

  it("is tolerant of alternate header casing/spacing for the base URL column", async () => {
    const csv = "URL,utm_source,utm_medium,utm_campaign\nhttps://x.com,s,m,c\n";
    const { rows } = await parseUtmCsv(csvFile(csv));
    expect(rows[0].params.baseUrl).toBe("https://x.com");
  });

  it("returns an empty row set for a header-only file", async () => {
    const csv = "base_url,utm_source,utm_medium,utm_campaign\n";
    const { rows, errors } = await parseUtmCsv(csvFile(csv));
    expect(rows).toHaveLength(0);
    expect(errors).toHaveLength(0);
  });
});

describe("toCsv", () => {
  it("serializes an array of records into CSV text with a header row", () => {
    const csv = toCsv([
      { base_url: "https://a.com", utm_source: "s1" },
      { base_url: "https://b.com", utm_source: "s2" },
    ]);
    const lines = csv.trim().split(/\r\n|\n/);
    expect(lines[0]).toBe("base_url,utm_source");
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain("https://a.com");
  });

  it("quotes values containing commas", () => {
    const csv = toCsv([{ utm_campaign: "summer, sale" }]);
    expect(csv).toContain('"summer, sale"');
  });
});
