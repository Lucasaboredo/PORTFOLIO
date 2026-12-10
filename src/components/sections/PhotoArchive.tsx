"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { Lightbox, type LightboxImage } from "@/components/gallery/Lightbox";
import { cn, pad } from "@/lib/utils";
import type { ArchivePhoto } from "@/types";

/** Giros pseudoaleatorios pero estables (sin diferencias servidor/cliente). */
const tiltFor = (i: number) => [-1.6, 1.1, -0.6, 1.8, -1.2, 0.7, -2, 1.4][i % 8];

const SIZE: Record<ArchivePhoto["size"], string> = {
  s: "col-span-1",
  m: "col-span-1 md:col-span-1",
  l: "col-span-2",
};

/**
 * "Momentos del camino": composición de copias impresas con numeración,
 * anotaciones y una leve inclinación. Todas se abren en el visor.
 */
export function PhotoArchive({ photos }: { photos: ArchivePhoto[] }) {
  const t = useTranslations("archive");
  const { play } = useSound();
  const [index, setIndex] = useState<number | null>(null);

  const viewer: LightboxImage[] = photos.map((p) => ({
    ...p,
    caption: p.note ?? p.caption,
    meta: [p.event, p.year, p.location].filter(Boolean).join(" · "),
  }));

  return (
    <>
      <ul className="grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-8 md:gap-y-14">
        {photos.map((p, i) => {
          const landscape = p.width >= p.height;
          const tilt = tiltFor(i);
          return (
            <li key={p.src} className={cn(SIZE[p.size], i % 3 === 1 && "md:mt-10")}>
              <button
                type="button"
                onClick={() => {
                  play("gallery");
                  setIndex(i);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
                className="group block w-full text-left"
              >
                <span className="sr-only">{t("open", { n: i + 1, alt: p.alt })}</span>
                <span
                  className="photo-frame relative block transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] [transform:rotate(var(--tilt))] group-hover:z-10 group-hover:shadow-[var(--shadow-lift)] group-hover:[transform:rotate(0deg)_scale(1.03)] group-focus-visible:[transform:rotate(0deg)_scale(1.03)]"
                  style={{ ["--tilt" as string]: `${tilt}deg` }}
                >
                  <span
                    className={cn(
                      "relative block overflow-hidden bg-paper-2",
                      p.size === "l" ? "aspect-[16/10]" : landscape ? "aspect-[4/3]" : "aspect-[4/5]",
                    )}
                  >
                    <Image
                      src={p.src}
                      alt=""
                      fill
                      sizes={p.size === "l" ? "(min-width: 768px) 560px, 92vw" : "(min-width: 768px) 270px, 46vw"}
                      quality={72}
                      className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                      style={{ objectPosition: p.position }}
                    />
                  </span>
                  <span className="flex items-baseline justify-between gap-2 px-1 pb-0.5 pt-2" aria-hidden="true">
                    <span className="mono text-ink">№ {pad(i + 1)}</span>
                    <span className="mono truncate text-[10px] text-muted">
                      {p.size === "l" ? [p.event, p.year].filter(Boolean).join(" · ") : p.year}
                    </span>
                  </span>
                </span>
                {p.note && (
                  <span aria-hidden="true" className="serif mt-3 block pl-1 text-[1.05rem] italic leading-snug text-ink-2 transition-colors group-hover:text-accent">
                    {p.note}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Lightbox images={viewer} index={index} title={t("viewerTitle")} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  );
}
