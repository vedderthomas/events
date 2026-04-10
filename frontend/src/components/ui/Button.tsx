import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

// UWV button tokens — primary is bright blue #0078D2, secondary is white with blue outline
const variantClasses: Record<Variant, string> = {
  primary:
    "bg-brand-500 text-white hover:bg-brand-700 active:bg-brand-800 border-2 border-brand-500 hover:border-brand-700",
  secondary:
    "bg-white border-2 border-brand-500 text-brand-500 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-700",
  ghost:
    "text-brand-500 hover:text-brand-700 hover:underline border-2 border-transparent",
  danger:
    "bg-white border-2 border-red-600 text-red-600 hover:bg-red-50",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5 rounded-sm",
  md: "text-sm px-5 py-2 rounded-sm",
  lg: "text-base px-6 py-2.5 rounded-sm",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", leftIcon, rightIcon, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-bold transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
});
