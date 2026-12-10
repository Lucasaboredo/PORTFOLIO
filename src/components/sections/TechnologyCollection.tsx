"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { technologies } from "@/data/technologies";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn, pad, techLabel } from "@/lib/utils";

/**
 * Tecnologías como una colección de pequeñas etiquetas de archivo,
 * agrupadas en cajones. Sin niveles ni porcentajes.
 * Cada pieza suena con una nota propia; marcarlas todas tiene premio.
 */
export function TechnologyCollection() {
  const locale = useLocale();
  const t = useTranslations("tech");
  const { play } = useSound();
  const { toast } = useEggs();
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const total = technologies.reduce((n, g) => n + g.items.length, 0);

  const toggle = (key: string, pitch: number) => {
    const next = new Set(marked);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    if (next.size === total && marked.size !== total) {
      play("discover");
      toast(t("allMarked"));
    } else play("click", { pitch });
    setMarked(next);
  };

  return (
    <div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {technologies.map((group, gi) => (
          <section key={group.id} aria-labelledby={`tech-${group.id}`} className="flex flex-col bg-paper p-4 md:p-5">
            <header className="mb-4 flex items-baseline justify-between gap-3">
              <h3 id={`tech-${group.id}`} className="text-[15px] font-medium text-ink">
                {group.label[locale as "es" | "en"]}
              </h3>
              <span className="mono text-muted">
                {pad(gi + 1)}·{pad(group.items.length)}
              </span>
            </header>
            <ul className="flex flex-wrap gap-1.5">
              {group.items.map((item, i) => {
                const key = `${group.id}:${item}`;
                const on = marked.has(key);
                const pitch = 0.75 + ((gi * 3 + i) % 8) * 0.07;
                return (
                  <li key={item}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onPointerEnter={(e) => e.pointerType === "mouse" && play("tick", { pitch })}
                      onClick={() => toggle(key, pitch)}
                      className={cn(
                        "group relative inline-flex items-center gap-1.5 border px-2 py-1 text-[13px] transition-all duration-200",
                        "shadow-[0_1px_0_0_var(--color-line-strong)] hover:-translate-y-px hover:shadow-[0_3px_0_0_var(--color-line-strong)] active:translate-y-px active:shadow-none",
                        on ? "border-accent bg-highlight text-ink" : "border-line bg-card text-ink-2 hover:text-ink",
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full border transition-colors",
                          on ? "border-accent bg-accent" : "border-line-strong bg-transparent group-hover:border-ink",
                        )}
                        aria-hidden="true"
                      />
                      {techLabel(item, locale)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="mono mt-4 flex justify-between text-muted">
        <span>{t("hint")}</span>
        <span aria-live="polite">
          {pad(marked.size)} / {pad(total)}
        </span>
      </p>
    </div>
  );
}
