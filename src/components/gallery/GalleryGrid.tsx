"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { cn, pad } from "@/lib/utils";
import { Lightbox, type LightboxImage } from "./Lightbox";

/** Mosaico de fotos de una experiencia o proyecto. Cada foto abre el visor. */
export function GalleryGrid({ images, title }: { images: LightboxImage[]; title: string }) {
  const t = useTranslations("lightbox");
  const { play } = useSound();
  const [index, setIndex] = useState<number | null>(null);
  if (images.length === 0) return null;

  return (
    <>
      <ul className="grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-6 md:gap-4">
        {images.map((img, i) => {
          const landscape = img.width >= img.height;
          const big = i === 0;
          const single = images.length === 1;
          return (
            <li
              key={img.src}
              className={cn(
                single ? "col-span-2 md:col-span-4 md:col-start-2" : big ? "col-span-2 md:col-span-4 md:row-span-2" : landscape ? "col-span-2 md:col-span-2" : "col-span-1 md:col-span-2 md:row-span-2",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  play("gallery");
                  setIndex(i);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
                className="group photo-frame block h-full w-full cursor-zoom-in"
              >
                <span className="sr-only">{t("openPhoto", { n: i + 1, alt: img.alt })}</span>
                <span
                  className={cn(
                    "relative block h-full min-h-40 overflow-hidden bg-paper-2",
                    single ? "aspect-[4/3]" : big ? "aspect-[4/3] md:aspect-auto" : landscape ? "aspect-[4/3]" : "aspect-[3/4] md:aspect-auto",
                  )}
                >
                  <Image
                    src={img.src}
                    alt=""
                    fill
                    sizes={big ? "(min-width: 768px) 760px, 92vw" : "(min-width: 768px) 380px, 46vw"}
                    quality={75}
                    priority={big}
                    className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                    style={{ objectPosition: img.position }}
                  />
                  <span aria-hidden="true" className="mono absolute left-2 top-2 bg-card/90 px-1.5 py-0.5 text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {pad(i + 1)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Lightbox images={images} index={index} title={title} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  );
}
