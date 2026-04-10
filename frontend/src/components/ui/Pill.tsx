import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "brand" | "success" | "warn" | "danger" | "track";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-ink-100 text-ink-700",
  brand: "bg-brand-100 text-brand-700",
  success: "bg-emerald-100 text-emerald-700",
  warn: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-700",
  track: "", // colored inline via style
};

interface Props {
  tone?: Tone;
  color?: string; // when tone="track"
  className?: string;
  children: ReactNode;
}

export function Pill({ tone = "neutral", color, className, children }: Props) {
  if (tone === "track" && color) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
          className,
        )}
        style={{
          background: color + "1a",
          color: color,
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
        {children}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
