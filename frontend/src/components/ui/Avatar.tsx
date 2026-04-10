import { initials } from "@/lib/format";
import { cn } from "@/lib/cn";

interface Props {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-base",
};

export function Avatar({ name, color = "#6366f1", size = "md", className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-bold text-white shadow-soft ring-2 ring-white",
        sizeClasses[size],
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${color} 0%, ${shade(color, 18)} 100%)`,
      }}
      title={name}
    >
      {initials(name)}
    </span>
  );
}

function shade(hex: string, percent: number): string {
  const m = hex.replace("#", "");
  const num = parseInt(m, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
