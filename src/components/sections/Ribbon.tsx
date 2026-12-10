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

  const Row = ({ hidden }: { hidden?: boolean }) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((w, i) => (
        <li key={`${w}-${i}`} className="flex items-center">
          <span
            className={
              i < profile.intro.interests.length
                ? "serif px-5 text-[1.35rem] italic text-ink"
                : "mono px-5 text-[11.5px] text-ink-2"
            }
            onPointerEnter={() => play("tick", { pitch: 0.8 + (i % 6) * 0.08 })}
          >
            {w}
          </span>
          <svg viewBox="0 0 10 10" className="size-2 text-accent" aria-hidden="true">
            <path d="M5 0v10M0 5h10M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.1" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={label} className="border-y border-line bg-card">
      <div
        className="marquee relative overflow-hidden py-3.5"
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
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
