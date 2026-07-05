import { type TextareaHTMLAttributes, forwardRef } from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "bg-surface-muted text-content-primary placeholder:text-content-placeholder flex min-h-[160px] w-full resize-none rounded-xl border border-transparent px-4 py-4 text-[15px] leading-relaxed transition-colors",
        "focus:bg-surface focus:border-brand-500 focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-danger aria-invalid:bg-danger-muted",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
