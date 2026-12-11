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

const EASE = "duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none";

/** Esquina de visor (como el encuadre de una cámara) que aparece al interactuar con la foto. */
const CORNERS = [
  "-left-3 -top-3 border-l-2 border-t-2 group-hover:-translate-x-1.5 group-hover:-translate-y-1.5",
  "-right-3 -top-3 border-r-2 border-t-2 group-hover:translate-x-1.5 group-hover:-translate-y-1.5",
  "-bottom-3 -left-3 border-b-2 border-l-2 group-hover:-translate-x-1.5 group-hover:translate-y-1.5",
  "-bottom-3 -right-3 border-b-2 border-r-2 group-hover:translate-x-1.5 group-hover:translate-y-1.5",
];

/**
 * Fotografía de la presentación, apilada sobre dos «copias» como un mazo de fotos.
 * Al pasar el cursor (o tocarla) el mazo se abre en abanico, la foto se inclina
 * hacia el puntero con un brillo que lo sigue, aparece un encuadre de visor y
 * una mano saluda desde la esquina.
 */
export function IntroPhoto({ photo }: { photo: ImageAsset }) {
  const ref = useRef<HTMLDivElement>(null);
  const { play } = useSound();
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
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") play("hover");
      }}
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
        {/* Mazo: dos copias detrás que se abren en abanico. */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 rotate-[-2.5deg] border border-line-strong bg-paper-2 transition-[rotate,translate] ${EASE} group-hover:-translate-x-5 group-hover:translate-y-2 group-hover:rotate-[-9deg] group-active:-translate-x-5 group-active:rotate-[-9deg]`}
        />
        <span
          aria-hidden="true"
          className={`absolute inset-0 rotate-[1.5deg] border border-line-strong bg-paper transition-[rotate,translate] delay-75 ${EASE} group-hover:translate-x-5 group-hover:-translate-y-1 group-hover:rotate-[7deg] group-active:translate-x-5 group-active:rotate-[7deg]`}
        />

        <motion.div ref={ref} style={{ rotateX: rx, rotateY: ry }} className="window relative">
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              priority
              sizes="(min-width: 768px) 352px, 90vw"
              quality={85}
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05] group-active:scale-[1.05] motion-reduce:transition-none"
              style={{ objectPosition: photo.position }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: glare }}
            />
          </div>
        </motion.div>

        {/* Encuadre de visor. */}
        {CORNERS.map((c) => (
          <span
            key={c}
            aria-hidden="true"
            className={`pointer-events-none absolute size-6 border-ink opacity-0 transition-[opacity,translate] ${EASE} group-hover:opacity-100 group-active:opacity-100 ${c}`}
          />
        ))}

        {/* Saludo. */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-5 -left-5 grid size-12 translate-y-3 scale-75 place-items-center bg-ink text-2xl opacity-0 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.5)] transition-[opacity,translate,scale] delay-100 ${EASE} group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-active:translate-y-0 group-active:scale-100 group-active:opacity-100`}
        >
          <span className="hand-wave inline-block">👋</span>
        </span>
      </div>
    </figure>
  );
}
