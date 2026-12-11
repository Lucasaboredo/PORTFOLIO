"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Expand } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { Lightbox } from "@/components/gallery/Lightbox";
import { cn } from "@/lib/utils";
import { PhoneFrame } from "@/components/ui/PhoneFrame";
import type { ImageAsset } from "@/types";
import { ExternalButton, type ExternalButtonData } from "@/components/ui/ExternalButton";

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
  /** Publicación de LinkedIn, repositorio público… (botones secundarios). */
  extra?: ExternalButtonData[];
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
    <article aria-labelledby={`work-${work.id}`} className="rounded-[28px] bg-card p-5 shadow-[var(--shadow-photo)] sm:p-8 lg:p-10">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
        {/* Texto */}
        <div className="flex min-w-0 flex-col lg:col-span-5">
          <p className="mono text-accent-ink">{work.sector}</p>
          <h3 id={`work-${work.id}`} className="display mt-3 text-[clamp(2.4rem,5vw,4rem)] text-ink">
            {work.name}
          </h3>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2 [text-wrap:pretty]">{work.description}</p>
          {work.note && <p className="mt-6 rounded-[18px] bg-highlight px-5 py-4 text-[1.02rem] leading-snug text-ink">{work.note}</p>}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">
            {work.link && (
              <a
                href={work.link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play("click")}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.95rem] font-medium text-paper transition-colors duration-200 hover:bg-accent hover:text-night"
              >
                {t("visit")}
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            )}
            {work.extra?.map((x) => <ExternalButton key={x.href} link={x} />)}
          </div>
          {work.credit && <p className="mono mt-4 text-muted">{work.credit}</p>}
        </div>

        {/* Dispositivos: la captura de escritorio y el celular al frente. */}
        <div className="min-w-0 lg:col-span-7">
          <div className="relative pb-6 pr-[20%] sm:pb-10">
            <button
              type="button"
              onClick={() => {
                play("gallery");
                setLightbox(view);
              }}
              className="group relative block w-full overflow-hidden rounded-[18px] bg-paper-2 text-left shadow-[var(--shadow-lift)] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1"
            >
              <span className="sr-only">{t("openCaptures", { name: work.name })}</span>
              <span className="relative block aspect-[16/10] overflow-hidden">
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
                      <Image src={desk.src} alt={desk.alt} fill sizes="(min-width: 1024px) 620px, 90vw" quality={80} className="object-cover object-top" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/90 text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100" aria-hidden="true">
                <Expand className="size-4" />
              </span>
            </button>
            {host && <p className="readout mt-3 text-muted">{host}</p>}

            {phone && (
              <button
                type="button"
                onClick={() => {
                  play("gallery");
                  setLightbox(work.desktop.length + Math.min(view, work.mobile.length - 1));
                }}
                className="absolute -bottom-2 right-0 w-[27%] min-w-[6.5rem] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1.5"
              >
                <span className="sr-only">{t("openMobile", { name: work.name })}</span>
                <PhoneFrame>
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={phone.src}
                      className="absolute inset-0"
                      initial={{ y: "8%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, ease, delay: 0.08 }}
                    >
                      <Image src={phone.src} alt={phone.alt} fill sizes="200px" quality={80} className="object-cover object-top" />
                    </motion.span>
                  </AnimatePresence>
                </PhoneFrame>
              </button>
            )}
          </div>

          {views > 1 && (
            <div role="tablist" aria-label={t("views")} className="mt-4 flex flex-wrap gap-1.5">
              {Array.from({ length: views }, (_, i) => {
                const label = work.desktop[i]?.caption ?? work.mobile[i]?.caption ?? t("views");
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
                      "h-9 rounded-full px-4 text-[0.875rem] font-medium transition-colors duration-200",
                      on ? "bg-ink text-paper" : "bg-paper-2 text-ink-2 hover:text-ink",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Funcionalidades */}
      {work.highlights.length > 0 && (
        <div className="mt-12">
          <h4 className="mb-4 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("features")}</h4>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {work.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[0.95rem] leading-snug text-ink-2">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2.5} aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}
      {work.stack.length > 0 && (
        <div className="mt-10 flex flex-col gap-3 rounded-[20px] bg-paper-2 p-4 sm:p-5 md:flex-row md:items-center md:gap-6">
          <h4 className="shrink-0 text-[0.95rem] font-semibold text-ink">{t("stack")}</h4>
          <ul className="flex flex-wrap gap-1.5">
            {work.stack.map((x) => (
              <li key={x} className="rounded-full bg-card px-3 py-1 text-[0.8125rem] font-medium text-ink-2">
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
