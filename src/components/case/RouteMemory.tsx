"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { useLenis } from "@/components/animations/SmoothScroll";

const HOME_SCROLL_KEY = "ls:home-scroll";
const RESTORE_KEY = "ls:restore";

const read = (k: string) => {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, v);
  } catch {}
};

/** Lo llama «Volver»: la home restaura la posición donde estaba el visitante. */
export function requestHomeRestore() {
  if (read(HOME_SCROLL_KEY) !== null) write(RESTORE_KEY, "1");
}

/**
 * Memoria de la home: guarda (en la sesión) hasta dónde se leyó, para que al
 * volver desde un proyecto o una experiencia se retome en el mismo lugar,
 * aunque se hayan recorrido varias páginas de detalle en el medio. Si no hay
 * posición guardada y la URL trae un ancla (#proyectos), baja a esa sección.
 */
export function RouteMemory() {
  const pathname = usePathname();
  const locale = useLocale();
  const lenis = useLenis();
  const home = getPathname({ href: "/", locale });
  const onHome = pathname === home;

  // Guarda la posición mientras se recorre la home.
  useEffect(() => {
    if (!onHome) return;
    let raf = 0;
    const save = () => {
      raf = 0;
      if (window.location.pathname === home) write(HOME_SCROLL_KEY, String(Math.round(window.scrollY)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(save);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onHome, home]);

  // Al llegar a la home: restaurar la posición o ir al ancla.
  useEffect(() => {
    if (!onHome) return;
    // La marca se borra al terminar (no al leerla: en desarrollo el efecto corre dos veces).
    const restore = read(RESTORE_KEY) === "1";
    const saved = Number(read(HOME_SCROLL_KEY));
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!restore && !hash) return;
    if (!restore) write(RESTORE_KEY, null);
    let moved = false;
    const stop = () => {
      moved = true;
    };
    const go = () => {
      if (moved) return;
      let top: number | null = null;
      if (restore && Number.isFinite(saved)) top = saved;
      else {
        const el = hash ? document.getElementById(hash) : null;
        if (el) top = el.getBoundingClientRect().top + window.scrollY - 72;
      }
      if (top === null) return;
      if (lenis) {
        // Lenis guarda la altura de la página anterior: se recalcula antes de mover.
        lenis.resize();
        lenis.scrollTo(top, { immediate: true, force: true });
      } else window.scrollTo({ top, behavior: "instant" });
    };
    // Varias pasadas mientras la página termina de cargar (imágenes, fuentes),
    // salvo que el visitante ya haya empezado a moverse.
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    const raf = requestAnimationFrame(go);
    const timers = [150, 400, 900].map((ms) => window.setTimeout(go, ms));
    timers.push(window.setTimeout(() => write(RESTORE_KEY, null), 950));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
    // Solo al entrar a la home.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onHome]);

  return null;
}
