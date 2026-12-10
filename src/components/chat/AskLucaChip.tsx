"use client";

import { CHAT_OPEN_EVENT } from "@/lib/chat/shared";
import { AskLucaIcon } from "./AskLucaIcon";

/** Acceso al asistente desde la presentación personal. */
export function AskLucaChip({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CHAT_OPEN_EVENT))}
      aria-haspopup="dialog"
      className="group mono flex h-9 items-center gap-2 bg-ink px-3 text-paper transition-colors hover:bg-accent hover:text-ink"
    >
      <AskLucaIcon className="size-4" />
      {label}
    </button>
  );
}
