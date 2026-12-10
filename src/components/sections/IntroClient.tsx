"use client";

import Image from "next/image";
import { useRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import type { ImageAsset } from "@/types";

/** Enlace externo con sonido de hover/click. */
export function SoundLink({
  children,
  href,
  ...rest
}: { children: ReactNode; href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { play } = useSound();
  const external = /^https?:|\.pdf$/.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onPointerEnter={() => play("hover")}
      onClick={() => play("click")}
      {...rest}
    >
      {children}
    </a>
  );
}

/** Indicador de ubicación con pulso. Al hacer clic, deja un mensaje. */
export function LocationPing({ label, message }: { label: string; message: string }) {
  const { play } = useSound();
  const { toast } = useEggs();
  return (
    <button
      type="button"
      onPointerEnter={() => play("hover")}
      onClick={() => {
        play("tick");
        toast(message);
      }}
      className="group mono flex items-center gap-2 text-ink"
    >
      <span className="relative flex size-2" aria-hidden="true">
        <span className="ping absolute inset-0 rounded-full bg-accent" />
        <span className="relative size-2 rounded-full border-[1.5px] border-paper bg-accent" />
      </span>
      <span>{label}</span>
    </button>
  );
}

/**
 * Fotografía de la presentación: copia impresa con marcas de registro.
 * Se "revela" al cargar (CSS) y se inclina levemente siguiendo el cursor.
 */
export function IntroPhoto({ photo, caption, egg, markLabel }: { photo: ImageAsset; caption: string; egg: string; markLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { play } = useSound();
  const { toast } = useEggs();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [3, -3]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), { stiffness: 120, damping: 18 });

  return (
    <figure
      className="relative mx-auto max-w-[23rem] md:ml-auto md:mr-0 md:mt-2"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      style={{ perspective: 900 }}
    >
      <motion.div ref={ref} style={{ rotateX: rx, rotateY: ry }}>
        <div className="anim-develop photo-frame relative" style={{ ["--tilt" as string]: "1.2deg", animationDelay: "0.1s" }}>
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="(min-width: 768px) 368px, 90vw"
              quality={85}
              className="object-cover"
              style={{ objectPosition: photo.position }}
            />
          </div>
          {/* Cinta adhesiva */}
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#e9e7df]/80 shadow-sm"
          />
        </div>
      </motion.div>

      {/* Marcas de registro: un detalle gráfico que esconde un mensaje. */}
      <button
        type="button"
        onClick={() => {
          play("discover");
          toast(egg);
        }}
        className="absolute -bottom-3 -right-3 grid size-6 place-items-center text-muted transition-colors hover:text-accent"
      >
        <span className="sr-only">{markLabel}</span>
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="1" />
        </svg>
      </button>
      <span aria-hidden="true" className="absolute -left-3 -top-3 size-3 border-l border-t border-muted/60" />

      <figcaption className="mono mt-4 flex items-baseline justify-between gap-4 text-muted">
        <span className="shrink-0">Fig. 01</span>
        <span className="text-right">{caption}</span>
      </figcaption>
    </figure>
  );
}
