"use client";

import { useCallback, useEffect, useState } from "react";
import { Preset } from "@/lib/types";
import { readPresets, writePresets } from "@/lib/storage/presets";

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export type PresetInput = Omit<Preset, "id" | "createdAt">;

export function usePresets() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage after mount to avoid SSR hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPresets(readPresets());
    setHydrated(true);
  }, []);

  const add = useCallback((input: PresetInput) => {
    const preset: Preset = {
      id: newId(),
      createdAt: new Date().toISOString(),
      ...input,
    };
    setPresets((prev) => {
      const next = [...prev, preset];
      writePresets(next);
      return next;
    });
    return preset;
  }, []);

  const update = useCallback((id: string, patch: Partial<PresetInput>) => {
    setPresets((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
      writePresets(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writePresets(next);
      return next;
    });
  }, []);

  return { presets, hydrated, add, update, remove };
}
