"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Drone } from "@/components/chat/LucaScenes";
import { cn } from "@/lib/utils";

/** Distancia (px) entre el borde superior de un hito y su punto en la línea. */
const STOP_OFFSET = 44;

/**
 * Línea de vuelo de las experiencias: una línea que se dibuja a medida que se
 * scrollea, con un dron en la punta. El dron y el tramo recorrido son
 * `position: sticky` a la altura de lectura (60 % de la pantalla): los mueve
 * el navegador al desplazarse, así van fluidos también en mobile (scroll con
 * inercia, barra de direcciones que aparece y desaparece). JavaScript solo
 * enciende cada hito (`data-flight-stop`) cuando el dron lo pasa.
 */
export function FlightPath({ children, className }: { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLSpanElement>(null);
  const [stops, setStops] = useState<number[]>([]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    let stopYs: number[] = [];

    const update = () => {
      raf = 0;
      if (!rider.current) return;
      // Dónde quedó el dron (lo ubica el navegador): de ahí sale qué hitos pasó.
      const y = rider.current.getBoundingClientRect().top - el.getBoundingClientRect().top;
      el.querySelectorAll<HTMLElement>("[data-flight-dot]").forEach((d, i) => {
        d.toggleAttribute("data-reached", stopYs[i] !== undefined && y >= stopYs[i] - 1);
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // Las posiciones de los hitos cambian al redimensionar o al expandir la lista.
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
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <div ref={wrap} className={cn("relative pl-8 sm:pl-10", className)}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[11px] w-[1.5px]">
        {/* Ruta completa, tenue y punteada. */}
        <span className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,var(--color-line-strong)_0_3px,transparent_3px_9px)]" />
        {/* Tramo recorrido: cuelga del punto sticky hacia arriba y se recorta en el inicio de la ruta. */}
        <span className="absolute inset-0 [overflow-y:clip]">
          <span className="sticky top-[60svh] block h-0">
            <span className="absolute inset-x-[-0.5px] bottom-0 h-[1000svh] bg-ink" />
          </span>
        </span>
        {stops.map((y, i) => (
          <span
            key={i}
            data-flight-dot
            className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper transition-[background-color,border-color,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] data-[reached]:scale-125 data-[reached]:border-accent data-[reached]:bg-accent"
            style={{ top: y }}
          />
        ))}
        {/* El dron, en el mismo punto sticky (sin recorte, para que no se corte arriba). */}
        <span className="absolute inset-0">
          <span ref={rider} className="sticky top-[60svh] block h-0">
            <span className="absolute left-1/2 top-0 block -translate-x-1/2 -translate-y-1/2">
              <span className="drone-fly block">
                <Drone className="w-10 rotate-[6deg] [filter:drop-shadow(0_6px_6px_rgb(0_0_0/0.35))]" />
              </span>
            </span>
          </span>
        </span>
      </span>
      {children}
    </div>
  );
}
