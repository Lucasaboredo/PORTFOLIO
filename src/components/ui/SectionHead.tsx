import type { ReactNode } from "react";
import { DecodeText } from "@/components/animations/DecodeText";
import { cn } from "@/lib/utils";

/**
 * Cabecera de sección: título expandido y enorme a la izquierda (se decodifica
 * al entrar en pantalla), y la bajada a la derecha,
 * apoyada sobre la misma línea de base.
 */
export function SectionHead({
  title,
  lead,
  aside,
  className,
  titleId,
}: {
  title: string;
  lead?: React.ReactNode;
  aside?: ReactNode;
  className?: string;
  titleId?: string;
}) {
  return (
    <header className={cn("mb-10 grid grid-cols-1 gap-x-8 gap-y-4 md:mb-14 md:grid-cols-12 md:items-end", className)}>
      <div className="flex min-w-0 flex-col items-start gap-3 md:col-span-8 md:flex-row md:gap-4">
        <DecodeText as="h2" text={title} id={titleId} className="display block min-w-0 text-[clamp(2.3rem,9.8vw,6.25rem)] md:text-[clamp(2.6rem,7.2vw,6.25rem)] text-ink" />
      </div>
      {(lead || aside) && (
        <div className="space-y-2 md:col-span-4 md:pb-2">
          {lead && <p className="max-w-md text-[1rem] leading-relaxed text-muted [text-wrap:pretty] md:ml-auto md:text-right">{lead}</p>}
          {aside && <div className="md:text-right">{aside}</div>}
        </div>
      )}
    </header>
  );
}
