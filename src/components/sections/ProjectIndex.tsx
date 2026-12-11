import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { socialLinks } from "@/data/social-links";
import { FEATURED_MAX, featuredOrder } from "@/data/projects";
import { getProjectPreview, publishedExperiences, publishedProjects } from "@/lib/content";
import { l, ll, pad, techLabel } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { ProjectList, type ProjectRow } from "@/components/projects/ProjectList";
import type { Locale } from "@/types";
import { sortLinks } from "@/lib/links";

/** 03 — Proyectos: índice editorial interactivo. */
export async function ProjectIndex() {
  const t = await getTranslations("projects");
  const locale = (await getLocale()) as Locale;
  const all = publishedProjects();

  const toRow = (p: (typeof all)[number], i: number): ProjectRow => ({
    id: p.id,
    slug: p.slug,
    hasPage: p.hasPage,
    number: pad(i + 1),
    name: p.name,
    tagline: l(p.tagline, locale),
    description: l(p.description, locale),
    highlights: ll(p.highlights, locale),
    tech: p.technologies.map((x) => techLabel(x, locale)),
    year: p.year,
    status: p.status ? t(`status.${p.status}`) : undefined,
    context: p.context ? l(p.context, locale) : undefined,
    experience: (() => {
      const e = p.experienceId ? publishedExperiences().find((x) => x.id === p.experienceId && x.hasPage) : undefined;
      return e ? { slug: e.slug, title: l(e.title, locale) } : undefined;
    })(),
    disclaimer: p.disclaimer ? l(p.disclaimer, locale) : undefined,
    links: sortLinks(p.links ?? []).map((x) => ({ label: l(x.label, locale), href: x.href, kind: x.kind })),
    preview: getProjectPreview(p, locale),
  });

  const rank = (id: string) => (featuredOrder.indexOf(id) + 1 || 99);
  const selected = all
    .filter((p) => featuredOrder.includes(p.id))
    .sort((a, b) => rank(a.id) - rank(b.id))
    .slice(0, FEATURED_MAX)
    .map(toRow);

  return (
    <section id={SECTION_IDS.projects} aria-labelledby="projects-title" className="wrap scroll-mt-16 py-12 md:py-16">
      <SectionHead
        title={t("title")}
        titleId="projects-title"
        lead={
          <>
            {/* El texto de ayuda cambia según cómo se interactúa: mouse o toque. */}
            <span className="pointer-coarse:hidden">{t("lead")}</span>
            <span className="hidden pointer-coarse:inline">{t("leadTouch")}</span>
          </>
        }
        aside={<p className="mono text-muted">{t("count", { n: selected.length })}</p>}
      />
      <ProjectList rows={selected} />

      <a
        href={socialLinks.github.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-10 flex items-center justify-between gap-6 rounded-full bg-ink py-3 pl-6 pr-3 text-paper transition-colors duration-200 hover:bg-accent hover:text-night"
      >
        <span className="text-[1.05rem] font-medium tracking-[-0.01em]">{t("moreTitle")}</span>
        <span className="mono flex shrink-0 items-center gap-3">
          <span className="hidden opacity-70 sm:inline">github.com/{socialLinks.github.handle}</span>
          <span className="grid size-10 place-items-center rounded-full bg-paper text-ink transition-transform duration-300 ease-[var(--ease-pop)] group-hover:rotate-45" aria-hidden="true">
            <ArrowUpRight className="size-4" />
          </span>
        </span>
      </a>
    </section>
  );
}
