"use client";

import { useCallback, useEffect, useState } from "react";
import { HistoryEntry, UtmParams } from "@/lib/types";
import { readHistory, writeHistory } from "@/lib/storage/history";

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage after mount to avoid SSR hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntries(readHistory());
    setHydrated(true);
  }, []);

  const persist = useCallback((next: HistoryEntry[]) => {
    setEntries(next);
    writeHistory(next);
  }, []);

  const add = useCallback(
    (input: {
      source: "single" | "bulk";
      params: UtmParams;
      finalUrl: string;
      shortUrl?: string;
    }) => {
      const entry: HistoryEntry = {
        id: newId(),
        createdAt: new Date().toISOString(),
        ...input,
      };
      setEntries((prev) => {
        const next = [entry, ...prev];
        writeHistory(next);
        return next;
      });
      return entry;
    },
    []
  );

  const addMany = useCallback(
    (
      inputs: {
        source: "single" | "bulk";
        params: UtmParams;
        finalUrl: string;
        shortUrl?: string;
      }[]
    ) => {
      const now = Date.now();
      const created: HistoryEntry[] = inputs.map((input, i) => ({
        id: newId(),
        createdAt: new Date(now - i).toISOString(),
        ...input,
      }));
      setEntries((prev) => {
        const next = [...created, ...prev];
        writeHistory(next);
        return next;
      });
      return created;
    },
    []
  );

  const remove = useCallback((id: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      writeHistory(next);
      return next;
    });
  }, []);

  const update = useCallback((id: string, patch: Partial<HistoryEntry>) => {
    setEntries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...patch } : e));
      writeHistory(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => persist([]), [persist]);

  return { entries, hydrated, add, addMany, remove, update, clear };
}
