"use client";

import { useEffect, useRef, useState, type ElementType } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";

/**
 * Decodificación breve: los caracteres se "resuelven" de izquierda a derecha.
 * - Se renderiza el texto final en el servidor (SEO, LCP, sin JS).
 * - El lector de pantalla recibe siempre el texto real (aria-label).
 * - Con prefers-reduced-motion no se anima.
 */
export function DecodeText({
  text,
  as: Tag = "span",
  className,
  trigger = "view",
  duration = 700,
  delay = 0,
  id,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  trigger?: "view" | "mount";
  duration?: number;
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [out, setOut] = useState(text);
  const played = useRef(false);

  useEffect(() => {
    setOut(text);
    played.current = false;
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let timeout: ReturnType<typeof setTimeout>;
    const run = () => {
      if (played.current) return;
      played.current = true;
      const start = performance.now() + delay;
      const chars = [...text];
      const tick = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration));
        const solved = Math.floor(p * chars.length);
        setOut(
          chars
            .map((c, i) => (i < solved || c === " " || c === "." || c === "," ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
            .join(""),
        );
        if (p < 1) raf = requestAnimationFrame(tick);
        else setOut(text);
      };
      raf = requestAnimationFrame(tick);
    };

    if (trigger === "mount") {
      timeout = setTimeout(run, 0);
      return () => {
        clearTimeout(timeout);
        cancelAnimationFrame(raf);
      };
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, trigger, duration, delay]);

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </Tag>
  );
}
