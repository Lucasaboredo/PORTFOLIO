import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { primaryPost, sortLinks } from "@/lib/links";
import { getClientsWithMedia } from "@/lib/content";
import { l, ll } from "@/lib/utils";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { FeaturedWork } from "@/components/work/FeaturedWork";
import type { Locale } from "@/types";

/** Orden de la selección: Mayma primero (caso destacado). */
const ORDER = ["mayma", "uruguai", "andrea-dure", "cofi"];

/**
 * 05 — Trabajo profesional: Mayma como caso completo y el resto como una
 * lista compacta con captura real, una línea y el enlace al sitio.
 */
export async function ProfessionalWork() {
  const t = await getTranslations("work");
  const tt = await getTranslations("trajectory");
  const locale = (await getLocale()) as Locale;
  const rank = (id: string) => (ORDER.indexOf(id) + 1 || 99);
  const clients = getClientsWithMedia(locale).sort((a, b) => rank(a.id) - rank(b.id));
  const featured = clients.filter((c) => c.featured && (c.images.length > 0 || c.mobile.length > 0));
  const others = clients.filter((c) => !featured.includes(c));

  return (
    <section id={SECTION_IDS.work} aria-labelledby="work-title" className="wrap scroll-mt-16 py-16 md:py-24">
      <SectionHead title={t("title")} titleId="work-title" lead={t("lead")} />

      <div className="space-y-6">
        {featured.map((c) => (
          <FeaturedWork
            key={c.id}
            work={{
              id: c.id,
              name: c.name,
              sector: l(c.sector, locale),
              description: l(c.description, locale),
              note: c.note ? l(c.note, locale) : undefined,
              credit: c.credit ? l(c.credit, locale) : undefined,
              highlights: c.highlights ? ll(c.highlights, locale) : [],
              stack: c.stack ?? [],
              link: c.links.find((x) => x.kind !== "repo"),
              extra: [
                ...(primaryPost(c.linkedinPosts) ? [{ href: primaryPost(c.linkedinPosts)!.url, kind: "linkedin" as const }] : []),
                ...c.links.filter((x) => x.kind === "repo").map((x) => ({ href: x.href, kind: "repo" as const })),
              ],
              desktop: c.images,
              mobile: c.mobile,
            }}
          />
        ))}
      </div>

      {others.length > 0 && (
        <>
          <h3 className="mb-6 mt-20 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("other")}</h3>
          <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {others.map((c) => {
              const shot = c.images[0];
              const site = c.links.find((x) => x.kind !== "repo");
              return (
                <li key={c.id} className="group min-w-0">
                  {shot && (
                    <a
                      href={site?.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={-1}
                      aria-hidden="true"
                      className="block overflow-hidden rounded-[18px] bg-paper-2 shadow-[var(--shadow-photo)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-1"
                    >
                      <span className="relative block aspect-[16/10] overflow-hidden">
                        <Image
                          src={shot.src}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 600px, 92vw"
                          quality={72}
                          className="object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                        />
                      </span>
                    </a>
                  )}
                  <p className="mono mt-5 text-accent-ink">{l(c.sector, locale)}</p>
                  <h4 className="display mt-2 text-[clamp(1.8rem,3.2vw,2.5rem)] text-ink">{c.name}</h4>
                  <p className="mt-2 max-w-lg text-[1rem] leading-relaxed text-ink-2">{l(c.description, locale)}</p>
                  {c.stack && c.stack.length > 0 && (
                    <p className="mono mt-3 text-muted" aria-label={tt("stack")}>
                      {c.stack.slice(0, 5).join(", ")}
                    </p>
                  )}
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {primaryPost(c.linkedinPosts) && (
                      <li>
                        <ExternalButton link={{ href: primaryPost(c.linkedinPosts)!.url, kind: "linkedin" }} />
                      </li>
                    )}
                    {sortLinks(c.links).map((link) => (
                      <li key={link.href}>
                        <ExternalButton link={{ href: link.href, kind: link.kind ?? "site", label: link.kind === "repo" ? undefined : link.label }} />
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Más trabajos: el portfolio del estudio. */}
      <a
        href="https://www.lufinhastudio.dev/"
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-20 flex flex-col gap-5 rounded-[28px] bg-ink p-6 text-paper transition-colors duration-300 hover:bg-accent hover:text-night sm:flex-row sm:items-center sm:justify-between sm:p-8"
      >
        <span>
          <span className="block text-[1rem] text-paper/70 transition-colors group-hover:text-night/70">{t("moreLead")}</span>
          <span className="display mt-1 block text-[clamp(1.8rem,4.4vw,3.2rem)]">lufinhastudio.dev</span>
        </span>
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-paper text-ink transition-transform duration-300 ease-[var(--ease-pop)] group-hover:rotate-45" aria-hidden="true">
          <ArrowUpRight className="size-6" />
        </span>
        <span className="sr-only">{t("moreSr")}</span>
      </a>
    </section>
  );
}
