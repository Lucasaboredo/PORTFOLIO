"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScrollTo } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import { L_PATH, S_PATH } from "./lsmark";
import { PaintedLetters } from "./LsPaint";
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
      className="group flex h-11 w-fit items-center gap-2 rounded-full bg-paper-2 px-5 text-[0.95rem] font-medium text-ink transition-colors duration-200 hover:bg-accent hover:text-night active:bg-accent"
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
    <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[1rem] md:gap-y-2.5">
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
    <ul className="space-y-1 text-[1rem] md:space-y-2.5">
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
 * Final del recorrido: al llegar al pie la marca LS se arma (la L sube, la S
 * entra por la diagonal) y el naranja pasa pintando las letras por dentro.
 * Después se puede tocar: la S salta por la diagonal y vuelve con un rebote,
 * el naranja vuelve a pasar y suena un arpegio.
 * Pasando el mouse por cada pieza suena una nota.
 */
export function EndOfJourney({ hint }: { hint: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const [seen, setSeen] = useState(false);
  const [kick, setKick] = useState(0);
  const { play } = useSound();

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
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (seen) play("discover");
  }, [seen, play]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const playAll = () => {
    timers.current.forEach(clearTimeout);
    setKick((k) => k + 1);
    [0, 2, 4, 5, 7].forEach((n, i) => timers.current.push(window.setTimeout(() => play("note", { pitch: note(n) }), i * 80)));
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={playAll}
      data-seen={seen}
      className="group block w-full max-w-[15rem] outline-offset-8 sm:max-w-[26rem]"
    >
      <span className="sr-only">{hint}</span>
      <svg viewBox="-24 -70 780 810" className="block w-full overflow-visible" aria-hidden="true">
        {/* El naranja pasa al armarse (cuando la S ya llegó) y en cada toque. */}
        <g
          onPointerEnter={(e) => e.pointerType === "mouse" && play("note", { pitch: note(0) })}
          className="transition-[translate,opacity] duration-700 ease-[var(--ease-out-expo)] group-active:translate-y-[6px]"
          style={{ opacity: seen ? 1 : 0, translate: seen ? "0 0" : "0 60px" }}
        >
          <PaintedLetters paths={[L_PATH]} state={seen ? "pass" : "rest"} runKey={kick} delay={kick ? 0 : 1} />
        </g>
        <g
          className="transition-[translate,opacity] duration-700 ease-[var(--ease-out-expo)]"
          style={{ opacity: seen ? 1 : 0, translate: seen ? "0 0" : "110px -100px", transitionDelay: seen ? "0.25s" : "0s" }}
        >
          <g
            key={`s-${kick}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && play("note", { pitch: note(4) })}
            className={cn(kick > 0 && "animate-[ls-kick_0.75s_var(--ease-pop)]")}
          >
            <PaintedLetters paths={[S_PATH]} state={seen ? "pass" : "rest"} runKey={kick} delay={kick ? 0 : 1} />
          </g>
        </g>
      </svg>
    </button>
  );
}
