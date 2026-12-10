"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";

/**
 * Sistema de sonido del portfolio.
 * ------------------------------------------------------------------
 * - Todo se sintetiza con Web Audio API: no se descarga ningún archivo.
 * - Activo por defecto; se puede silenciar (botón del header o tecla M) y la
 *   preferencia se guarda en el navegador.
 * - Los navegadores (Safari iOS, Chrome Android) solo permiten sonar después de
 *   un gesto: el contexto se crea y se reanuda en cada toque, clic o tecla hasta
 *   que queda activo, y se vuelve a reanudar al regresar a la pestaña.
 * - En pantallas táctiles no suenan los efectos de hover: un toque dispara
 *   "pointerenter" justo antes del clic y sonaría doble.
 * - Se descartan disparos muy seguidos; los de hover tienen límite propio.
 */

export type SoundName =
  | "hover"
  | "click"
  | "open"
  | "gallery"
  | "photo"
  | "lang"
  | "enable"
  | "discover"
  | "copy"
  | "tick"
  | "note"
  | "section"
  | "decode";

type Ctx = {
  play: (name: SoundName, opts?: { pitch?: number }) => void;
  enabled: boolean;
  toggle: () => void;
};

const AudioCtx = createContext<Ctx>({ play: () => {}, enabled: true, toggle: () => {} });
export const useSound = () => useContext(AudioCtx);

const MASTER = 0.16;

/* Preferencia guardada (localStorage) como store externo: sin desajustes de hidratación. */
const STORAGE_KEY = "ls:sound";
const PREF_EVENT = "ls:sound-pref";
const readPref = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
};
const subscribePref = (cb: () => void) => {
  window.addEventListener(PREF_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PREF_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const writePref = (on: boolean) => {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new Event(PREF_EVENT));
};

export function AudioProvider({ children }: { children: ReactNode }) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const lastAny = useRef(0);
  const lastHover = useRef(0);
  const enabled = useSyncExternalStore(subscribePref, readPref, () => true);
  const enabledRef = useRef(true);
  /** true mientras se despacha un "pointerover" táctil (los hover que dispara no suenan). */
  const touchHover = useRef(false);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const ensureCtx = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = MASTER;
      // Compresor suave para que nada sobresalga.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.ratio.value = 4;
      master.connect(comp).connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
    }
    // "interrupted" es el estado de Safari iOS tras una llamada o al bloquear la pantalla.
    if (ctxRef.current.state !== "running" && ctxRef.current.state !== "closed") void ctxRef.current.resume().catch(() => {});
    return ctxRef.current;
  }, []);

  // El contexto se crea con el primer gesto y se reanuda en cada gesto mientras no esté activo.
  // iOS exige que el desbloqueo ocurra dentro del gesto (touchend/click), por eso se escuchan varios.
  useEffect(() => {
    const unlock = () => {
      if (ctxRef.current?.state === "running") return;
      const ctx = ensureCtx();
      if (!ctx) return;
      // Búfer silencioso: en Safari iOS asegura que el audio quede habilitado.
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    };
    const onKey = (e: KeyboardEvent) => {
      unlock();
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key.toLowerCase() !== "m" || e.metaKey || e.ctrlKey || e.altKey || tag === "INPUT" || tag === "TEXTAREA") return;
      writePref(!enabledRef.current);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      touchHover.current = true;
      setTimeout(() => (touchHover.current = false), 0);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && ctxRef.current && ctxRef.current.state !== "running") {
        void ctxRef.current.resume().catch(() => {});
      }
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener("pointerdown", unlock, opts);
    window.addEventListener("touchend", unlock, opts);
    window.addEventListener("click", unlock, opts);
    window.addEventListener("pointerover", onOver, opts);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("pointerdown", unlock, opts);
      window.removeEventListener("touchend", unlock, opts);
      window.removeEventListener("click", unlock, opts);
      window.removeEventListener("pointerover", onOver, opts);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ensureCtx]);

  const synth = useCallback(
    (name: SoundName, pitch = 1) => {
      const ctx = ctxRef.current;
      const out = masterRef.current;
      if (!ctx || !out || ctx.state === "closed") return;
      const t = ctx.currentTime + 0.005;

      /** Tono con envolvente corta. */
      const tone = (
        freq: number,
        start: number,
        dur: number,
        { type = "sine", gain = 0.5, to, filter }: { type?: OscillatorType; gain?: number; to?: number; filter?: number } = {},
      ) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq * pitch, t + start);
        if (to) o.frequency.exponentialRampToValueAtTime(to * pitch, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(gain, t + start + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        let node: AudioNode = o;
        if (filter) {
          const f = ctx.createBiquadFilter();
          f.type = "lowpass";
          f.frequency.value = filter;
          o.connect(f);
          node = f;
        }
        node.connect(g).connect(out);
        o.start(t + start);
        o.stop(t + start + dur + 0.02);
      };

      /** Ráfaga de ruido filtrado (clics mecánicos). */
      const noise = (start: number, dur: number, freq: number, gain = 0.4, q = 6) => {
        const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = freq * pitch;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = gain;
        src.connect(f).connect(g).connect(out);
        src.start(t + start);
      };

      switch (name) {
        case "hover": // pulso electrónico mínimo
          tone(1760, 0, 0.045, { gain: 0.12, to: 2100 });
          break;
        case "tick":
          tone(2400, 0, 0.03, { gain: 0.08 });
          break;
        case "click": // corto y satisfactorio
          noise(0, 0.018, 3200, 0.25);
          tone(420, 0, 0.09, { type: "triangle", gain: 0.32, to: 260 });
          break;
        case "open": // transición suave
          tone(392, 0, 0.22, { gain: 0.22, to: 523, filter: 2400 });
          tone(784, 0.06, 0.26, { gain: 0.1, filter: 3000 });
          break;
        case "gallery": // pieza mecánica ligera
          noise(0, 0.025, 2600, 0.45, 8);
          tone(140, 0.005, 0.06, { type: "square", gain: 0.08, filter: 900 });
          noise(0.07, 0.02, 4200, 0.3, 10);
          break;
        case "photo": // cambio de foto
          noise(0, 0.03, 1800, 0.22, 3);
          tone(1320, 0, 0.05, { gain: 0.06 });
          break;
        case "lang": // confirmación breve
          tone(880, 0, 0.07, { gain: 0.18 });
          tone(1318.5, 0.06, 0.1, { gain: 0.16 });
          break;
        case "enable": // pequeña secuencia de confirmación
          [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.07, 0.16, { gain: 0.2, type: "triangle", filter: 3200 }));
          break;
        case "discover": // descubrimiento
          [659.25, 880, 987.77, 1318.5, 1760].forEach((f, i) => tone(f, i * 0.055, 0.22, { gain: 0.12, filter: 5000 }));
          break;
        case "note": // nota suave tipo marimba (afinada con pitch)
          tone(523.25, 0, 0.38, { type: "triangle", gain: 0.16, filter: 2600 });
          tone(1046.5, 0, 0.12, { gain: 0.04, filter: 4000 });
          break;
        case "section": // entrada a una sección: campana suave + eco
          tone(392, 0, 0.9, { type: "triangle", gain: 0.1, filter: 1800 });
          tone(587.33, 0.09, 0.8, { gain: 0.06, filter: 2400 });
          tone(783.99, 0.18, 0.7, { gain: 0.035, filter: 3000 });
          break;
        case "decode": // ráfaga de "teclas" mientras se decodifica un título
          for (let i = 0; i < 6; i++) noise(i * 0.045, 0.012, 2600 + Math.random() * 2400, 0.12, 10);
          break;
        case "copy":
          tone(987.77, 0, 0.06, { gain: 0.16, type: "triangle" });
          tone(1479.98, 0.05, 0.12, { gain: 0.14, type: "triangle" });
          break;
      }
    },
    [],
  );

  const play = useCallback(
    (name: SoundName, opts?: { pitch?: number }) => {
      const now = performance.now();
      if (name === "hover" || name === "tick") {
        if (now - lastHover.current < 90) return;
        lastHover.current = now;
      }
      if (touchHover.current) return;
      if (now - lastAny.current < 45 && name !== "enable") return;
      lastAny.current = now;
      if (!enabledRef.current) return;
      const ctx = ctxRef.current ?? ensureCtx();
      if (!ctx) return;
      if (ctx.state === "running") return synth(name, opts?.pitch);
      // Contexto suspendido (primer toque o vuelta a la pestaña): se reanuda y el sonido
      // se reproduce solo si llega a tiempo; nunca en ráfaga atrasada.
      void ctx
        .resume()
        .then(() => {
          if (performance.now() - now < 250) synth(name, opts?.pitch);
        })
        .catch(() => {});
    },
    [ensureCtx, synth],
  );

  const toggle = useCallback(() => {
    enabledRef.current = !enabledRef.current;
    writePref(enabledRef.current);
  }, []);

  const value = useMemo(() => ({ play, enabled, toggle }), [play, enabled, toggle]);
  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}
