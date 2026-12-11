"use client";

import { ArrowLeft } from "lucide-react";
import { SectionLink } from "@/components/layout/NavLink";
import { useSound } from "@/components/audio/AudioProvider";
import { requestHomeRestore } from "./RouteMemory";

/**
 * Volver al portfolio: retoma la home donde se la dejó (aunque se hayan visto
 * varias páginas de detalle en el medio); si se entró directo, va a la sección.
 */
export function BackLink({ section, label }: { section: string; label: string }) {
  const { play } = useSound();

  return (
    <span
      onClickCapture={() => {
        play("click", { pitch: 0.85 });
        requestHomeRestore();
      }}
    >
      <SectionLink
        id={section}
        className="group inline-flex h-10 items-center gap-2 rounded-full bg-card pl-2 pr-4 text-[0.9rem] font-medium text-ink shadow-[var(--shadow-photo)] transition-colors duration-200 hover:bg-ink hover:text-paper"
      >
        <span className="grid size-7 place-items-center rounded-full bg-paper-2 text-ink transition-transform duration-300 ease-[var(--ease-pop)] group-hover:-translate-x-0.5" aria-hidden="true">
          <ArrowLeft className="size-3.5" />
        </span>
        {label}
      </SectionLink>
    </span>
  );
}
