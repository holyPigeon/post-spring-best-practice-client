import { type InputHTMLAttributes, forwardRef } from "react";

import { cn } from "@/lib/utils";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "bg-surface-muted text-content-primary placeholder:text-content-placeholder flex h-14 w-full rounded-xl border border-transparent px-4 text-[15px] transition-colors",
        "focus:bg-surface focus:border-brand-500 focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-danger aria-invalid:bg-danger-muted",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
