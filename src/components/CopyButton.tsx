"use client";

import { useState } from "react";
import { Button } from "./ui/Button";

interface Props {
  value: string;
  size?: "sm" | "md";
  label?: string;
  disabled?: boolean;
}

export function CopyButton({ value, size = "md", label = "Copy", disabled }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; ignore silently.
    }
  }

  return (
    <Button
      type="button"
      variant={copied ? "primary" : "secondary"}
      size={size}
      onClick={handleCopy}
      disabled={disabled}
    >
      {copied ? "Copied!" : label}
    </Button>
  );
}
