import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "@/components/ui/dialog";

function DialogFixture({ onCancel }: { onCancel: () => void }) {
  const [open, setOpen] = useState(false);

  function handleCancel() {
    onCancel();
    setOpen(false);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        삭제 열기
      </button>
      <ConfirmDialog
        open={open}
        title="게시글을 삭제할까요?"
        description="삭제된 게시글은 복구할 수 없어요."
        confirmLabel="삭제"
        dangerous
        onConfirm={() => undefined}
        onCancel={handleCancel}
      />
    </>
  );
}

describe("ConfirmDialog", () => {
  it("focuses confirm action and restores focus when closed with Escape", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(<DialogFixture onCancel={onCancel} />);

    const trigger = screen.getByRole("button", { name: "삭제 열기" });
    trigger.focus();
    await user.keyboard("{Enter}");

    const confirmButton = screen.getByRole("button", { name: "삭제" });
    await waitFor(() => expect(confirmButton).toHaveFocus());

    await user.keyboard("{Escape}");

    expect(onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
