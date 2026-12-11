"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { technologies } from "@/data/technologies";
import { profile } from "@/data/profile";
import { useSound } from "@/components/audio/AudioProvider";
import { techLabel } from "@/lib/utils";

/**
 * Banda horizontal de tecnologías e intereses. Avanza lentamente y se detiene
 * cuando el usuario interactúa (hover, foco o toque).
 */
export function Ribbon({ label }: { label: string }) {
  const locale = useLocale();
  const { play } = useSound();
  const [paused, setPaused] = useState(false);
  const resume = useRef<ReturnType<typeof setTimeout>>(undefined);

  const words = [
    ...profile.intro.interests,
    ...technologies.flatMap((g) => g.items.slice(0, 3)).map((w) => techLabel(w, locale)),
  ];

  useEffect(() => () => clearTimeout(resume.current), []);

  const row = (hidden?: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((w, i) => (
        <li key={`${w}-${i}`} className="flex items-center">
          <span
            className={
              i < profile.intro.interests.length
                ? "display px-5 text-[1.35rem] text-ink md:text-[1.6rem]"
                : "px-5 text-[1rem] font-medium text-ink/70 transition-colors hover:text-ink"
            }
            onPointerEnter={() => play("tick", { pitch: 0.8 + (i % 6) * 0.08 })}
          >
            {w}
          </span>
          <span className="size-1.5 rotate-45 bg-ink" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={label} className="theme-signal">
      <div
        className="marquee relative overflow-hidden py-4"
        data-paused={paused}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onPointerDown={() => {
          setPaused(true);
          clearTimeout(resume.current);
          resume.current = setTimeout(() => setPaused(false), 3500);
        }}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)" }}
      >
        <div className="marquee-track flex w-max" style={{ ["--marquee-duration" as string]: "70s" }}>
          {row()}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
