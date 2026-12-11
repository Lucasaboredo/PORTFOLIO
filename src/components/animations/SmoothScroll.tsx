"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/**
 * Smooth scrolling con Lenis, sincronizado con GSAP ScrollTrigger.
 * Se desactiva con prefers-reduced-motion y en punteros táctiles (scroll nativo).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const rafCb = useRef<((time: number) => void) | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false });
    instance.on("scroll", ScrollTrigger.update);
    rafCb.current = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(rafCb.current);
    gsap.ticker.lagSmoothing(0);
    // Sincroniza una instancia externa (Lenis) que solo existe en el cliente.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);

    return () => {
      if (rafCb.current) gsap.ticker.remove(rafCb.current);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

/**
 * Scroll suave a un id (usa Lenis si está activo). Con `instant` salta sin
 * animar: lo usa el menú mobile, que tapa la página mientras se cierra.
 */
export function useScrollTo() {
  const lenis = useLenis();
  return (id: string, { instant = false }: { instant?: boolean } = {}) => {
    const el = id === "top" ? document.body : document.getElementById(id);
    if (!el) return false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis) {
      lenis.scrollTo(id === "top" ? 0 : el, { offset: -72, duration: 1.4, immediate: instant });
      return true;
    }
    const target = () => (id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY - 72);
    if (!instant && !reduce) {
      window.scrollTo({ top: target(), behavior: "smooth" });
      return true;
    }
    // Salto directo, con la forma de dos argumentos (respeta scroll-behavior: auto
    // en todos los navegadores, también Safari de iOS).
    window.scrollTo(0, target());
    // Safari puede devolver la página a donde estaba justo después del salto (al
    // cerrarse el menú). Durante un instante se confirma la posición, salvo que la
    // persona ya esté tocando o desplazando la pantalla.
    let moved = false;
    const stop = () => (moved = true);
    const opts = { passive: true, once: true } as const;
    window.addEventListener("touchstart", stop, opts);
    window.addEventListener("wheel", stop, opts);
    window.addEventListener("keydown", stop, { once: true });
    [80, 250, 600].forEach((ms) =>
      setTimeout(() => {
        const top = target();
        if (!moved && Math.abs(window.scrollY - top) > 4) window.scrollTo(0, top);
      }, ms),
    );
    setTimeout(() => {
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("keydown", stop);
    }, 700);
    return true;
  };
}
