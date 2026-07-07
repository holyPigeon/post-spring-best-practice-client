import { type KeyboardEvent } from "react";

export function isSubmitShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
  return event.key === "Enter" && (event.metaKey || event.ctrlKey);
}
