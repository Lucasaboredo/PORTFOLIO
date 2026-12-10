"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { LightboxImage } from "@/components/gallery/Lightbox";

/**
 * Pila de fotografías impresas. En reposo se superponen con leves giros;
 * al pasar el cursor (o con foco) se despliegan en abanico.
 * Todo el bloque es un único botón que abre la galería (en la foto elegida).
 */
const REST = [
  { x: "0%", y: "0%", r: -1.5, z: 3 },
  { x: "-16%", y: "5%", r: -5, z: 2 },
  { x: "17%", y: "3%", r: 4.5, z: 1 },
];
const FAN = [
  { x: "0%", y: "-3%", r: 0, z: 3 },
  { x: "-46%", y: "4%", r: -7, z: 2 },
  { x: "46%", y: "2%", r: 6.5, z: 1 },
];

export function ExperiencePhotoStack({
  photos,
  open,
  wide,
  label,
  count,
  onOpen,
  onFocusChange,
}: {
  photos: LightboxImage[];
  open: boolean;
  wide: boolean;
  label: string;
  count: string;
  onOpen: (index: number) => void;
  onFocusChange: (focused: boolean) => void;
}) {
  const shown = photos.slice(0, 3);
  if (shown.length === 0) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
        onOpen(hit ? Number(hit.dataset.i) : 0);
      }}
      onFocus={() => onFocusChange(true)}
      onBlur={() => onFocusChange(false)}
      className={cn(
        "relative block w-full cursor-zoom-in overflow-visible bg-transparent",
        wide ? "aspect-[16/10]" : "aspect-[5/4]",
      )}
    >
      <span className="sr-only">{label}</span>
      {/* Papel de fondo, como una mesa de luz. */}
      <span aria-hidden="true" className="dot-grid absolute inset-0 border border-line bg-paper-2/70" />
      <span aria-hidden="true" className="mono absolute left-3 top-3 z-10 text-muted">
        {count}
      </span>

      {shown
        .map((p, i) => ({ p, i }))
        .reverse()
        .map(({ p, i }) => {
          const pos = (open ? FAN : REST)[i];
          const landscape = p.width >= p.height;
          const w = wide ? (landscape ? 52 : 32) : landscape ? 60 : 38;
          return (
            <motion.span
              key={p.src}
              data-i={i}
              className="photo-frame absolute left-1/2 top-1/2 block"
              style={{ width: `${w}%`, zIndex: pos.z }}
              initial={false}
              animate={{
                x: `calc(-50% + ${pos.x})`,
                y: `calc(-50% + ${pos.y})`,
                rotate: pos.r,
                scale: open && i === 0 ? 1.03 : 1,
                boxShadow: open
                  ? "0 2px 4px rgb(23 23 23 / 0.06), 0 26px 44px -18px rgb(23 23 23 / 0.32)"
                  : "0 1px 2px rgb(23 23 23 / 0.06), 0 8px 24px -12px rgb(23 23 23 / 0.18)",
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.9 }}
            >
              <span className={cn("relative block overflow-hidden bg-paper-2", landscape ? "aspect-[4/3]" : "aspect-[3/4]")}>
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes={wide ? "(min-width: 768px) 360px, 60vw" : "(min-width: 768px) 300px, 60vw"}
                  quality={75}
                  className="object-cover"
                  style={{ objectPosition: p.position }}
                />
              </span>
            </motion.span>
          );
        })}
    </button>
  );
}
