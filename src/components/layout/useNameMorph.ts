"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const late = (t: number) => t ** 4;

interface Word {
  left: number;
  docTop: number;
  font: number;
  scale: number;
  tx: number;
  ty: number;
}

/**
 * El nombre del póster del inicio se convierte en el logo del header al bajar.
 *  - Mientras el póster está arriba, el nombre está en su lugar y el header
 *    muestra solo el monograma.
 *  - Cuando "LUCA" llega al header, el nombre se queda justo debajo, se
 *    achica y "SABOREDO" se acomoda al lado de "LUCA".
 *  - Ya chico, entra en la barra y queda como el logo. Todo atado al scroll:
 *    al subir se deshace igual.
 * Las líneas del póster llevan `data-name-line` (con su palabra en
 * `data-name-word`) y el logo del header `data-wordmark` con `data-word`.
 * Dentro de la barra se ve una copia (clones) con la misma geometría, porque
 * el header tapa las letras del póster.
 * Devuelve las refs de las copias y si el nombre ya llegó al header.
 */
export function useNameMorph(enabled: boolean) {
  const clones = useRef<(HTMLSpanElement | null)[]>([]);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let geo: { words: Word[]; y0: number; y1: number; stick: number } | null = null;
    let raf = 0;
    let lastLanded: boolean | null = null;

    const lines = () => [...document.querySelectorAll<HTMLElement>("[data-name-line]")];
    const targets = () => [...document.querySelectorAll<HTMLElement>("[data-wordmark] [data-word]")];

    const land = (v: boolean) => {
      if (v === lastLanded) return;
      lastLanded = v;
      setLanded(v);
    };

    const reset = () => {
      lines().forEach((l) => {
        l.style.transform = "";
        l.style.visibility = "";
        const layer = l.parentElement;
        if (layer) {
          layer.style.position = "";
          layer.style.zIndex = "";
        }
      });
      clones.current.forEach((c) => c && (c.style.visibility = "hidden"));
      root.style.removeProperty("--drift");
    };

    function measure() {
      const L = lines();
      const T = targets();
      reset();
      if (L.length !== 2 || T.length !== 2 || !T[0].getBoundingClientRect().width) {
        // Sin póster o sin logo visible (celular): el logo se muestra como siempre.
        geo = null;
        land(true);
        return;
      }
      const y = window.scrollY;
      const words = L.map((line, i): Word => {
        const word = line.querySelector<HTMLElement>("[data-name-word]")!;
        const r = word.getBoundingClientRect();
        const lr = line.getBoundingClientRect();
        const t = T[i].getBoundingClientRect();
        const font = parseFloat(getComputedStyle(word).fontSize);
        const fh = parseFloat(getComputedStyle(T[i]).fontSize);
        line.style.transformOrigin = `${r.left - lr.left}px ${r.top - lr.top}px`;
        const clone = clones.current[i];
        if (clone) clone.style.fontSize = `${font}px`;
        return { left: r.left, docTop: r.top + y, font, scale: fh / font, tx: t.left, ty: t.top };
      });
      const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 64;
      const stick = header + 12;
      const y0 = Math.max(0, words[0].docTop - stick);
      geo = { words, y0, y1: y0 + Math.max(280, window.innerHeight * 0.5), stick };
      apply();
    }

    function apply() {
      raf = 0;
      if (!geo) return;
      const y = window.scrollY;
      const { words, y0, y1, stick } = geo;
      const [a, b] = words;
      const L = lines();

      if (reduce) {
        // Sin movimiento: el logo aparece cuando el nombre ya pasó.
        land(y > b.docTop + b.font * 0.8 - stick);
        return;
      }

      const m = clamp((y - y0) / (y1 - y0));
      const done = y >= y1;
      const pos: { x: number; y: number; s: number }[] = [];
      if (y < y0) {
        pos.push({ x: a.left, y: a.docTop - y, s: 1 }, { x: b.left, y: b.docTop - y, s: 1 });
      } else {
        // 1) Se achica como un bloque, "SABOREDO" debajo de "LUCA".
        // 2) "SABOREDO" se desliza al lado y el nombre sube a la barra.
        const sp = easeOut(clamp(m / 0.6));
        const sa = lerp(1, a.scale, sp);
        const q = easeInOut(clamp((m - 0.45) / 0.55));
        const ax = lerp(a.left, a.tx, easeInOut(m));
        const ay = lerp(stick, a.ty, late(m));
        // Primero se corre a la derecha y después sube, así no pisa a "LUCA".
        const offX = lerp((b.left - a.left) * sa, b.tx - a.tx, easeOut(q));
        const offY = lerp((b.docTop - a.docTop) * sa, b.ty - a.ty, q * q);
        pos.push({ x: ax, y: ay, s: sa }, { x: ax + offX, y: ay + offY, s: lerp(1, b.scale, sp) });
      }

      // Mientras viaja, la profundidad con el mouse se apaga (la copia no la tiene).
      root.style.setProperty("--drift", y > y0 ? "0" : "1");
      words.forEach((w, i) => {
        const p = pos[i];
        const line = L[i];
        const clone = clones.current[i];
        if (line) {
          line.style.transform = y < y0 ? "" : `translate(${p.x - w.left}px, ${p.y - (w.docTop - y)}px) scale(${p.s})`;
          line.style.visibility = done ? "hidden" : "";
          // Mientras viaja pasa por delante de todo (en el celular, la foto viene detrás).
          // Se eleva la capa de profundidad que la envuelve: su translate arma su propio
          // apilamiento, y un z-index en la línea no saldría de ahí.
          const layer = line.parentElement;
          if (layer) {
            layer.style.position = y < y0 ? "" : "relative";
            layer.style.zIndex = y < y0 ? "" : "30";
          }
        }
        if (clone) {
          clone.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
          clone.style.visibility = done ? "hidden" : "visible";
        }
      });
      land(done);
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    let resizeTimer = 0;
    const remeasure = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 80);
    };

    const ro = new ResizeObserver(remeasure);
    document.querySelectorAll("[data-name-word], [data-wordmark]").forEach((el) => ro.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    document.fonts?.ready.then(measure);
    measure();

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.clearTimeout(resizeTimer);
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      reset();
    };
  }, [enabled]);

  // Fuera del inicio no hay viaje: el logo está siempre.
  return { clones, landed: !enabled || landed };
}
