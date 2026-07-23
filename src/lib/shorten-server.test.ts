// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { shortenWithIsGd } from "./shorten-server";

function mockFetchOnce(body: string, ok = true, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok,
      status,
      text: () => Promise.resolve(body),
    })
  );
}

describe("shortenWithIsGd", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the short URL on a successful response", async () => {
    mockFetchOnce("https://is.gd/abc123");
    const result = await shortenWithIsGd("https://example.com/very/long/path");
    expect(result).toBe("https://is.gd/abc123");
  });

  it("calls the is.gd endpoint with the URL-encoded target", async () => {
    mockFetchOnce("https://is.gd/abc123");
    await shortenWithIsGd("https://example.com/?a=b c");
    const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>;
    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("https://is.gd/create.php?format=simple&url=");
    expect(calledUrl).toContain(encodeURIComponent("https://example.com/?a=b c"));
  });

  it("throws when the service returns a colon-style error body", async () => {
    mockFetchOnce("Error: something went wrong");
    await expect(shortenWithIsGd("https://example.com")).rejects.toThrow(
      "Error: something went wrong"
    );
  });

  it("throws when the service returns a comma-style error body (not a URL)", async () => {
    mockFetchOnce("Error, database insert failed");
    await expect(shortenWithIsGd("https://example.com")).rejects.toThrow(
      "Error, database insert failed"
    );
  });

  it("throws when the HTTP response is not ok", async () => {
    mockFetchOnce("Internal Server Error", false, 500);
    await expect(shortenWithIsGd("https://example.com")).rejects.toThrow();
  });

  it("propagates an abort/timeout as a rejected promise", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("Aborted", "AbortError"))
    );
    await expect(shortenWithIsGd("https://example.com")).rejects.toThrow();
  });
});
