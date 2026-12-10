"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Expand } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { Lightbox } from "@/components/gallery/Lightbox";
import { cn, pad } from "@/lib/utils";
import type { ImageAsset } from "@/types";

export interface FeaturedWorkData {
  id: string;
  name: string;
  sector: string;
  description: string;
  note?: string;
  credit?: string;
  highlights: string[];
  stack: string[];
  link?: { label: string; href: string };
  desktop: ImageAsset[];
  mobile: ImageAsset[];
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Caso destacado de trabajo profesional: navegador + celular sincronizados,
 * con pestañas por pantalla, funcionalidades y stack.
 */
export function FeaturedWork({ work }: { work: FeaturedWorkData }) {
  const t = useTranslations("trajectory");
  const { play } = useSound();
  const [view, setView] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const views = Math.max(work.desktop.length, work.mobile.length);
  const desk = work.desktop[Math.min(view, work.desktop.length - 1)];
  const phone = work.mobile[Math.min(view, work.mobile.length - 1)];
  const gallery = [...work.desktop, ...work.mobile].map((img) => ({ ...img, meta: work.name }));
  const host = work.link?.label ?? "";

  const select = (i: number) => {
    if (i === view) return;
    play("tick", { pitch: 0.9 + i * 0.12 });
    setView(i);
  };

  return (
    <article aria-labelledby={`work-${work.id}`} className="border border-line bg-card">
      <div className="grid gap-10 p-5 md:grid-cols-12 md:gap-8 md:p-8">
        {/* Texto */}
        <div className="flex flex-col md:col-span-5">
          <p className="mono flex items-center gap-2 text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {work.sector}
          </p>
          <h3
            id={`work-${work.id}`}
            className="mt-4 text-[clamp(2rem,4.4vw,3.25rem)] font-medium leading-[0.98] tracking-[-0.04em] text-ink"
          >
            {work.name}
          </h3>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">{work.description}</p>
          {work.note && (
            <p className="serif mt-6 border-l-2 border-accent pl-4 text-[1.3rem] italic leading-snug text-ink">{work.note}</p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
            {work.link && (
              <a
                href={work.link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play("click")}
                className="group inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[14px] text-paper transition-colors hover:bg-accent"
              >
                {t("visit")}
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            )}
            {work.credit && <p className="mono text-muted">{work.credit}</p>}
          </div>
        </div>

        {/* Dispositivos */}
        <div className="md:col-span-7">
          <div className="relative pb-10 pr-[18%] md:pb-12">
            {/* Navegador */}
            <button
              type="button"
              onClick={() => {
                play("gallery");
                setLightbox(view);
              }}
              className="group block w-full overflow-hidden rounded-lg border border-line-strong bg-paper text-left shadow-[var(--shadow-photo)] transition-shadow hover:shadow-[var(--shadow-lift)]"
            >
              <span className="sr-only">{t("openCaptures", { name: work.name })}</span>
              <span className="flex items-center gap-1.5 border-b border-line bg-paper-2 px-3 py-2" aria-hidden="true">
                <span className="size-2 rounded-full bg-line-strong" />
                <span className="size-2 rounded-full bg-line-strong" />
                <span className="size-2 rounded-full bg-line-strong" />
                <span className="mono ml-3 truncate rounded bg-card px-2 py-0.5 text-[10px] text-muted">{host}</span>
                <Expand className="ml-auto size-3.5 text-muted transition-colors group-hover:text-accent" />
              </span>
              <span className="relative block aspect-[16/10] overflow-hidden bg-paper-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {desk && (
                    <motion.span
                      key={desk.src}
                      className="absolute inset-0"
                      initial={{ clipPath: "inset(0 0 0 100%)" }}
                      animate={{ clipPath: "inset(0 0 0 0%)" }}
                      exit={{ opacity: 0.5 }}
                      transition={{ duration: 0.7, ease }}
                    >
                      <Image
                        src={desk.src}
                        alt={desk.alt}
                        fill
                        sizes="(min-width: 768px) 560px, 80vw"
                        quality={80}
                        className="object-cover object-top"
                      />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>

            {/* Celular */}
            {phone && (
              <button
                type="button"
                onClick={() => {
                  play("gallery");
                  setLightbox(work.desktop.length + Math.min(view, work.mobile.length - 1));
                }}
                className="absolute bottom-0 right-0 w-[30%] min-w-24 rotate-[3deg] rounded-[1.4rem] border-[5px] border-ink bg-ink shadow-[var(--shadow-lift)] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:rotate-0 hover:scale-[1.03]"
              >
                <span className="sr-only">{t("openMobile", { name: work.name })}</span>
                <span className="relative block aspect-[390/844] overflow-hidden rounded-[1rem] bg-paper-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={phone.src}
                      className="absolute inset-0"
                      initial={{ y: "8%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, ease, delay: 0.08 }}
                    >
                      <Image src={phone.src} alt={phone.alt} fill sizes="180px" quality={80} className="object-cover object-top" />
                    </motion.span>
                  </AnimatePresence>
                  <span className="absolute left-1/2 top-1.5 h-1.5 w-8 -translate-x-1/2 rounded-full bg-ink" aria-hidden="true" />
                </span>
              </button>
            )}
          </div>

          {views > 1 && (
            <div role="tablist" aria-label={t("views")} className="mt-2 flex flex-wrap gap-1.5">
              {Array.from({ length: views }, (_, i) => {
                const label = work.desktop[i]?.caption ?? work.mobile[i]?.caption ?? pad(i + 1);
                const on = i === view;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => select(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
                    className={cn(
                      "mono rounded-full border px-3 py-1.5 transition-colors",
                      on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-muted hover:text-ink",
                    )}
                  >
                    {pad(i + 1)} {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Funcionalidades + stack */}
      {work.highlights.length > 0 && (
        <div className="border-t border-line">
          <h4 className="sr-only">{t("features")}</h4>
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {work.highlights.map((h, i) => (
              <li key={h} className="flex gap-3 bg-card px-5 py-4 text-[14.5px] leading-snug text-ink-2 md:px-8">
                <span className="mono pt-0.5 text-accent">{pad(i + 1)}</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
      {work.stack.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line px-5 py-5 md:flex-row md:items-center md:gap-6 md:px-8">
          <h4 className="mono shrink-0 text-muted">{t("stack")}</h4>
          <ul className="flex flex-wrap gap-1.5">
            {work.stack.map((x) => (
              <li key={x} className="mono border border-line bg-paper px-2 py-1 text-[10.5px] text-ink">
                {x}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Lightbox images={gallery} index={lightbox} title={work.name} onClose={() => setLightbox(null)} onIndexChange={setLightbox} />
    </article>
  );
}
