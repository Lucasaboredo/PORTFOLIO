import type { ReactNode } from "react";
import { DecodeText } from "@/components/animations/DecodeText";
import { cn } from "@/lib/utils";

/**
 * Cabecera de sección: número de índice en mono, título grande y apretado
 * que se decodifica al entrar en pantalla, y una línea negra que la cierra.
 */
export function SectionHead({
  index,
  title,
  lead,
  aside,
  className,
  titleId,
}: {
  index?: string;
  title: string;
  lead?: React.ReactNode;
  aside?: ReactNode;
  className?: string;
  titleId?: string;
}) {
  return (
    <header className={cn("mb-8 border-b border-line pb-4 md:mb-10", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="flex items-start gap-3 md:gap-5">
          {index && (
            <span className="mono mt-1.5 shrink-0 whitespace-nowrap text-accent md:mt-3" aria-hidden="true">
              {index}&nbsp;—
            </span>
          )}
          <DecodeText
            as="h2"
            text={title}
            id={titleId}
            className="display block text-[clamp(2.5rem,6.4vw,5.25rem)] text-ink"
          />
        </div>
        {aside && <div className="pb-1.5 md:text-right">{aside}</div>}
      </div>
      {lead && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted md:ml-[4.6rem]">{lead}</p>}
    </header>
  );
}
