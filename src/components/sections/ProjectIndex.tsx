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
        index="02"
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
        className="group mt-8 flex items-center justify-between gap-6 bg-ink px-4 py-4 text-paper transition-colors hover:bg-accent md:px-5"
      >
        <span className="text-[1.05rem] font-medium tracking-[-0.01em]">{t("moreTitle")}</span>
        <span className="mono flex shrink-0 items-center gap-2">
          <span className="hidden sm:inline">github.com/{socialLinks.github.handle}</span>
          <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true">↗</span>
        </span>
      </a>
    </section>
  );
}
