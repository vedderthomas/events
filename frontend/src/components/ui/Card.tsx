import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  children?: ReactNode;
}

export function Card({ className, hover = false, children, ...rest }: Props) {
  return (
    <div
      className={cn(
        "bg-white border border-ink-200 shadow-soft",
        hover && "transition hover:border-brand-500",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
