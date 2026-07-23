"use client";

import { useEffect, useState } from "react";
import { downloadDataUrl, generateQrDataUrl } from "@/lib/qrcode";
import { Button } from "./ui/Button";

interface Props {
  url: string;
  onClose: () => void;
}

export function QrCodeModal({ url, onClose }: Props) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    generateQrDataUrl(url)
      .then((d) => active && setDataUrl(d))
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">QR code</h3>
          <button
            onClick={onClose}
            className="text-muted hover:text-foreground"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col items-center gap-4">
          {error ? (
            <p className="text-sm text-red-500">Failed to generate QR code.</p>
          ) : dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dataUrl}
              alt="QR code"
              className="h-56 w-56 rounded-md bg-white p-2"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-sm text-muted">
              Generating…
            </div>
          )}

          <p className="w-full break-all text-center text-xs text-muted">{url}</p>

          <Button
            type="button"
            disabled={!dataUrl}
            onClick={() => dataUrl && downloadDataUrl("utm-qr.png", dataUrl)}
          >
            Download PNG
          </Button>
        </div>
      </div>
    </div>
  );
}
