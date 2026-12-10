"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScrollTo } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import { MONO_ACCENT, MONO_PIXELS } from "./monogram";
import { SectionLink } from "./NavLink";

/** Escala pentatónica (dos octavas) para que cualquier recorrido suene bien. */
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3];
const note = (i: number) => SCALE[i % SCALE.length];

export function LocalTime({ label }: { label: string }) {
  const [time, setTime] = useState<[string, string] | null>(null);
  const { play } = useSound();
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Argentina/Buenos_Aires",
      hour12: false,
    });
    const tick = () => {
      const [h, m] = fmt.format(new Date()).split(":");
      setTime([h, m]);
    };
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="mono text-ink" onPointerEnter={() => play("tick", { pitch: 0.8 })} suppressHydrationWarning>
      <span className="sr-only">{label} </span>
      {time ? time[0] : "--"}
      <span className="animate-[blink_1s_steps(1)_infinite]" aria-hidden="true">
        :
      </span>
      {time ? time[1] : "--"} <span className="text-muted">ART</span>
    </span>
  );
}

export function BackToTop({ label }: { label: string }) {
  const scrollTo = useScrollTo();
  const { play } = useSound();
  return (
    <button
      type="button"
      onPointerEnter={() => play("hover")}
      onClick={() => {
        play("enable");
        scrollTo("top");
      }}
      className="group mono flex h-10 w-fit items-center gap-2 bg-paper-2 px-3 text-ink transition-colors hover:bg-ink hover:text-paper active:bg-ink active:text-paper md:h-8"
    >
      {label}
      <ArrowUp className="size-3 transition-transform duration-500 group-hover:-translate-y-1" aria-hidden="true" />
    </button>
  );
}

/** Índice de secciones: cada enlace es una nota de la escala, de arriba hacia abajo. */
export function FooterNav({ items }: { items: { id: string; label: string }[] }) {
  const { play } = useSound();
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5 text-[15px] md:gap-y-2">
      {items.map((item, i) => (
        <li key={item.id}>
          <SectionLink
            id={item.id}
            onPointerEnter={() => play("note", { pitch: note(i) })}
            onNavigate={() => play("click")}
            className="group inline-flex items-center py-1.5 text-ink md:py-0"
          >
            <span
              aria-hidden="true"
              className="h-px w-0 bg-accent transition-all duration-300 ease-[var(--ease-out-expo)] group-hover:mr-2 group-hover:w-4"
            />
            <span className="transition-colors group-hover:text-accent">{item.label}</span>
          </SectionLink>
        </li>
      ))}
    </ul>
  );
}

export function FooterExternal({ items }: { items: { label: string; href: string; handle: string }[] }) {
  const { play } = useSound();
  return (
    <ul className="space-y-0.5 text-[15px] md:space-y-2">
      {items.map((item, i) => (
        <li key={item.href}>
          <a
            href={item.href}
            target={item.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            onPointerEnter={() => play("note", { pitch: note(i + 5) })}
            onClick={() => play("click")}
            className="group inline-flex items-center gap-1.5 py-1.5 text-ink md:py-0"
          >
            <span className="link-u-on">{item.label}</span>
            <ArrowUpRight
              className="size-3.5 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Final del recorrido: al llegar al pie de página el monograma se dibuja
 * bloque por bloque. Después se puede "tocar": cada bloque es una nota.
 * Pasando el mouse suena como un pequeño instrumento; con clic (o Enter)
 * se reproduce el trazo completo.
 */
export function EndOfJourney({ label, sub, hint }: { label: string; sub: string; hint: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const cells = useRef<(SVGRectElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const [seen, setSeen] = useState(false);
  const { play } = useSound();
  const all = [...MONO_PIXELS, MONO_ACCENT];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (seen) play("discover");
  }, [seen, play]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const light = (i: number) => {
    const c = cells.current[i];
    if (!c) return;
    c.dataset.lit = "true";
    timers.current.push(window.setTimeout(() => delete c.dataset.lit, 260));
  };

  const strike = (i: number) => {
    play("note", { pitch: note(i) });
    light(i);
  };

  const playAll = () => {
    timers.current.forEach(clearTimeout);
    all.forEach((_, i) => timers.current.push(window.setTimeout(() => strike(i), i * 70)));
  };

  return (
    <div ref={ref} className="wrap flex flex-col gap-6 py-12 sm:flex-row sm:items-center md:py-16" data-seen={seen}>
      <button
        type="button"
        onClick={playAll}
        className="group shrink-0 outline-offset-4"
      >
        <span className="sr-only">{hint}</span>
        <svg viewBox="-1.5 -2.5 12 12" className="size-24 md:size-28" aria-hidden="true">
          <rect
            x="-1.3"
            y="-2.3"
            width="11.6"
            height="11.6"
            className="fill-paper-2 transition-colors group-hover:fill-highlight"
          />
          {all.map(([x, y], i) => (
            <g key={`${x}-${y}`} onPointerEnter={() => strike(i)}>
              {/* Área de contacto de la celda completa, para que sea fácil de "tocar". */}
              <rect x={x} y={y} width="1" height="1" fill="transparent" />
              <rect
                ref={(el) => {
                  cells.current[i] = el;
                }}
                x={x + 0.1}
                y={y + 0.1}
                width="0.8"
                height="0.8"
                rx="0.08"
                className={cn(
                  "origin-center [transform-box:fill-box] data-[lit]:scale-125 data-[lit]:fill-accent",
                  i === MONO_PIXELS.length ? "fill-accent" : "fill-ink",
                )}
                style={{
                  opacity: seen ? 1 : 0,
                  translate: seen ? undefined : "0 -0.6px",
                  transition: "opacity .25s, translate .4s var(--ease-out-expo), scale .2s var(--ease-snap), fill .2s",
                  transitionDelay: seen ? `${0.3 + i * 0.05}s, ${0.3 + i * 0.05}s, 0s, 0s` : undefined,
                }}
              />
            </g>
          ))}
        </svg>
      </button>
      <div className={cn("transition-all duration-700", seen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")} style={{ transitionDelay: "1.1s" }}>
        <p className="display text-[clamp(1.8rem,3.6vw,2.8rem)] text-ink">{label}</p>
        <p className="mono mt-1 text-muted">{sub}</p>
        <p aria-hidden="true" className="mono mt-4 flex items-center gap-2 text-faint">
          <span className="inline-block size-1.5 bg-accent" aria-hidden="true" />
          {hint}
        </p>
      </div>
    </div>
  );
}
