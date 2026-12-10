import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { experiences } from "@/data/experiences";
import { profile } from "@/data/profile";
import { getProjectBySlug, getProjectMedia, publishedProjects } from "@/lib/content";
import { absoluteUrl, alternatesFor, JsonLd } from "@/lib/seo";
import { l, ll, pad, techLabel } from "@/lib/utils";
import type { Locale } from "@/types";
import { SectionLink } from "@/components/layout/NavLink";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { DecodeText } from "@/components/animations/DecodeText";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SECTION_IDS } from "@/components/layout/nav-items";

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
      type: "article",
      title: p.name,
      description: l(p.tagline, locale),
      url: absoluteUrl(href, locale),
      ...(cover ? { images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const t = await getTranslations("projects");
  const media = getProjectMedia(project, locale as Locale);
  const highlights = ll(project.highlights, locale);
  const origin = project.experienceId ? experiences.find((e) => e.id === project.experienceId && e.published) : undefined;
  const withPages = publishedProjects().filter((p) => p.hasPage);
  const idx = withPages.findIndex((p) => p.id === project.id);
  const next = withPages[(idx + 1) % withPages.length];
  const href = { pathname: "/proyectos/[slug]" as const, params: { slug } };
  const repo = project.links?.find((x) => x.kind === "repo");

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
    <article className="pb-10">
      <JsonLd data={jsonLd} />
      <header className="wrap pt-24 md:pt-32">
        <nav aria-label={t("breadcrumb")} className="mono flex items-center gap-3 text-muted">
          <SectionLink id={SECTION_IDS.projects} className="group inline-flex items-center gap-1.5 text-ink">
            <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span className="link-u">{t("back")}</span>
          </SectionLink>
          <span aria-hidden="true">/</span>
          <span>№ {pad(idx + 1)}</span>
        </nav>

        <div className="mt-10 grid gap-10 border-t border-ink pt-5 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="mono flex flex-wrap items-center gap-3 text-muted">
              {project.status && (
                <span className="inline-flex items-center gap-1.5 text-accent">
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {t(`status.${project.status}`)}
                </span>
              )}
              {project.year && <span>{project.year}</span>}
            </p>
            <DecodeText
              as="h1"
              text={project.name}
              trigger="mount"
              className="mt-4 block text-[clamp(2.6rem,6.5vw,5rem)] font-medium leading-[1] tracking-[-0.045em] text-ink"
            />
            <p className="serif mt-5 max-w-2xl text-[1.5rem] italic leading-snug text-ink-2 md:text-[1.75rem]">
              {l(project.tagline, locale)}
            </p>
          </div>
          <dl className="self-end md:col-span-4">
            {[
              [t("context"), project.context ? l(project.context, locale) : undefined],
              [t("colYear"), project.year],
            ]
              .filter(([, v]) => !!v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line py-2.5 text-[14px]">
                  <dt className="mono pt-0.5 text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            {project.links && project.links.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-4 text-[14.5px]">
                {project.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="link-u-on text-ink">
                    {l(link.label, locale)} ↗
                  </a>
                ))}
              </div>
            )}
          </dl>
        </div>
      </header>

      {media.images.length > 0 && (
        <section aria-label={t("images")} className="wrap mt-14 md:mt-20">
          <GalleryGrid images={media.images} title={project.name} />
        </section>
      )}

      <section className="wrap mt-16 grid gap-12 md:mt-24 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="mono mb-5 text-muted">{t("about")}</h2>
          <p className="text-[1.15rem] leading-relaxed text-ink">{l(project.description, locale)}</p>
          {project.disclaimer && (
            <p className="mt-6 border-l-2 border-accent bg-highlight/60 px-4 py-3 text-[15px] text-ink">{l(project.disclaimer, locale)}</p>
          )}
          {highlights.length > 0 && (
            <ul className="mt-10 border-t border-line">
              {highlights.map((h, i) => (
                <li key={h} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-3.5 text-ink-2">
                  <span className="mono pt-1 text-accent">{pad(i + 1)}</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside className="space-y-10 md:col-span-4 md:col-start-9">
          {project.technologies.length > 0 && (
            <div>
              <h3 className="mono mb-3 border-b border-ink pb-2 text-ink">{t("colTech")}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {project.technologies.map((x) => (
                  <li key={x} className="mono border border-line bg-card px-2 py-1 text-[10.5px] text-ink-2">
                    {techLabel(x, locale)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {origin && origin.hasPage && (
            <div>
              <h3 className="mono mb-1 border-b border-ink pb-2 text-ink">{t("bornAt")}</h3>
              <Link
                href={{ pathname: "/experiencias/[slug]", params: { slug: origin.slug } }}
                className="group flex items-center justify-between gap-3 py-3 text-ink"
              >
                <span className="link-u">{l(origin.title, locale)}</span>
                <ArrowUpRight className="size-4 text-accent" aria-hidden="true" />
              </Link>
            </div>
          )}
        </aside>
      </section>

      {next && next.id !== project.id && (
        <nav aria-label={t("next")} className="wrap mt-20 md:mt-28">
          <Link
            href={{ pathname: "/proyectos/[slug]", params: { slug: next.slug } }}
            className="group block border border-line bg-paper p-6 transition-colors hover:bg-card"
          >
            <p className="mono text-muted">{t("next")}</p>
            <p className="mt-2 flex items-center justify-between gap-4 text-2xl font-medium tracking-tight text-ink">
              {next.name}
              <ArrowRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </p>
            <p className="mt-1 text-[14.5px] text-muted">{l(next.tagline, locale)}</p>
          </Link>
        </nav>
      )}
    </article>
  );
}
