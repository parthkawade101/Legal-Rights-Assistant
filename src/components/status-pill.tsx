import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const TONES = {
  accent: "bg-accent/10 text-accent",
  danger: "bg-red-50 text-red-600",
  warn: "bg-amber-50 text-amber-700",
  ok: "bg-emerald-50 text-emerald-700",
  neutral: "bg-slate-100 text-slate-600",
} as const;

export function StatusPill({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}