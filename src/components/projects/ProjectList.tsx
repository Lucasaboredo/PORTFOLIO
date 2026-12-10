"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";
import { ProjectPreview, useCursorPreview } from "./ProjectPreview";

export interface ProjectRow {
  id: string;
  slug: string;
  hasPage: boolean;
  number: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  tech: string[];
  year?: string;
  status?: string;
  context?: string;
  /** Experiencia donde nació el proyecto (enlace en lugar de repetir la historia). */
  experience?: { slug: string; title: string };
  disclaimer?: string;
  links: { label: string; href: string }[];
  preview?: ImageAsset;
}

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Índice de proyectos. Cada fila se expande con más información;
 * en desktop, al pasar el cursor aparece una vista previa flotante con una imagen real.
 */
export function ProjectList({ rows }: { rows: ProjectRow[] }) {
  const t = useTranslations("projects");
  const { play } = useSound();
  const [openId, setOpenId] = useState<string | null>(null);
  const cursor = useCursorPreview();

  return (
    <div className="relative" onPointerMove={cursor.onMove} onPointerLeave={() => cursor.setActive(null)}>
      <div className="mono hidden grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)_4rem_8.5rem_2rem] gap-4 border-b border-ink pb-2 text-muted md:grid">
        <span>№</span>
        <span>{t("colName")}</span>
        <span>{t("colTech")}</span>
        <span>{t("colYear")}</span>
        <span>{t("colStatus")}</span>
        <span className="sr-only">{t("colMore")}</span>
      </div>

      <ul>
        {rows.map((row) => {
          const open = openId === row.id;
          const panelId = `project-panel-${row.id}`;
          return (
            <li
              key={row.id}
              className="border-b border-line"
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                play("tick");
                cursor.setActive(open ? null : (row.preview ?? null));
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                  play(open ? "click" : "open");
                  setOpenId(open ? null : row.id);
                  cursor.setActive(null);
                }}
                className={cn(
                  "group grid w-full grid-cols-[2.25rem_minmax(0,1fr)_1.5rem] items-baseline gap-x-3 gap-y-1 py-4 text-left transition-colors md:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)_4rem_8.5rem_2rem] md:gap-4 md:py-5",
                  open ? "bg-transparent" : "hover:bg-card/70",
                )}
              >
                <span className="mono text-muted transition-colors group-hover:text-accent">{row.number}</span>
                <span className="min-w-0">
                  <span className="block text-[1.15rem] font-medium tracking-[-0.015em] text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 md:text-[1.3rem]">
                    {row.name}
                  </span>
                  <span className="mt-0.5 block text-[14px] leading-snug text-muted">{row.tagline}</span>
                </span>
                <span className="mono col-start-2 row-start-2 text-ink-2 md:col-start-auto md:row-start-auto md:pt-1.5">
                  {row.tech.slice(0, 3).join(" · ") || "—"}
                </span>
                <span className="mono hidden pt-1.5 text-muted md:block">{row.year ?? "—"}</span>
                <span className="mono col-start-2 text-muted md:col-start-auto md:pt-1.5">
                  {row.status ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-accent/80" aria-hidden="true" />
                      {row.status}
                    </span>
                  ) : (
                    <span className="hidden md:inline">—</span>
                  )}
                </span>
                <span className="col-start-3 row-start-1 grid size-6 place-items-center self-center justify-self-end rounded-full border border-line text-ink transition-colors group-hover:border-ink/40 md:col-start-auto md:row-start-auto">
                  <Plus
                    className={cn("size-3.5 transition-transform duration-500", open && "rotate-45")}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-label={row.name}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-6 pb-8 pt-1 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-4">
                      <span className="hidden md:block" />
                      <div className="space-y-4">
                        <p className="leading-relaxed text-ink-2">{row.description}</p>
                        {row.highlights.length > 0 && (
                          <ul className="space-y-1.5 text-[14px] text-ink-2">
                            {row.highlights.map((h) => (
                              <li key={h} className="flex gap-2">
                                <span className="mt-2 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                                {h}
                              </li>
                            ))}
                          </ul>
                        )}
                        {row.disclaimer && (
                          <p className="border-l-2 border-accent bg-highlight/60 px-3 py-2 text-[13px] text-ink">{row.disclaimer}</p>
                        )}
                      </div>
                      <div className="space-y-4 md:pl-6">
                        {row.context && (
                          <p className="text-[14px]">
                            <span className="mono block text-muted">{t("context")}</span>
                            {row.experience ? (
                              <Link
                                href={{ pathname: "/experiencias/[slug]", params: { slug: row.experience.slug } }}
                                onClick={() => play("open")}
                                className="group/e inline-flex items-center gap-1 text-ink"
                              >
                                <span className="link-u-on">{row.context}</span>
                                <ArrowUpRight className="size-3.5 text-accent" aria-hidden="true" />
                              </Link>
                            ) : (
                              <span className="text-ink">{row.context}</span>
                            )}
                          </p>
                        )}
                        {row.tech.length > 0 && (
                          <ul className="flex flex-wrap gap-1.5" aria-label={t("colTech")}>
                            {row.tech.map((x) => (
                              <li key={x} className="mono border border-line bg-card px-2 py-1 text-[10.5px] text-ink-2">
                                {x}
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[14px]">
                          {row.hasPage && (
                            <Link
                              href={{ pathname: "/proyectos/[slug]", params: { slug: row.slug } }}
                              onClick={() => play("open")}
                              className="group/l inline-flex items-center gap-1 font-medium text-ink"
                            >
                              <span className="link-u-on">{t("view")}</span>
                              <ArrowUpRight className="size-4 text-accent" aria-hidden="true" />
                            </Link>
                          )}
                          {row.links.map((x) => (
                            <a
                              key={x.href}
                              href={x.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-u-on text-ink"
                            >
                              {x.label} ↗
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <ProjectPreview {...cursor} />
    </div>
  );
}
