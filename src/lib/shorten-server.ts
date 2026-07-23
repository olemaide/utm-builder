import "server-only";

const IS_GD_ENDPOINT = "https://is.gd/create.php";
const TIMEOUT_MS = 8000;

export async function shortenWithIsGd(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const endpoint = `${IS_GD_ENDPOINT}?format=simple&url=${encodeURIComponent(
      url
    )}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    const body = (await res.text()).trim();

    // is.gd returns a plain short URL on success, or a plain-text error
    // (e.g. "Error: ..." or "Error, ...") on failure — so treat anything
    // that isn't a valid http(s) URL as a failure.
    const isUrl = /^https?:\/\/\S+$/i.test(body);
    if (!res.ok || !isUrl) {
      throw new Error(body || `Shortening service returned ${res.status}`);
    }
    return body;
  } finally {
    clearTimeout(timeout);
  }
}
