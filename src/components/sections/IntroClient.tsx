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
      className="tag group transition-colors hover:bg-ink hover:text-paper"
    >
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="ping absolute inset-0 bg-accent" />
        <span className="relative size-1.5 bg-accent" />
      </span>
      <span>{label}</span>
    </button>
  );
}

/**
 * Fotografía de la presentación. Al pasar el cursor se inclina hacia él,
 * se acerca levemente, un brillo sigue al puntero y asoma un bloque de acento detrás.
 */
export function IntroPhoto({ photo }: { photo: ImageAsset }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 16 });
  const glare = useTransform(
    [mx, my],
    ([x, y]: number[]) => `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgb(255 255 255 / 0.35), transparent 55%)`,
  );

  return (
    <figure
      className="group relative mx-auto max-w-[22rem] md:mr-0"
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
      <div className="anim-develop relative">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-accent transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 group-hover:translate-y-3 group-active:translate-x-3 group-active:translate-y-3 motion-reduce:transition-none"
        />
        <motion.div ref={ref} style={{ rotateX: rx, rotateY: ry }} className="window">
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="(min-width: 768px) 352px, 90vw"
              quality={85}
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.06] group-active:scale-[1.06] motion-reduce:transition-none"
              style={{ objectPosition: photo.position }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: glare }}
            />
          </div>
        </motion.div>
      </div>
    </figure>
  );
}
