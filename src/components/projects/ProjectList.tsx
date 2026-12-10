"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types";
import { ProjectPreview, useCursorPreview } from "./ProjectPreview";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { Scramble } from "@/components/animations/Scramble";
import type { LinkKind } from "@/types";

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
  links: { label: string; href: string; kind?: LinkKind }[];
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
      <div className="mono hidden grid-cols-[3rem_minmax(0,1.3fr)_minmax(0,1fr)_4rem_2rem] gap-4 pb-2 text-muted md:grid">
        <span>№</span>
        <span>{t("colName")}</span>
        <span>{t("colTech")}</span>
        <span>{t("colYear")}</span>
        <span className="sr-only">{t("colMore")}</span>
      </div>

      <ul className="border-t border-line">
        {rows.map((row) => {
          const open = openId === row.id;
          const panelId = `project-panel-${row.id}`;
          return (
            <li
              key={row.id}
              className="relative isolate border-b border-line"
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                play("tick");
                cursor.setActive(open ? null : { key: row.id, name: row.name, number: row.number, tech: row.tech, image: row.preview }, e);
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
                  "group relative grid w-full grid-cols-[2.25rem_minmax(0,1fr)_1.5rem] items-baseline gap-x-3 gap-y-1 py-4 text-left md:grid-cols-[3rem_minmax(0,1.3fr)_minmax(0,1fr)_4rem_2rem] md:gap-4 md:py-5",
                  "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-card before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hover:before:scale-x-100 active:before:scale-x-100",
                  open && "before:scale-x-100",
                )}
              >
                <span className="mono text-muted transition-colors group-hover:text-accent">{row.number}</span>
                <span className="min-w-0">
                  <span className="display block text-[clamp(1.7rem,3.4vw,2.7rem)] text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                    <Scramble text={row.name} />
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-[14px] leading-snug text-muted md:block md:truncate">{row.tagline}</span>
                </span>
                <span className="mono col-start-2 row-start-2 text-ink-2 md:col-start-auto md:row-start-auto md:pt-1.5">
                  {row.tech.slice(0, 3).join(" · ") || "—"}
                </span>
                <span className="mono hidden pt-1.5 text-muted md:block">{row.year ?? "—"}</span>
                <span className="col-start-3 row-start-1 grid size-8 place-items-center self-center justify-self-end bg-paper-2 md:size-7 text-ink transition-colors group-hover:bg-ink group-hover:text-paper md:col-start-auto md:row-start-auto">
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
                    <div className="grid gap-6 bg-card pb-8 pt-1 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-4">
                      <span className="hidden md:block" />
                      <div className="space-y-4">
                        {/* Sin cursor no hay vista previa flotante: se muestra dentro del panel. */}
                        {row.preview && (
                          <div className="relative aspect-[16/10] overflow-hidden bg-paper-2 pointer-fine:hidden">
                            <Image
                              src={row.preview.src}
                              alt={row.preview.alt}
                              fill
                              sizes="(min-width: 768px) 1px, 90vw"
                              quality={70}
                              className="object-cover"
                              style={{ objectPosition: row.preview.position }}
                            />
                          </div>
                        )}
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
                      <div className="space-y-4 px-0 md:pl-6 md:pr-4">
                        {row.status && <p className="mono text-accent">{row.status}{row.year ? ` · ${row.year}` : ""}</p>}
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
                              <li key={x} className="mono bg-paper-2 px-2 py-1 text-[10.5px] text-ink-2">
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
                            <ExternalButton key={x.href} link={{ href: x.href, kind: x.kind ?? "other", label: x.label }} />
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
