"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSound } from "@/components/audio/AudioProvider";
import { Lightbox } from "@/components/gallery/Lightbox";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { cn } from "@/lib/utils";
import { Scramble } from "@/components/animations/Scramble";
import { FlightPath } from "@/components/trajectory/FlightPath";
import type { ExperienceCardData } from "./types";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * 01 — Experiencias. Cada experiencia es una fila: ficha compacta a la izquierda
 * y una tira horizontal de 2–4 fotos reales a la derecha. Las secundarias
 * quedan detrás de «Más experiencias».
 */
export function ExperienceReel({ main, more }: { main: ExperienceCardData[]; more: ExperienceCardData[] }) {
  const t = useTranslations("experiences");
  const { play } = useSound();
  const [showMore, setShowMore] = useState(false);

  return (
    <FlightPath>
      <ol>
        {main.map((exp) => (
          <ExperienceRow key={exp.id} exp={exp} />
        ))}
      </ol>

      {more.length > 0 && (
        <>
          <AnimatePresence initial={false}>
            {showMore && (
              <motion.ol
                id="more-experiences"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease }}
                className="overflow-hidden"
              >
                {more.map((exp) => (
                  <ExperienceRow key={exp.id} exp={exp} />
                ))}
              </motion.ol>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-expanded={showMore}
            aria-controls="more-experiences"
            onPointerEnter={() => play("hover")}
            onClick={() => {
              play(showMore ? "click" : "open");
              setShowMore((v) => !v);
            }}
            className="group mt-8 flex h-11 items-center gap-3 rounded-full border border-line-strong px-5 text-[0.95rem] font-medium text-ink transition-[background-color,color,border-color] duration-200 hover:border-accent hover:bg-accent hover:text-night"
          >
            <Plus className={cn("size-3.5 transition-transform duration-300", showMore && "rotate-45")} aria-hidden="true" />
            {showMore ? t("less") : t("more")}
            <span className="opacity-60">({more.length})</span>
          </button>
        </>
      )}
    </FlightPath>
  );
}

function ExperienceRow({ exp }: { exp: ExperienceCardData }) {
  const t = useTranslations("experiences");
  const { play } = useSound();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const top = exp.recognitions[0];

  return (
    <li data-flight-stop className="group/row grid grid-cols-1 gap-6 py-10 first:pt-2 md:py-14 lg:grid-cols-12 lg:gap-8" aria-labelledby={`exp-${exp.id}`} data-luca-scene={exp.id}>
      {/* Ficha */}
      <div className="flex min-w-0 flex-col lg:col-span-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
          <span className="readout">{exp.date}</span>
          <span className="mono">{exp.location}</span>
        </div>

        {top?.rank && (
          <p className="display-wide mt-5 text-[clamp(4.5rem,9vw,7.5rem)] text-accent" aria-hidden="true">
            {top.rank.n}
            <span className="align-top text-[0.38em]">{top.rank.s}</span>
          </p>
        )}

        <h3 id={`exp-${exp.id}`} className="display mt-4 scroll-mt-28 text-[clamp(1.85rem,7.4vw,2.75rem)] text-ink [font-variation-settings:'wdth'_100] [text-wrap:balance] md:text-[2.75rem] lg:text-[clamp(1.85rem,2.9vw,2.75rem)]">
          {exp.hasPage ? (
            <Link
              href={{ pathname: "/experiencias/[slug]", params: { slug: exp.slug } }}
              onPointerEnter={() => play("hover")}
              onClick={() => play("click")}
              className="group/title inline outline-none transition-colors hover:text-ink-2"
            >
              <Scramble text={exp.shortTitle} />
              <span
                aria-hidden="true"
                className="ml-2 inline-block -translate-x-2 text-accent opacity-0 transition-[opacity,transform] duration-300 ease-[var(--ease-out-expo)] group-hover/title:translate-x-0 group-hover/title:opacity-100 group-focus-visible/title:opacity-100"
              >
                ↗
              </span>
            </Link>
          ) : (
            exp.shortTitle
          )}
        </h3>
        {exp.project && (
          <p className="mt-2 text-[15px] text-ink-2">
            {t("project")} <span className="font-medium text-ink">{exp.project}</span>
            {exp.team && <span className="block text-muted">{exp.team}</span>}
          </p>
        )}

        {exp.recognitions.length > 0 && (
          <ul className="mt-5 space-y-3 border-l-2 border-accent pl-4">
            {exp.recognitions.map((r) => (
              <li key={r.title} className="flex items-baseline gap-3">
                <span className="leading-tight">
                  <span className="block text-[0.95rem] font-medium text-ink">{r.title}</span>
                  {(r.figure || r.detail) && (
                    <span className="readout mt-1 block text-muted">
                      {r.figure ?? r.detail}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
          {exp.links.map((link) => (
            <ExternalButton key={link.href} link={link} />
          ))}
          {exp.hasPage && (
            <Link
              href={{ pathname: "/experiencias/[slug]", params: { slug: exp.slug } }}
              onPointerEnter={() => play("hover")}
              onClick={() => play("click")}
              className="group/more inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[0.9rem] font-medium text-paper transition-colors duration-200 hover:bg-accent hover:text-night"
            >
              <span>{t("detail")}</span>
              <ArrowRight className="size-3.5 transition-transform group-hover/more:translate-x-0.5" aria-hidden="true" />
            </Link>
          )}
        </div>
        {top?.kind === "vote" && <span className="sr-only">{t("publicVote")}</span>}
      </div>

      {/* Tira fotográfica */}
      <div className="min-w-0 lg:col-span-8">
        <PhotoStrip
          exp={exp}
          onOpen={(i) => {
            play("gallery");
            setLightbox(i);
          }}
        />
      </div>

      <Lightbox images={exp.photos} index={lightbox} onClose={() => setLightbox(null)} onIndexChange={setLightbox} title={exp.title} />
    </li>
  );
}

/**
 * Tira de 2–4 fotos con anchos según su proporción. Reaccionan al cursor:
 * cada una se desplaza un poco distinto (profundidad) y una etiqueta mono
 * acompaña al puntero con el número de foto.
 */
function PhotoStrip({ exp, onOpen }: { exp: ExperienceCardData; onOpen: (i: number) => void }) {
  const t = useTranslations("experiences");
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const cx = useSpring(mx, { stiffness: 500, damping: 40, mass: 0.4 });
  const cy = useSpring(my, { stiffness: 500, damping: 40, mass: 0.4 });
  const shift = useMotionValue(0);
  const shiftS = useSpring(shift, { stiffness: 120, damping: 20 });
  const photos = exp.photos.slice(0, 4);
  if (photos.length === 0) return null;

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        cx.jump(e.clientX - r.left);
        cy.jump(e.clientY - r.top);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
        shift.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      }}
      onPointerLeave={() => {
        setHover(null);
        shift.set(0);
      }}
    >
      {/* En celulares es una tira deslizable con snap (no bloquea el scroll vertical); en desktop, una composición fija. */}
      <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 md:mx-0 md:gap-2.5 md:overflow-visible md:px-0">
        {photos.map((p, i) => (
          <StripPhoto
            key={p.src}
            photo={p}
            i={i}
            shift={shiftS}
            hover={hover}
            setHover={setHover}
            label={t("openGallery", { title: exp.title, n: exp.photos.length })}
            onOpen={onOpen}
          />
        ))}
      </ul>

      {/* Etiqueta que sigue al cursor (solo mouse). */}
      <motion.span
        aria-hidden="true"
        className="mono pointer-events-none absolute left-0 top-0 z-10 hidden whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-night transition-opacity duration-200 md:block"
        style={{ x: cx, y: cy, opacity: hover === null ? 0 : 1, translateX: 14, translateY: 14 }}
      >
        {t("cursor")}
      </motion.span>
    </div>
  );
}

function StripPhoto({
  photo: p,
  i,
  shift,
  hover,
  setHover,
  label,
  onOpen,
}: {
  photo: ExperienceCardData["photos"][number];
  i: number;
  shift: MotionValue<number>;
  hover: number | null;
  setHover: (i: number | null) => void;
  label: string;
  onOpen: (i: number) => void;
}) {
  const { play } = useSound();
  const ratio = p.width / p.height;
  const depth = (i % 2 === 0 ? 1 : -1) * (3 + i * 1.5);
  const x = useTransform(shift, (s) => s * depth);

  return (
    <li className="shrink-0 snap-start md:min-w-0 md:shrink" style={{ flexGrow: Math.max(ratio, 0.95), flexBasis: 0 }}>
      <motion.button
        type="button"
        onClick={() => onOpen(i)}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          setHover(i);
          play("photo", { pitch: 0.9 + i * 0.1 });
        }}
        onFocus={() => setHover(i)}
        onBlur={() => setHover(null)}
        style={{ x }}
        className={cn(
          "relative block h-[clamp(14rem,64vw,18rem)] overflow-hidden rounded-[14px] bg-paper-2 transition-[filter,opacity,scale] duration-300 active:scale-[0.98] md:h-[19rem] md:w-full md:cursor-zoom-in lg:h-[23rem]",
          hover !== null && hover !== i && "opacity-60 grayscale",
        )}
        aria-label={i === 0 ? label : undefined}
      >
        <span className="relative block h-full max-w-[82vw] md:w-full md:max-w-none" style={{ aspectRatio: ratio }}>
          <Image
            src={p.src}
            alt={p.alt}
            fill
            sizes="(min-width: 1024px) 420px, (min-width: 768px) 300px, 70vw"
            quality={72}
            className={cn("object-cover transition-transform duration-700 ease-[var(--ease-out-expo)]", hover === i && "scale-[1.04]")}
            style={{ objectPosition: p.position }}
          />
        </span>
      </motion.button>
    </li>
  );
}
