import { cn } from "@/lib/utils";

/** Alturas de las barras de la marca de Cisco (los dos «puentes»). */
const CISCO_BARS = [0.34, 0.62, 1, 0.62, 0.34, 0.62, 1, 0.62, 0.34];

/**
 * Marca de la institución emisora, para cuando todavía no está cargada la
 * insignia real del certificado (public/images/certifications/<id>.webp|png).
 * Cisco: las barras y el nombre en su azul. Otras: monograma tipográfico.
 */
export function IssuerMark({ issuer, className }: { issuer: string; className?: string }) {
  if (/cisco/i.test(issuer)) {
    return (
      <span className={cn("flex flex-col items-center gap-1.5 text-cisco", className)} aria-hidden="true">
        <svg viewBox="0 0 52 24" className="w-12 sm:w-16">
          {CISCO_BARS.map((h, i) => (
            <rect key={i} x={i * 6} y={24 - 24 * h} width="3.4" height={24 * h} rx="1.7" fill="currentColor" />
          ))}
        </svg>
        <span className="text-[0.95rem] font-black uppercase leading-none tracking-[0.02em] [font-variation-settings:'wdth'_112] sm:text-[1.1rem]">
          Cisco
        </span>
        <span className="text-center text-[0.62rem] font-semibold leading-tight text-ink-2 sm:text-[0.68rem]">Networking Academy</span>
      </span>
    );
  }

  const words = issuer.split(/\s+/).filter((w) => /^[A-ZÁÉÍÓÚ]/.test(w));
  const santander = /santander/i.test(issuer);
  return (
    <span className={cn("flex flex-col items-center gap-1.5", className)} aria-hidden="true">
      <span className={cn(
          "grid size-14 place-items-center rounded-full text-[1.4rem] font-black tracking-[-0.02em] text-card [font-variation-settings:'wdth'_112] sm:size-16",
          santander ? "bg-santander" : "bg-ink",
        )}
      >
        {words.slice(0, 1).map((w) => w[0])}
      </span>
      <span className="text-center text-[0.62rem] font-semibold leading-tight text-ink-2 sm:text-[0.68rem]">{issuer}</span>
    </span>
  );
}
