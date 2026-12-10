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
        className="group grid grid-cols-[6rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-card md:grid-cols-[10rem_1fr_auto]"
      >
        <span className="mono text-muted">{label}</span>
        <span className="truncate text-xl tracking-tight text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 md:text-2xl">
          {value}
        </span>
        <ArrowUpRight
          className="size-5 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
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
    <div className="grid grid-cols-[6rem_1fr_auto] items-center gap-4 py-5 md:grid-cols-[10rem_1fr_auto]">
      <span className="mono text-muted">Email</span>
      <a href={href} className="link-u truncate text-xl tracking-tight text-ink md:text-2xl">
        {email}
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
        className="grid size-9 place-items-center rounded-full border border-line bg-card text-ink transition-colors hover:border-accent hover:text-accent"
      >
        {done ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
