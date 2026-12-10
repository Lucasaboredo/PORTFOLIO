"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useSound } from "@/components/audio/AudioProvider";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { cn } from "@/lib/utils";
import type { CertificationCategory } from "@/types";

export interface CertificationView {
  id: string;
  name: string;
  issuer: string;
  partner?: string;
  category: CertificationCategory;
  /** Fecha ya formateada (ej. "ago. 2025"). */
  date?: string;
  credentialUrl?: string;
  credentialId?: string;
  post?: { url: string; date?: string };
  includes: string[];
  logo?: string;
}

const ORDER: CertificationCategory[] = ["certification", "course", "participation"];

/** Monograma de la institución cuando no hay logo cargado. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

/**
 * Certificaciones: lista compacta, ordenada por tipo, con filas expandibles
 * (credencial, publicación de LinkedIn y cursos incluidos).
 */
export function CertificationList({ items, initial = 99 }: { items: CertificationView[]; initial?: number }) {
  const t = useTranslations("certifications");
  const { play } = useSound();
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<CertificationCategory | "all">("all");
  const base = useId();
  const [all, setAll] = useState(false);

  const present = ORDER.filter((c) => items.some((i) => i.category === c));
  const shown = items
    .filter((i) => filter === "all" || i.category === filter)
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));

  return (
    <div>
      {present.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label={t("filter")}>
          {(["all", ...present] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => {
                play("tick");
                setFilter(c);
              }}
              className={cn(
                "mono border px-2.5 py-1 transition-colors",
                filter === c ? "border-ink bg-ink text-paper" : "border-line text-muted  hover:text-ink",
              )}
            >
              {c === "all" ? t("all") : t(`category.${c}`)}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-2">
        {(all ? shown : shown.slice(0, initial)).map((c, i) => {
          const isOpen = open === c.id;
          const panel = `${base}-${c.id}`;
          const hasMore = !!(c.credentialUrl || c.credentialId || c.post || c.includes.length);
          return (
            <li key={c.id} className="border-b border-line">
              <button
                type="button"
                aria-expanded={hasMore ? isOpen : undefined}
                aria-controls={hasMore ? panel : undefined}
                disabled={!hasMore}
                onPointerEnter={() => hasMore && play("note", { pitch: 1 + i * 0.125 })}
                onClick={() => {
                  if (!hasMore) return;
                  play(isOpen ? "tick" : "open");
                  setOpen(isOpen ? null : c.id);
                }}
                className="group grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 py-3.5 text-left disabled:cursor-default"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mono grid size-9 place-items-center overflow-hidden bg-paper-2 text-[11px] font-medium text-ink transition-transform duration-300 ease-[var(--ease-snap)]",
                    hasMore && "group-hover:-rotate-3 group-hover:scale-105",
                  )}
                >
                  {c.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.logo} alt="" className="size-full object-contain p-1" />
                  ) : (
                    initials(c.issuer)
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block leading-snug text-ink">{c.name}</span>
                  <span className="mono mt-0.5 block truncate text-muted">
                    {c.issuer}
                    {c.partner && ` · ${t("with", { partner: c.partner })}`}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="hidden text-right sm:block">
                    <span className="mono block text-[10.5px] text-accent">{t(`category.${c.category}`)}</span>
                    {c.date && <span className="mono block text-muted">{c.date}</span>}
                  </span>
                  {hasMore && (
                    <ChevronDown
                      className={cn("size-4 text-muted transition-transform duration-300", isOpen && "rotate-180 text-ink")}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panel}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pl-12">
                      <p className="mono text-muted sm:hidden">
                        {t(`category.${c.category}`)}
                        {c.date && ` · ${c.date}`}
                      </p>
                      {c.includes.length > 0 && (
                        <ul className="mt-2 space-y-1 text-[14px] text-ink-2">
                          {c.includes.map((x) => (
                            <li key={x} className="flex gap-2">
                              <span className="text-faint" aria-hidden="true">
                                —
                              </span>
                              {x}
                            </li>
                          ))}
                        </ul>
                      )}
                      {c.credentialId && (
                        <p className="mono mt-2 break-all normal-case tracking-normal text-ink-2">
                          <span className="uppercase tracking-[0.04em] text-muted">{t("credentialId")}</span> {c.credentialId}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {c.credentialUrl && <ExternalButton link={{ href: c.credentialUrl, kind: "credential" }} />}
                        {c.post && <ExternalButton link={{ href: c.post.url, kind: "linkedin" }} />}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {shown.length > initial && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => {
            play(all ? "click" : "open");
            setAll((v) => !v);
          }}
          className="mono mt-3 text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          {all ? t("less") : t("more", { n: shown.length })}
        </button>
      )}
    </div>
  );
}
