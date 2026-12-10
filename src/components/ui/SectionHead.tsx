import type { ReactNode } from "react";
import { DecodeText } from "@/components/animations/DecodeText";
import { cn } from "@/lib/utils";

/**
 * Cabecera de sección: una línea, el título contenido (no gigante)
 * y una bajada opcional en serif.
 */
export function SectionHead({
  title,
  lead,
  aside,
  className,
  titleId,
}: {
  title: string;
  lead?: string;
  aside?: ReactNode;
  className?: string;
  titleId?: string;
}) {
  return (
    <header className={cn("mb-10 grid gap-6 border-t border-ink pt-4 md:mb-14 md:grid-cols-12", className)}>
      <div className="md:col-span-9">
        <DecodeText
          as="h2"
          text={title}
          id={titleId}
          className="block text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink"
        />
        {lead && <p className="serif mt-3 text-xl italic leading-snug text-muted md:text-[1.4rem]">{lead}</p>}
      </div>
      {aside && <div className="md:col-span-3 md:justify-self-end md:text-right">{aside}</div>}
    </header>
  );
}
