import { type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "success" | "warning" | "error";
export type BadgeTone = "neutral" | "info" | "success" | "danger";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-surface-muted text-content-secondary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning-strong",
  error: "bg-danger-soft text-danger",
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700",
  info: "bg-sky-100 text-sky-800",
  success: "bg-emerald-100 text-emerald-800",
  danger: "bg-red-100 text-red-800",
};

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  tone?: BadgeTone;
};

export function Badge({ className, variant, tone, ...props }: BadgeProps) {
  const toneClass = tone
    ? toneClasses[tone]
    : variantClasses[variant ?? "default"];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-[12px] font-semibold",
        toneClass,
        className,
      )}
      {...props}
    />
  );
}
