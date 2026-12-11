import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Frente de un celular actual: canto metálico, marco negro parejo, pantalla con
 * esquinas continuas, isla de cámara arriba y botones laterales (acción y
 * volumen a la izquierda, encendido a la derecha). El contenido va en la pantalla.
 */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative block", className)}>
      {/* Botones laterales: asoman del canto. */}
      <span aria-hidden="true" className="absolute -left-[2.2%] top-[17%] h-[4%] w-[2.6%] rounded-l-sm bg-phone-rim" />
      <span aria-hidden="true" className="absolute -left-[2.2%] top-[25%] h-[7.5%] w-[2.6%] rounded-l-sm bg-phone-rim" />
      <span aria-hidden="true" className="absolute -left-[2.2%] top-[34.5%] h-[7.5%] w-[2.6%] rounded-l-sm bg-phone-rim" />
      <span aria-hidden="true" className="absolute -right-[2.2%] top-[27%] h-[11%] w-[2.6%] rounded-r-sm bg-phone-rim" />

      {/* Canto metálico. */}
      <span className="relative block rounded-[17%/8%] bg-[linear-gradient(145deg,var(--color-phone-rim-hi),var(--color-phone-rim)_35%,var(--color-phone-rim-lo)_70%,var(--color-phone-rim-hi))] p-[1.6%] shadow-[0_30px_60px_-28px_rgb(17_18_20/0.55),0_12px_24px_-16px_rgb(17_18_20/0.4)]">
        {/* Marco negro. */}
        <span className="block rounded-[15.5%/7.2%] bg-phone-glass p-[3.4%]">
          {/* Pantalla. */}
          <span className="relative block aspect-[393/852] overflow-hidden rounded-[12.5%/5.8%] bg-paper-2">
            {children}
            {/* Isla de cámara. */}
            <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] z-10 h-[3.6%] w-[31%] -translate-x-1/2 rounded-full bg-phone-glass" />
            {/* Reflejo del vidrio. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(115deg,rgb(255_255_255/0.14),transparent_32%)]" />
          </span>
        </span>
      </span>
    </span>
  );
}
