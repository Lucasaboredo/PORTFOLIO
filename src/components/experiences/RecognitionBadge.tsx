"use client";

import { ArrowUpRight, Trophy, Vote } from "lucide-react";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";

export interface RecognitionView {
  title: string;
  detail?: string;
  /** Cifra verificada (ej. "403 de 1.176 votos"). */
  figure?: string;
  rank?: { n: string; s: string };
  href?: string;
  kind?: "award" | "vote";
}

/**
 * Reconocimiento: trofeo (o voto), puesto opcional en serif y enlace opcional.
 * Hover: el ícono se eleva y un brillo cruza la tarjeta; suena una nota según el puesto.
 */
export function RecognitionBadge({ r, size = "sm" }: { r: RecognitionView; size?: "sm" | "lg" }) {
  const { play } = useSound();
  const Icon = r.kind === "vote" ? Vote : Trophy;
  const pitch = r.rank ? 1.25 - Math.min(Number(r.rank.n) || 1, 10) * 0.05 : 1.1;
  const lg = size === "lg";

  const body = (
    <>
      {/* brillo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 transition-[left,opacity] duration-700 ease-out group-hover/rec:left-[120%] group-hover/rec:opacity-100"
      />
      <span
        className={cn(
          "relative grid shrink-0 place-items-center bg-accent text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/rec:-translate-y-0.5 group-hover/rec:-rotate-12",
          lg ? "size-11" : "size-8",
        )}
        aria-hidden="true"
      >
        <Icon className={lg ? "size-5" : "size-4"} strokeWidth={1.75} />
      </span>
      {r.rank && (
        <span className={cn("display relative leading-none text-accent", lg ? "text-[3rem]" : "text-[1.75rem]")}>
          {r.rank.n}
          <span className={lg ? "text-2xl" : "text-base"}>{r.rank.s}</span>
        </span>
      )}
      <span className="relative min-w-0 leading-tight">
        <span className={cn("block text-ink", lg ? "text-lg" : "text-[13px]")}>{r.title}</span>
        {r.figure && (
          <span className={cn("mt-0.5 block font-medium tabular-nums text-accent", lg ? "text-[14px]" : "text-[11.5px]")}>{r.figure}</span>
        )}
        {r.detail && <span className="mono mt-0.5 block text-[10px] text-muted">{r.detail}</span>}
      </span>
      {r.href && (
        <ArrowUpRight
          className="relative ml-auto size-3.5 shrink-0 text-muted transition-all group-hover/rec:-translate-y-0.5 group-hover/rec:translate-x-0.5 group-hover/rec:text-accent"
          aria-hidden="true"
        />
      )}
    </>
  );

  const cls = cn(
    "group/rec relative flex items-center overflow-hidden bg-paper-2 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-px hover:border-accent/40 hover:shadow-[0_6px_20px_-12px_rgba(255,90,31,0.45)]",
    lg ? "gap-4 p-5" : "gap-2.5 py-1.5 pl-1.5 pr-3",
  );
  const hover = (e: React.PointerEvent) => e.pointerType === "mouse" && play("tick", { pitch });

  return r.href ? (
    <a href={r.href} target="_blank" rel="noopener noreferrer" className={cls} onPointerEnter={hover} onClick={() => play("discover")}>
      {body}
    </a>
  ) : (
    <div className={cls} onPointerEnter={hover} onClick={() => play("discover", { pitch })}>
      {body}
    </div>
  );
}
