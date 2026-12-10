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
 * Fotografía de la presentación como un archivo abierto: barra con nombre y
 * medidas, borde fino y sombra desplazada. Se inclina levemente con el cursor.
 */
export function IntroPhoto({ photo, file }: { photo: ImageAsset; file: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [3, -3]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), { stiffness: 120, damping: 18 });

  return (
    <figure
      className="relative mx-auto max-w-[22rem] md:mr-0"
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
      <div className="anim-develop">
      <motion.div ref={ref} style={{ rotateX: rx, rotateY: ry }} className="window">
        <div className="mono flex items-center justify-between border-b border-line px-2.5 py-1.5 text-ink">
          <span>{file}</span>
          <span className="text-muted">
            {photo.width}×{photo.height}
          </span>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-paper-2">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 768px) 352px, 90vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        </div>
      </motion.div>
      </div>

    </figure>
  );
}
