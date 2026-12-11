import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { experiences } from "@/data/experiences";
import { profile } from "@/data/profile";
import { getExperienceMedia, getProjectBySlug, getProjectMedia, publishedProjects } from "@/lib/content";
import { absoluteUrl, alternatesFor, JsonLd, ogBase, ogImage } from "@/lib/seo";
import { l, ll, ordinal, techLabel } from "@/lib/utils";
import type { Locale } from "@/types";
import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import { DecodeText } from "@/components/animations/DecodeText";
import { Reveal } from "@/components/animations/Reveal";
import { BackLink } from "@/components/case/BackLink";
import { CaseNav, CaseSection, CaseTransition, Facts, RecognitionBand, TeamList, TechBand, type CaseTone } from "@/components/case/CaseParts";
import type { ProjectCategory } from "@/types";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { sortLinks } from "@/lib/links";

type Params = Promise<{ locale: string; slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    publishedProjects()
      .filter((p) => p.hasPage)
      .map((p) => ({ locale, slug: p.slug })),
  );
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProjectBySlug(slug);
  if (!p) return {};
  const href = { pathname: "/proyectos/[slug]" as const, params: { slug } };
  const cover = getProjectMedia(p, locale as Locale).cover;
  return {
    title: p.name,
    description: l(p.tagline, locale),
    alternates: alternatesFor(href, locale),
    openGraph: {
      ...ogBase(locale),
      type: "article",
      title: p.name,
      description: l(p.tagline, locale),
      url: absoluteUrl(href, locale),
      // Sin foto de portada, la del sitio (si no, la página se quedaría sin imagen).
      images: [cover ? { url: cover.src, width: cover.width, height: cover.height, alt: cover.alt } : ogImage(locale)],
    },
  };
}

/** Superficie propia según el tipo de proyecto. */
function toneFor(categories: ProjectCategory[]): CaseTone {
  if (categories.includes("ai")) return "signal";
  if (categories.includes("mobile")) return "sky";
  if (categories.includes("systems") || categories.includes("research")) return "night";
  return "paper";
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const t = await getTranslations("projects");
  const te = await getTranslations("experience");
  const loc = locale as Locale;
  const media = getProjectMedia(project, loc);
  const highlights = ll(project.highlights, locale);
  const origin = project.experienceId ? experiences.find((e) => e.id === project.experienceId && e.published) : undefined;
  // Sin capturas propias: las fotos reales de la experiencia donde nació.
  const photos = media.images.length > 0 ? media.images : origin ? getExperienceMedia(origin, loc).images : [];
  const photosFromOrigin = media.images.length === 0 && photos.length > 0 && origin;
  const lead = photos[0];
  const withPages = publishedProjects().filter((p) => p.hasPage);
  const idx = withPages.findIndex((p) => p.id === project.id);
  const prev = withPages.length > 1 ? withPages[(idx - 1 + withPages.length) % withPages.length] : undefined;
  const next = withPages.length > 1 ? withPages[(idx + 1) % withPages.length] : undefined;
  const href = { pathname: "/proyectos/[slug]" as const, params: { slug } };
  const repo = project.links?.find((x) => x.kind === "repo");
  const tone = toneFor(project.categories);
  const participation = origin ? l(origin.participation, locale) : "";
  const members = origin?.team?.members ?? [];
  const recognitions = (origin?.recognitions ?? []).map((r) => ({
    title: l(r.title, locale),
    detail: r.detail ? l(r.detail, locale) : undefined,
    figure: r.figure ? l(r.figure, locale) : undefined,
    rank: r.rank ? ordinal(r.rank, locale) : undefined,
    href: r.href,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": repo ? "SoftwareSourceCode" : "CreativeWork",
    name: project.name,
    description: l(project.description, locale),
    url: absoluteUrl(href, locale),
    author: { "@type": "Person", name: profile.name },
    keywords: project.technologies.join(", "),
    ...(repo ? { codeRepository: repo.href } : {}),
    ...(project.year ? { dateCreated: project.year } : {}),
  };

  return (
    <CaseTransition>
      <article className="space-y-20 pb-20 md:space-y-28">
        <JsonLd data={jsonLd} />

        {/* Portada */}
        <header className="wrap pt-[calc(5.5rem+env(safe-area-inset-top))] md:pt-28">
          <BackLink section={SECTION_IDS.projects} label={t("back")} />
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-8">
              <p className="flex flex-wrap gap-2">
                {project.status && (
                  <span className="rounded-full bg-highlight px-3 py-1 text-[0.85rem] font-medium text-accent-ink">{t(`status.${project.status}`)}</span>
                )}
                {project.year && <span className="readout rounded-full bg-paper-2 px-3 py-1 text-ink-2">{project.year}</span>}
              </p>
              <DecodeText as="h1" text={project.name} trigger="mount" className="display-wide mt-5 block text-[clamp(2.8rem,8.4vw,7.2rem)] leading-[0.9] text-ink" />
              <p className="mt-6 max-w-2xl text-[1.25rem] leading-snug tracking-[-0.015em] text-ink-2 [text-wrap:pretty] md:text-[1.5rem]">{l(project.tagline, locale)}</p>
            </div>
            <div className="flex min-w-0 flex-col justify-end gap-8 lg:col-span-4">
              <Facts
                items={[
                  [t("context"), project.context ? l(project.context, locale) : undefined],
                  [t("colYear"), project.year],
                  [t("colStatus"), project.status ? t(`status.${project.status}`) : undefined],
                ]}
              />
              {project.links && project.links.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {sortLinks(project.links).map((link) => (
                    <ExternalButton key={link.href} link={{ href: link.href, kind: link.kind ?? "other", label: l(link.label, locale) }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Foto principal (propia o de la experiencia donde nació). */}
        {lead && (
          <Reveal as="section" className="wrap" y={24}>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[32px] bg-paper-2 sm:aspect-[21/10]">
              <Image src={lead.src} alt={lead.alt} fill priority sizes="(min-width: 1320px) 1320px, 100vw" quality={85} className="object-cover" style={{ objectPosition: lead.position }} />
              {photosFromOrigin && (
                <figcaption className="absolute bottom-4 left-4 rounded-full bg-card/90 px-3 py-1.5 text-[0.85rem] font-medium text-ink backdrop-blur-sm">
                  {t("photosFrom", { title: l(origin.title, locale) })}
                </figcaption>
              )}
            </figure>
          </Reveal>
        )}

        {/* Contexto y problema */}
        {(project.context || origin) && (
          <CaseSection title={t("contextTitle")}>
            {project.context && <p className="display text-[clamp(1.6rem,3vw,2.4rem)] text-ink [text-wrap:balance]">{l(project.context, locale)}</p>}
            {origin && <p className="mt-4 max-w-2xl text-[1.1rem] leading-relaxed text-ink-2">{l(origin.summary, locale)}</p>}
          </CaseSection>
        )}

        {/* La solución */}
        <CaseSection title={t("solution")}>
          <Reveal as="p" y={12} className="max-w-3xl text-[1.3rem] leading-relaxed tracking-[-0.01em] text-ink md:text-[1.45rem]">
            {l(project.description, locale)}
          </Reveal>
          {project.disclaimer && <p className="mt-6 max-w-2xl rounded-[18px] bg-highlight px-5 py-4 text-[1rem] text-ink">{l(project.disclaimer, locale)}</p>}
          {highlights.length > 0 && (
            <ul className="mt-10 grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {highlights.map((h, i) => (
                <Reveal key={h} as="li" y={10} delay={i * 0.05} className="flex gap-3 text-[1.02rem] leading-snug text-ink-2">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-night" aria-hidden="true">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {h}
                </Reveal>
              ))}
            </ul>
          )}
        </CaseSection>

        {/* Tecnologías, con la superficie propia del proyecto. */}
        <TechBand
          title={t("builtWith")}
          tone={tone}
          items={project.technologies.map((x) => ({ key: techLabel(x, "en"), label: techLabel(x, locale) }))}
        />

        {/* Mi participación y equipo (de la experiencia donde nació). */}
        {participation && (
          <CaseSection title={te("participation")}>
            <p className="max-w-3xl text-[1.2rem] leading-relaxed text-ink">{participation}</p>
          </CaseSection>
        )}
        {members.length > 0 && (
          <CaseSection title={origin?.team?.name ? `${te("team")}: ${origin.team.name}` : te("team")}>
            <TeamList members={members} meLabel={te("me")} />
          </CaseSection>
        )}

        <RecognitionBand items={recognitions} />

        {/* Más fotos */}
        {photos.length > 1 && (
          <section aria-label={t("images")} className="wrap">
            <GalleryGrid images={photos.slice(1)} title={project.name} />
          </section>
        )}

        {origin && origin.hasPage && (
          <CaseSection title={t("bornAt")}>
            <Link
              href={{ pathname: "/experiencias/[slug]", params: { slug: origin.slug } }}
              className="group inline-flex items-center gap-3 text-[clamp(1.4rem,2.6vw,2rem)] font-bold tracking-[-0.02em] text-ink [font-variation-settings:'wdth'_108]"
            >
              <span className="link-u">{l(origin.title, locale)}</span>
              <span className="grid size-10 place-items-center rounded-full bg-accent text-night transition-transform duration-300 ease-[var(--ease-pop)] group-hover:rotate-45" aria-hidden="true">
                <ArrowUpRight className="size-5" />
              </span>
            </Link>
          </CaseSection>
        )}

        <CaseNav
          label={t("more")}
          prev={prev && prev.id !== project.id ? { href: { pathname: "/proyectos/[slug]", params: { slug: prev.slug } }, kicker: t("prev"), title: prev.name, sub: l(prev.tagline, locale) } : undefined}
          next={next && next.id !== project.id ? { href: { pathname: "/proyectos/[slug]", params: { slug: next.slug } }, kicker: t("next"), title: next.name, sub: l(next.tagline, locale) } : undefined}
        />
      </article>
    </CaseTransition>
  );
}
