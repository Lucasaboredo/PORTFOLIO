"use client";

import { useEffect, useRef } from "react";

/**
 * Riel de la carrera: un año por tramo, del inicio a la finalización estimada.
 * El tramo recorrido llega hasta hoy (se calcula en el navegador, así no queda
 * congelado en la fecha del build). El hito intermedio se marca en naranja.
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
  const fill = useRef<HTMLSpanElement>(null);
  const today = useRef<HTMLSpanElement>(null);
  const years = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const span = end - start + 1;
  const at = (y: number) => `${((y - start + 0.5) / span) * 100}%`;

  useEffect(() => {
    const now = new Date();
    const t = now.getFullYear() + now.getMonth() / 12;
    const p = Math.min(1, Math.max(0, (t - start) / span));
    if (fill.current) fill.current.style.transform = `scaleX(${p})`;
    if (today.current) {
      today.current.style.left = `${p * 100}%`;
      today.current.style.opacity = p > 0 && p < 1 ? "1" : "0";
    }
  }, [start, span]);

  return (
    <div className="relative pt-7" aria-hidden="true">
      {/* Marca de hoy. */}
      <span ref={today} className="absolute top-0 -translate-x-1/2 opacity-0 transition-opacity duration-500">
        <span className="mono block rounded-full bg-ink px-2 py-0.5 text-[0.7rem] text-paper">{todayLabel}</span>
      </span>
      <div className="relative h-2 rounded-full bg-paper-2">
        <span
          ref={fill}
          className="absolute inset-0 origin-left rounded-full bg-ink transition-transform duration-1000 ease-[var(--ease-out-expo)]"
          style={{ transform: "scaleX(0)" }}
        />
        {years.map((y) => (
          <span
            key={y}
            className={
              y === milestone
                ? "absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-accent"
                : "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-faint"
            }
            style={{ left: at(y) }}
          />
        ))}
      </div>
      <div className="relative mt-2.5 h-4">
        {years.map((y) => (
          <span
            key={y}
            className={`readout absolute -translate-x-1/2 ${y === milestone ? "font-medium text-accent-ink" : "text-muted"}`}
            style={{ left: at(y) }}
          >
            {y}
          </span>
        ))}
      </div>
    </div>
  );
}
