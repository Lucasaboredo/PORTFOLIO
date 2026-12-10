"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";

export function ContactRow({ label, value, href }: { label: string; value: string; href: string }) {
  const { play } = useSound();
  return (
    <li className="border-b border-line">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
        onClick={() => play("click")}
        className="group relative isolate grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 px-2 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-4 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hover:before:scale-x-100 active:before:scale-x-100 md:grid-cols-[10rem_1fr_auto]"
      >
        <span className="mono text-muted transition-colors group-hover:text-ink">{label}</span>
        <span className="display truncate text-[clamp(1.3rem,6.2vw,1.6rem)] text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 md:text-[2.4rem]">
          {value}
        </span>
        <ArrowUpRight
          className="size-5 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

/** Copiar correo con respuesta visual y sonora. Solo se muestra si hay un correo configurado. */
export function CopyEmail({ email, href, copy, copied }: { email: string; href: string; copy: string; copied: string }) {
  const { play } = useSound();
  const { toast } = useEggs();
  const [done, setDone] = useState(false);
  return (
    <div className="group relative isolate grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 px-2 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:gap-4 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hover:before:scale-x-100 md:grid-cols-[10rem_1fr_auto]">
      <span className="mono text-muted transition-colors group-hover:text-ink">Email</span>
      <a
        href={href}
        onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
        onClick={() => play("click")}
        className="display min-w-0 text-[1.15rem] text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 sm:truncate sm:text-[1.6rem] md:text-[2.4rem]"
      >
        {/* En pantallas angostas el correo pasa de línea en la @ en vez de cortarse. */}
        {email.split("@")[0]}
        <wbr />@{email.split("@")[1]}
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setDone(true);
            play("copy");
            toast(copied);
            setTimeout(() => setDone(false), 2000);
          } catch {}
        }}
        aria-label={copy}
        className="-my-2 grid size-10 place-items-center text-muted transition-colors group-hover:text-ink hover:bg-ink hover:!text-paper active:bg-ink active:!text-paper md:size-9"
      >
        {done ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
