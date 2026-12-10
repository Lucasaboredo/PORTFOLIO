"use client";

import { Glyphs } from "./Glyphs";
import { useCallback, useEffect, useRef, useState } from "react";

const GLYPHS = "▓▒░/<>_#*+=01";

/**
 * Texto que se "re-decodifica" al pasar el mouse: los caracteres se mezclan
 * un instante y se resuelven de izquierda a derecha. El texto real está siempre
 * en el DOM para lectores de pantalla (la versión animada es aria-hidden).
 */
export function Scramble({ text, className, active }: { text: string; className?: string; active?: boolean }) {
  const [out, setOut] = useState(text);
  const raf = useRef(0);

  const run = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = Math.min(420, 120 + text.length * 22);
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const solved = Math.floor(p * text.length);
      setOut(
        text
          .split("")
          .map((c, i) => (i < solved || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join(""),
      );
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [text]);

  const [prevText, setPrevText] = useState(text);
  if (prevText !== text) {
    setPrevText(text);
    setOut(text);
  }
  useEffect(() => {
    if (active) run();
  }, [active, run]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <span className={className} onPointerEnter={run}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <Glyphs text={text} out={[...out]} />
      </span>
    </span>
  );
}
