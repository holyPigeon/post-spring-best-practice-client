import * as Dialog from "@radix-ui/react-dialog";
import { type ReactNode, useLayoutEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  dangerous?: boolean;
  children?: ReactNode;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "확인",
  cancelLabel = "취소",
  onConfirm,
  onCancel,
  dangerous = false,
}: ConfirmDialogProps) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      return;
    }

    const restoreTarget = previousFocusRef.current;
    previousFocusRef.current = null;
    window.setTimeout(() => restoreTarget?.focus(), 0);
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[var(--z-modal)] bg-black/50" />
        <Dialog.Content
          className="bg-surface fixed top-1/2 left-1/2 z-[var(--z-modal)] mx-4 w-[calc(100vw-2rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-7 shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            confirmButtonRef.current?.focus();
          }}
        >
          <Dialog.Title asChild>
            <h2 className="text-content-primary text-[17px] font-bold">
              {title}
            </h2>
          </Dialog.Title>
          {description && (
            <Dialog.Description asChild>
              <p className="text-content-secondary mt-2 text-[14px] leading-relaxed">
                {description}
              </p>
            </Dialog.Description>
          )}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <Button variant="secondary" size="md">
                {cancelLabel}
              </Button>
            </Dialog.Close>
            <Button
              ref={confirmButtonRef}
              variant={dangerous ? "danger" : "primary"}
              size="md"
              onClick={onConfirm}
              className="w-full sm:w-auto"
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
