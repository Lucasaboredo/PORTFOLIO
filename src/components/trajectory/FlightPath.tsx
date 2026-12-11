"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Drone } from "@/components/chat/LucaScenes";
import { cn } from "@/lib/utils";

/** Distancia (px) entre el borde superior de un hito y su punto en la línea. */
const STOP_OFFSET = 44;

/**
 * Línea de vuelo de las experiencias: una línea que se dibuja a medida que se
 * scrollea, con un dron en la punta. La punta sigue la línea de lectura (60 %
 * de la pantalla) y cada hito (`data-flight-stop`) se enciende cuando el dron
 * lo pasa. El scroll escribe estilos directo en el DOM (sin estado de React por
 * cuadro) y no cambia cómo se desplaza la página.
 */
export function FlightPath({ children, className }: { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const rider = useRef<HTMLSpanElement>(null);
  const [stops, setStops] = useState<number[]>([]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    let stopYs: number[] = [];

    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const y = Math.min(r.height, Math.max(0, window.innerHeight * 0.6 - r.top));
      if (line.current) line.current.style.transform = `scaleY(${r.height ? y / r.height : 0})`;
      if (rider.current) rider.current.style.transform = `translate(-50%, calc(${y}px - 50%))`;
      el.querySelectorAll<HTMLElement>("[data-flight-dot]").forEach((d, i) => {
        d.toggleAttribute("data-reached", stopYs[i] !== undefined && y >= stopYs[i]);
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // Las posiciones de los hitos cambian al redimensionar o al expandir la lista de cursos.
    const ro = new ResizeObserver(() => {
      const top = el.getBoundingClientRect().top;
      stopYs = [...el.querySelectorAll<HTMLElement>("[data-flight-stop]")].map(
        (s) => Math.round(s.getBoundingClientRect().top - top + STOP_OFFSET),
      );
      setStops(stopYs);
      schedule();
    });
    ro.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={wrap} className={cn("relative pl-8 sm:pl-10", className)}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[11px] w-[1.5px]">
        {/* Ruta completa, tenue y punteada. */}
        <span className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,var(--color-line-strong)_0_3px,transparent_3px_9px)]" />
        {/* Tramo recorrido. */}
        <span ref={line} className="absolute inset-x-[-0.5px] top-0 h-full origin-top bg-ink will-change-transform" style={{ transform: "scaleY(0)" }} />
        {stops.map((y, i) => (
          <span
            key={i}
            data-flight-dot
            className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper transition-[background-color,border-color,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] data-[reached]:scale-125 data-[reached]:border-accent data-[reached]:bg-accent"
            style={{ top: y }}
          />
        ))}
        <span ref={rider} className="absolute left-1/2 top-0 block will-change-transform">
          <span className="drone-fly block">
            <Drone className="w-10 rotate-[6deg] [filter:drop-shadow(0_6px_6px_rgb(0_0_0/0.35))]" />
          </span>
        </span>
      </span>
      {children}
    </div>
  );
}
