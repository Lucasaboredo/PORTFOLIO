"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useScrollTo } from "@/components/animations/SmoothScroll";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn } from "@/lib/utils";
import { MONO_ACCENT, MONO_PIXELS } from "./monogram";

export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Argentina/Buenos_Aires",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="mono text-ink" suppressHydrationWarning>
      {time ?? "--:--"} <span className="text-muted">ART</span>
    </span>
  );
}

export function BackToTop({ label }: { label: string }) {
  const scrollTo = useScrollTo();
  const { play } = useSound();
  return (
    <button
      type="button"
      onClick={() => {
        play("click");
        scrollTo("top");
      }}
      className="group mono flex w-fit items-center gap-1.5 text-muted transition-colors hover:text-ink"
    >
      {label}
      <ArrowUp className="size-3 transition-transform duration-500 group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  );
}

export function NotesButton({ label }: { label: string }) {
  const { openNotes } = useEggs();
  return (
    <button
      type="button"
      onClick={openNotes}
      title={label}
      className="mono grid size-5 place-items-center rounded-full border border-line text-[10px] text-muted transition-colors hover:border-accent hover:text-accent"
    >
      <span aria-hidden="true">?</span>
      <span className="sr-only">{label}</span>
    </button>
  );
}

/**
 * Final del recorrido: al llegar al pie de página se dibuja el monograma
 * y aparece un pequeño agradecimiento (con un sonido de descubrimiento, una sola vez).
 */
export function EndOfJourney({ label, sub }: { label: string; sub: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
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
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (seen) play("discover");
  }, [seen, play]);

  return (
    <div ref={ref} className="wrap flex items-center gap-5 py-10 md:py-14" data-seen={seen}>
      <svg viewBox="-1.5 -2.5 12 12" className="size-14 shrink-0 md:size-16" aria-hidden="true">
        <rect
          x="-1.3"
          y="-2.3"
          width="11.6"
          height="11.6"
          rx="0.5"
          fill="none"
          className="stroke-line-strong"
          strokeWidth="0.2"
          pathLength={1}
          strokeDasharray="1"
          style={{ strokeDashoffset: seen ? 0 : 1, transition: "stroke-dashoffset 1.4s var(--ease-out-expo)" }}
        />
        {/* Los bloques aparecen uno a uno, en orden de trazo. */}
        {[...MONO_PIXELS, MONO_ACCENT].map(([x, y], i) => (
          <rect
            key={`${x}-${y}`}
            x={x + 0.1}
            y={y + 0.1}
            width="0.8"
            height="0.8"
            rx="0.08"
            className={i === MONO_PIXELS.length ? "fill-accent" : "fill-ink"}
            style={{
              opacity: seen ? 1 : 0,
              transform: seen ? undefined : "translateY(-0.6px)",
              transition: "opacity .25s, transform .4s var(--ease-out-expo)",
              transitionDelay: `${0.3 + i * 0.05}s`,
            }}
          />
        ))}
      </svg>
      <div className={cn("transition-all duration-700", seen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")} style={{ transitionDelay: "1.1s" }}>
        <p className="serif text-2xl leading-tight text-ink md:text-3xl">{label}</p>
        <p className="mono mt-1 text-muted">{sub}</p>
      </div>
    </div>
  );
}
