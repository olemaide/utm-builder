import { ReactNode } from "react";

type Level = "error" | "warning" | "info" | "success";

const STYLES: Record<Level, string> = {
  error:
    "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
  warning:
    "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  info: "border-border bg-background text-muted",
  success:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

export function Alert({
  level = "info",
  children,
}: {
  level?: Level;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-md border px-3 py-2 text-xs ${STYLES[level]}`}
    >
      {children}
    </div>
  );
}
