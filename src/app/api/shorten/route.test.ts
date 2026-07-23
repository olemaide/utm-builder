// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/shorten-server", () => ({
  shortenWithIsGd: vi.fn(),
}));

import { shortenWithIsGd } from "@/lib/shorten-server";
import { POST } from "./route";

function postRequest(body: unknown) {
  return new Request("http://localhost/api/shorten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/shorten", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("returns the shortened URL on success", async () => {
    vi.mocked(shortenWithIsGd).mockResolvedValue("https://is.gd/xyz");

    const res = await POST(postRequest({ url: "https://example.com" }));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ shortUrl: "https://is.gd/xyz" });
    expect(shortenWithIsGd).toHaveBeenCalledWith("https://example.com");
  });

  it("rejects a missing url with 400", async () => {
    const res = await POST(postRequest({}));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toMatch(/valid URL is required/i);
    expect(shortenWithIsGd).not.toHaveBeenCalled();
  });

  it("rejects a syntactically invalid url with 400", async () => {
    const res = await POST(postRequest({ url: "not a url" }));
    expect(res.status).toBe(400);
    expect(shortenWithIsGd).not.toHaveBeenCalled();
  });

  it("rejects an unparsable request body with 400", async () => {
    const badRequest = new Request("http://localhost/api/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not json",
    });
    const res = await POST(badRequest);
    expect(res.status).toBe(400);
  });

  it("returns 502 with a friendly message when the shortening service fails", async () => {
    vi.mocked(shortenWithIsGd).mockRejectedValue(new Error("upstream exploded"));

    const res = await POST(postRequest({ url: "https://example.com" }));
    const data = await res.json();

    expect(res.status).toBe(502);
    expect(data.error).toMatch(/unavailable/i);
  });
});
