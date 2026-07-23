"use client";

import { useState } from "react";
import { shortenUrl } from "@/lib/shorten";
import { Button } from "./ui/Button";
import { CopyButton } from "./CopyButton";

interface Props {
  url: string;
  size?: "sm" | "md";
  onShortened?: (shortUrl: string) => void;
  initialShortUrl?: string;
}

export function ShortenButton({ url, size = "md", onShortened, initialShortUrl }: Props) {
  const [loading, setLoading] = useState(false);
  const [shortUrl, setShortUrl] = useState<string | null>(initialShortUrl ?? null);
  const [error, setError] = useState<string | null>(null);

  async function handleShorten() {
    setLoading(true);
    setError(null);
    try {
      const result = await shortenUrl(url);
      setShortUrl(result);
      onShortened?.(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  }

  if (shortUrl) {
    return (
      <span className="inline-flex items-center gap-2">
        <a
          href={shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-sm text-accent underline"
        >
          {shortUrl}
        </a>
        <CopyButton value={shortUrl} size="sm" />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant="secondary"
        size={size}
        onClick={handleShorten}
        disabled={loading}
      >
        {loading ? "Shortening…" : "Shorten"}
      </Button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </span>
  );
}
