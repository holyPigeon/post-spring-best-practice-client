import { type LabelHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, htmlFor, children, ...props }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "text-content-secondary block text-[13px] font-semibold tracking-tight",
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}
