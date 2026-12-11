"use client";

import { Glyphs } from "./Glyphs";
import { useEffect, useRef, useState, type ElementType } from "react";
import { useSound } from "@/components/audio/AudioProvider";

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
  const { play } = useSound();
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });

  // Si cambia el texto (p. ej. al cambiar de idioma) se muestra tal cual y puede volver a animarse.
  const [prevText, setPrevText] = useState(text);
  if (prevText !== text) {
    setPrevText(text);
    setOut(text);
  }
  useEffect(() => {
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
      // Al entrar una sección: campana + ráfaga de teclas (solo títulos que se revelan al hacer scroll).
      if (trigger === "view") {
        playRef.current("section", { pitch: 0.85 + (text.length % 5) * 0.07 });
        setTimeout(() => playRef.current("decode"), 60);
      }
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
        if (raf) {
          cancelAnimationFrame(raf);
          setOut(text);
        }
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
      // Si se interrumpe a mitad de la animación, el texto no queda desordenado.
      if (raf) {
        cancelAnimationFrame(raf);
        setOut(text);
      }
    };
  }, [text, trigger, duration, delay]);

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      <span aria-hidden="true">
        <Glyphs text={text} out={[...out]} />
      </span>
    </Tag>
  );
}
