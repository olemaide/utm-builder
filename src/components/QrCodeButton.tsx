"use client";

import { useState } from "react";
import { Button } from "./ui/Button";
import { QrCodeModal } from "./QrCodeModal";

interface Props {
  url: string;
  size?: "sm" | "md";
  label?: string;
}

export function QrCodeButton({ url, size = "md", label = "QR" }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="secondary" size={size} onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && <QrCodeModal url={url} onClose={() => setOpen(false)} />}
    </>
  );
}
