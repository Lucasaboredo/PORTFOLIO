"use client";

import { CHAT_OPEN_EVENT } from "@/lib/chat/shared";
import { LucaAvatar } from "./LucaCharacter";

/** Acceso al asistente desde la presentación personal. */
export function AskLucaChip({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CHAT_OPEN_EVENT))}
      aria-haspopup="dialog"
      className="group flex h-11 items-center gap-2 rounded-full bg-ink pl-1.5 pr-5 text-[0.95rem] font-medium tracking-[-0.01em] text-paper transition-[background-color,color,translate] duration-200 hover:bg-accent hover:text-ink active:translate-y-px"
    >
      <LucaAvatar mood="happy" className="size-8 rounded-full bg-paper" />
      {label}
    </button>
  );
}
