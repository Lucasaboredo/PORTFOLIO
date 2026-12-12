"use client";

import { useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { RotateCw } from "lucide-react";
import type { ImageAsset } from "@/types";
import { CHAT_OPEN_EVENT } from "@/lib/chat/shared";
import { SectionLink } from "@/components/layout/NavLink";

/** Enlace externo con sonido de hover/click. */
export function SoundLink({
  children,
  href,
  ...rest
}: { children: ReactNode; href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { play } = useSound();
  const external = /^https?:|\.pdf$/.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onPointerEnter={() => play("hover")}
      onClick={() => play("click")}
      {...rest}
    >
      {children}
    </a>
  );
}

/** Indicador de ubicación con pulso. Al hacer clic, deja un mensaje. */
export function LocationPing({ label, message }: { label: string; message: string }) {
  const { play } = useSound();
  const { toast } = useEggs();
  return (
    <button
      type="button"
      onPointerEnter={() => play("hover")}
      onClick={() => {
        play("tick");
        toast(message);
      }}
      className="tag group transition-colors hover:bg-ink hover:text-paper"
    >
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="ping absolute inset-0 bg-accent" />
        <span className="relative size-1.5 bg-accent" />
      </span>
      <span>{label}</span>
    </button>
  );
}

/* ------------------------------ Póster naranja ----------------------------- */

/**
 * Ajusta el nombre del póster: cada línea ocupa todo el ancho y, en
 * escritorio, si el póster no entra en la primera pantalla, las dos se
 * achican en la misma proporción (quedan centradas, del mismo ancho).
 */
function usePosterName() {
  const h1 = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLSpanElement>(null);
  const last = useRef<HTMLSpanElement>(null);
  const after = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const a = first.current;
    const b = last.current;
    const box = h1.current;
    if (!a || !b || !box) return;
    const fit = () => {
      a.style.fontSize = b.style.fontSize = "100px";
      const wa = a.getBoundingClientRect().width;
      const wb = b.getBoundingClientRect().width;
      if (!wa || !wb) return;
      let fa = (100 * box.clientWidth) / wa;
      let fb = (100 * box.clientWidth) / wb;
      if (window.matchMedia("(min-width: 64rem)").matches) {
        const top = box.getBoundingClientRect().top + window.scrollY;
        const below = after.current?.offsetHeight ?? 0;
        const room = window.innerHeight - top - below - 88;
        const k = Math.max(0.55, Math.min(1, room / (0.82 * (fa + fb))));
        fa *= k;
        fb *= k;
      }
      a.style.fontSize = `${fa}px`;
      b.style.fontSize = `${fb}px`;
    };
    // El CSS (.poster-name en globals.css) ya dibuja este tamaño desde el primer
    // cuadro; acá solo se afina el último píxel con la medida real.
    fit();
    void document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  return { h1, first, last, after };
}

export interface PosterSticker {
  key: string;
  anchor: string;
  rank: { n: string; s: string };
  label: string;
  event: string;
}

const STICKER_TILT = ["-rotate-6", "rotate-3", "rotate-2", "-rotate-3"];

/**
 * Presentación como póster: fondo naranja, el nombre enorme en claro
 * ("LUCA" detrás de la foto, el apellido por delante), la foto a color como
 * una copia impresa inclinada y los puestos reales como stickers pegados.
 * Con el mouse, las capas se separan en profundidad. La foto se da vuelta al
 * tocarla y del otro lado saluda Luca ilustrado (tal cual), con acceso al chat.
 */
export function IntroPoster({
  greeting,
  first,
  last,
  tags,
  photo,
  flipLabel,
  askLabel,
  stickers,
  recordTitle,
  children,
}: {
  greeting: string;
  first: string;
  last: string;
  tags: ReactNode;
  photo: ImageAsset;
  flipLabel: string;
  askLabel: string;
  stickers: PosterSticker[];
  recordTitle: string;
  children: ReactNode;
}) {
  const { play } = useSound();
  const root = useRef<HTMLDivElement>(null);
  const { h1: nameBox, first: firstLine, last: lastLine, after: belowName } = usePosterName();
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState(false);

  // Profundidad: el puntero corre las capas en sentidos opuestos (solo con mouse).
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onLeave = () => {
    root.current?.style.setProperty("--mx", "0");
    root.current?.style.setProperty("--my", "0");
  };
  // --drift se apaga mientras el nombre viaja al header (ver useNameMorph).
  const layer = (x: number, y: number) => ({
    translate: `calc(var(--mx, 0) * var(--drift, 1) * ${x}px) calc(var(--my, 0) * var(--drift, 1) * ${y}px)`,
  });
  const DRIFT = "transition-[translate,rotate] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none";

  const flip = () => {
    play(flipped ? "click" : "open");
    setSeen(true);
    setFlipped((v) => !v);
  };

  const card = (
    <div className={`relative [perspective:1400px] ${DRIFT}`} style={{ ...layer(16, 12), rotate: "calc(-4deg + var(--mx, 0) * 2deg)" }}>
      <div
        className={`relative aspect-[4/5] transition-transform duration-700 ease-[var(--ease-pop)] [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
      >
        {/* Frente: la foto, con borde claro como una copia impresa. */}
        <button
          type="button"
          onClick={flip}
          aria-pressed={flipped}
          aria-label={flipLabel}
          tabIndex={flipped ? -1 : 0}
          className="absolute inset-0 rounded-[18px] bg-night-ink p-2.5 shadow-[0_30px_60px_-20px_rgb(17_18_20/0.55)] [backface-visibility:hidden] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-night active:scale-[0.99]"
        >
          <span className="relative block size-full overflow-hidden rounded-[10px]">
            <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 64rem) 400px, 75vw" quality={90} className="object-cover" style={{ objectPosition: photo.position }} />
          </span>
          <span aria-hidden="true" className="absolute bottom-5 right-5 grid size-10 place-items-center rounded-full bg-night-ink/90 text-night shadow-[var(--shadow-photo)]">
            <RotateCw className="size-4" />
          </span>
        </button>

        {/* Dorso: Luca ilustrado saludando, tal cual, sobre naranja. */}
        <div
          aria-hidden={!flipped}
          className="absolute inset-0 rounded-[18px] bg-night-ink p-2.5 shadow-[0_30px_60px_-20px_rgb(17_18_20/0.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <span className="relative block size-full overflow-hidden rounded-[10px] bg-signal">
            {(flipped || seen) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/images/ask-luca/greeting-wave.webp" alt="" className="pointer-events-none absolute inset-0 size-full object-contain object-bottom" />
            )}
          </span>
          <button type="button" onClick={flip} tabIndex={flipped ? 0 : -1} aria-label={flipLabel} className="absolute inset-0 rounded-[18px]" />
          <button
            type="button"
            tabIndex={flipped ? 0 : -1}
            onClick={() => {
              play("open");
              window.dispatchEvent(new Event(CHAT_OPEN_EVENT));
            }}
            className="absolute left-5 top-5 flex h-10 items-center rounded-full bg-night px-4 text-[0.9rem] font-medium text-night-ink transition-colors hover:bg-night-ink hover:text-night"
          >
            {askLabel}
          </button>
        </div>
      </div>
    </div>
  );

  const stickerList = (
    <ol className="grid grid-cols-2 gap-3">
      {stickers.map((s, i) => (
        <li key={s.key} className="min-w-0">
          <SectionLink
            id={s.anchor}
            onPointerEnter={() => play("tick", { pitch: 0.9 + i * 0.1 })}
            className={`flex h-full items-start gap-3 rounded-[16px] bg-night p-3.5 text-night-ink shadow-[0_14px_30px_-14px_rgb(17_18_20/0.6)] transition-[rotate,scale] duration-300 ease-[var(--ease-pop)] hover:rotate-0 hover:scale-[1.04] focus-visible:rotate-0 ${STICKER_TILT[i % 4]}`}
          >
            <span className="display-wide shrink-0 text-[2.1rem] leading-none text-signal">
              {s.rank.n}
              <span className="align-top text-[0.45em]">{s.rank.s}</span>
            </span>
            <span className="min-w-0">
              <span className="block text-[0.88rem] font-semibold leading-tight [text-wrap:balance]">{s.label}</span>
              <span className="mt-1 block text-[0.78rem] leading-tight text-night-ink/65">{s.event}</span>
            </span>
          </SectionLink>
        </li>
      ))}
    </ol>
  );

  return (
    <div ref={root} onPointerMove={onMove} onPointerLeave={onLeave} className="wrap relative">
      <div className="anim-rise flex flex-wrap items-center justify-between gap-3" style={{ animationDelay: "0.05s" }}>
        <p className="text-[1.15rem] font-semibold tracking-[-0.01em] text-ink md:text-[1.35rem]">{greeting}</p>
        <div className="flex flex-wrap items-center gap-2">{tags}</div>
      </div>

      {/* El nombre: cada línea ocupa todo el ancho. */}
      <h1 ref={nameBox} id="intro-title" className="poster-name relative mt-3 text-center md:mt-4">
        <span className="sr-only">{`${greeting} ${first} ${last}`}</span>
        <span aria-hidden="true" className={`block ${DRIFT}`} style={layer(-10, -6)}>
          <span data-name-line className="block">
            <span ref={firstLine} data-name-word className="poster-first anim-rise display-wide inline-block whitespace-nowrap uppercase leading-[0.8] text-night-ink">
              {first}
            </span>
          </span>
        </span>
        {/* El apellido va por delante de la foto (en escritorio, la foto se mete entre las dos líneas). */}
        <span aria-hidden="true" className={`relative z-20 mt-[0.04em] block ${DRIFT}`} style={layer(-18, -10)}>
          <span data-name-line className="block">
            <span ref={lastLine} data-name-word className="poster-last anim-rise display-wide inline-block whitespace-nowrap uppercase leading-[0.8] text-night-ink" style={{ animationDelay: "0.1s" }}>
              {last}
            </span>
          </span>
        </span>
      </h1>

      {/* Escritorio: la foto, entre las dos líneas del nombre. */}
      <div className="anim-develop pointer-events-none absolute left-1/2 top-[14%] z-10 hidden w-[min(25rem,30%)] -translate-x-1/2 lg:block">
        <div className="pointer-events-auto">{card}</div>
      </div>

      {/* Celular y tablet: la foto debajo del nombre. */}
      <div className="anim-develop relative z-10 mx-auto mt-8 w-[72%] max-w-[22rem] lg:hidden">{card}</div>

      <div ref={belowName} className="relative z-30 mt-10 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_min(25rem,30%)_minmax(0,1fr)] lg:gap-8">
        <div className="anim-rise min-w-0" style={{ animationDelay: "0.22s" }}>
          {children}
        </div>
        <div aria-hidden="true" className="hidden lg:block" />
        {stickers.length > 0 && (
          <div className="anim-rise min-w-0 lg:self-end" style={{ animationDelay: "0.32s" }}>
            <h2 className="sr-only">{recordTitle}</h2>
            {stickerList}
          </div>
        )}
      </div>
    </div>
  );
}
