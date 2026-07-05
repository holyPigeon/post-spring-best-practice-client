import { CheckCircle2, Info, X, XCircle } from "lucide-react";

import { useToast, type ToastType } from "@/lib/toast";
import { cn } from "@/lib/utils";

const icons: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

const styles: Record<ToastType, string> = {
  success: "bg-success-soft text-success-strong",
  error: "bg-danger-soft text-danger-strong",
  info: "bg-surface text-content-primary",
};

const iconStyles: Record<ToastType, string> = {
  success: "text-success",
  error: "text-danger",
  info: "text-content-tertiary",
};

export function Toaster() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-6 left-1/2 z-[var(--z-toast)] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col gap-2 sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0"
    >
      {toasts.map((t) => {
        const Icon = icons[t.type];
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              "flex w-80 max-w-full items-start gap-3 rounded-2xl border-0 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all",
              styles[t.type],
            )}
          >
            <Icon
              aria-hidden
              className={cn("mt-0.5 size-4 shrink-0", iconStyles[t.type])}
            />
            <p className="flex-1 text-[14px] font-semibold">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="알림 닫기"
              className="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
