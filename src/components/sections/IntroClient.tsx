"use client";

import Image from "next/image";
import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import type { ImageAsset } from "@/types";
import { RotateCw } from "lucide-react";
import { CHAT_OPEN_EVENT } from "@/lib/chat/shared";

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
 * Foto de la presentación como una carta: al tocarla (o hacer clic, o Enter) se da
 * vuelta y del otro lado aparece Luca ilustrado, el de Ask Luca, saludando, con un
 * acceso al chat. Al tocarla otra vez vuelve a la foto. Sin efectos al pasar el cursor.
 */
export function IntroPhoto({ photo, flipLabel, askLabel }: { photo: ImageAsset; flipLabel: string; askLabel: string }) {
  const { play } = useSound();
  const [flipped, setFlipped] = useState(false);
  // Una vez vista, la animación queda montada (para que el giro de vuelta no la corte).
  const [seen, setSeen] = useState(false);
  const flip = () => {
    play(flipped ? "click" : "open");
    setSeen(true);
    setFlipped((v) => !v);
  };

  return (
    <figure className="anim-develop relative mx-auto w-full max-w-[24rem] md:mr-0 [perspective:1200px]">
      <div
        className={`relative aspect-[4/5] transition-transform duration-700 ease-[var(--ease-pop)] [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
      >
        {/* Frente: la foto. */}
        <button
          type="button"
          onClick={flip}
          aria-pressed={flipped}
          aria-label={flipLabel}
          className="absolute inset-0 overflow-hidden rounded-[24px] bg-paper-2 shadow-[var(--shadow-lift)] [backface-visibility:hidden] active:scale-[0.985]"
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 768px) 384px, 90vw"
            quality={85}
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
          <span aria-hidden="true" className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-card/90 text-ink shadow-[var(--shadow-photo)] backdrop-blur-sm">
            <RotateCw className="size-4" />
          </span>
        </button>

        {/* Dorso: Luca ilustrado saluda. */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[24px] bg-accent shadow-[var(--shadow-lift)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
          aria-hidden={!flipped}
        >
          <button type="button" onClick={flip} tabIndex={flipped ? 0 : -1} aria-label={flipLabel} className="absolute inset-0" />
          {/* Luca ilustrado saludando, tal cual (sin recortes ni capas). Se carga al dar vuelta la foto. */}
          <span
            className={`pointer-events-none absolute bottom-0 left-1/2 block aspect-[451/458] w-[94%] -translate-x-1/2 transition-transform delay-300 duration-700 ease-[var(--ease-pop)] ${flipped ? "translate-y-0" : "translate-y-[14%]"}`}
          >
            {(flipped || seen) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/images/ask-luca/greeting-wave.webp" alt="" className="absolute inset-0 size-full" />
            )}
          </span>
          <button
            type="button"
            tabIndex={flipped ? 0 : -1}
            onClick={() => {
              play("open");
              window.dispatchEvent(new Event(CHAT_OPEN_EVENT));
            }}
            className="absolute left-4 top-4 flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[0.9rem] font-medium text-paper transition-colors hover:bg-card hover:text-ink"
          >
            {askLabel}
          </button>
        </div>
      </div>
    </figure>
  );
}
