"use client";

import { useEffect, useRef } from "react";
import { useSound } from "@/components/audio/AudioProvider";

/** Escala pentatónica: cada año suena un poco más agudo que el anterior. */
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];

/**
 * Riel de la carrera: un año por tramo, del inicio a la finalización estimada.
 * El tramo recorrido llega hasta hoy (se calcula en el navegador, así no queda
 * congelado en la fecha del build). El hito intermedio se marca en naranja.
 *
 * Al aparecer en pantalla se "carga": la barra avanza hasta hoy con la etiqueta
 * en la punta, y cada año que pasa se enciende con una nota (el hito, con la
 * suya). Con movimiento reducido se muestra directamente el final, sin sonido.
 */
export function EducationRail({
  start,
  end,
  milestone,
  todayLabel,
}: {
  start: number;
  end: number;
  milestone: number;
  todayLabel: string;
}) {
  const { play } = useSound();
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const today = useRef<HTMLSpanElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const years = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const span = end - start + 1;
  const at = (y: number) => `${((y - start + 0.5) / span) * 100}%`;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const now = new Date();
    const t = now.getFullYear() + now.getMonth() / 12;
    const p = Math.min(1, Math.max(0, (t - start) / span));
    const marks = Array.from({ length: span }, (_, i) => (i + 0.5) / span);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const place = (c: number) => {
      if (fill.current) fill.current.style.transform = `scaleX(${c})`;
      if (today.current) today.current.style.left = `${c * 100}%`;
    };
    const light = (i: number, sound: boolean) => {
      const dot = dots.current[i];
      const label = labels.current[i];
      dot?.setAttribute("data-on", "");
      label?.setAttribute("data-on", "");
      if (!sound) return;
      const isMilestone = start + i === milestone;
      dot?.animate([{ scale: "1" }, { scale: isMilestone ? "1.6" : "2.4" }, { scale: "1" }], {
        duration: 420,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      });
      if (isMilestone) play("lang");
      else play("note", { pitch: SCALE[Math.min(i, SCALE.length - 1)] });
    };
    const showToday = (v: boolean) => {
      if (today.current) today.current.style.opacity = v && p > 0 && p < 1 ? "1" : "0";
    };

    if (reduce) {
      place(p);
      showToday(true);
      marks.forEach((m, i) => m <= p && light(i, false));
      return;
    }

    let raf = 0;
    const run = () => {
      // Más larga cuanto más camino hay que recorrer.
      const duration = 500 + 1700 * p;
      const t0 = performance.now();
      let lit = 0;
      showToday(true);
      const step = (time: number) => {
        const u = Math.min(1, (time - t0) / duration);
        const c = p * (1 - (1 - u) ** 2);
        place(c);
        while (lit < marks.length && marks[lit] <= c) light(lit++, true);
        if (u < 1) {
          raf = requestAnimationFrame(step);
          return;
        }
        // Llegó a hoy: la etiqueta se asienta.
        today.current?.animate([{ scale: "1" }, { scale: "1.15" }, { scale: "1" }], { duration: 360, easing: "ease-out" });
        if (p > 0 && p < 1) play("tick");
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [start, span, milestone, play]);

  return (
    <div ref={root} className="relative pt-7" aria-hidden="true">
      {/* Marca de hoy: viaja en la punta de la barra mientras se carga. */}
      <span ref={today} className="absolute left-0 top-0 -translate-x-1/2 opacity-0 transition-opacity duration-300">
        <span className="mono block rounded-full bg-ink px-2 py-0.5 text-[0.7rem] text-paper">{todayLabel}</span>
      </span>
      <div className="relative h-2 rounded-full bg-paper-2">
        <span ref={fill} className="absolute inset-0 origin-left rounded-full bg-ink" style={{ transform: "scaleX(0)" }} />
        {years.map((y, i) => (
          <span
            key={y}
            ref={(node) => {
              dots.current[i] = node;
            }}
            className={
              y === milestone
                ? "absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-accent"
                : "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-faint transition-colors duration-300 data-[on]:bg-paper"
            }
            style={{ left: at(y) }}
          />
        ))}
      </div>
      <div className="relative mt-2.5 h-4">
        {years.map((y, i) => (
          <span
            key={y}
            ref={(node) => {
              labels.current[i] = node;
            }}
            className={`readout absolute -translate-x-1/2 transition-colors duration-300 ${y === milestone ? "font-medium text-accent-ink" : "text-muted data-[on]:text-ink"}`}
            style={{ left: at(y) }}
          >
            {y}
          </span>
        ))}
      </div>
    </div>
  );
}
