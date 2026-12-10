import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { projects } from "@/data/projects";
import { getExperienceMedia } from "@/lib/content";
import { formatDate, l, ll, ordinal, pad, techLabel } from "@/lib/utils";
import { linkedinPostDate, primaryPost, sortLinks } from "@/lib/links";
import { ExternalButton, type ExternalButtonData } from "@/components/ui/ExternalButton";
import type { Experience, Locale } from "@/types";
import { DecodeText } from "@/components/animations/DecodeText";
import { Reveal } from "@/components/animations/Reveal";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { RecognitionBadge } from "./RecognitionBadge";
import { VideoEmbed } from "@/components/gallery/VideoEmbed";
import { SectionLink } from "@/components/layout/NavLink";
import { SECTION_IDS } from "@/components/layout/nav-items";

/** Página de detalle de una experiencia. Todo bloque sin datos se omite. */
export async function ExperienceDetail({
  experience: exp,
  number,
  next,
}: {
  experience: Experience;
  number: number;
  next?: Experience;
}) {
  const t = await getTranslations("experience");
  const tc = await getTranslations("experiences");
  const locale = (await getLocale()) as Locale;
  const media = getExperienceMedia(exp, locale);
  const date = l(exp.dateLabel, locale);
  const location = l(exp.location, locale);
  const images = media.images.map((img) => ({ ...img, meta: [date, location].filter(Boolean).join(" · ") }));
  const story = ll(exp.story, locale);

  // Enlaces: la publicación principal de LinkedIn primero, luego repo, demo, sitio oficial…
  const postDate = (url: string, date?: string) => formatDate(date ?? linkedinPostDate(url), locale);
  const primary = primaryPost(exp.linkedinPosts);
  const links: ExternalButtonData[] = [
    ...(primary ? [{ href: primary.url, kind: "linkedin" as const, meta: postDate(primary.url, primary.date) }] : []),
    ...sortLinks(exp.links ?? []).map((x) => ({ href: x.href, kind: x.kind ?? "other", label: l(x.label, locale) })),
  ];
  // Todas las publicaciones (solo se listan si hay más de una).
  const posts: ExternalButtonData[] = (exp.linkedinPosts ?? []).map((x) => ({
    href: x.url,
    kind: "linkedin",
    label: l(x.title, locale),
    meta: postDate(x.url, x.date),
  }));
  const related = (exp.relatedProjects ?? [])
    .map((id) => projects.find((p) => p.id === id && p.published))
    .filter((p) => !!p);

  const meta: [string, string | undefined][] = [
    [t("date"), date],
    [t("location"), location],
    [t("venue"), exp.venue ? l(exp.venue, locale) : undefined],
    [t("organizer"), exp.organization],
    [t("project"), exp.projectName],
    [t("team"), exp.team?.name ? `${exp.team.name}${exp.team.track ? ` · ${exp.team.track}` : ""}` : undefined],
  ];

  return (
    <article className="pb-10">
      <header className="wrap pt-[calc(5.5rem+env(safe-area-inset-top))] md:pt-32">
        <nav aria-label={t("breadcrumb")} className="mono flex items-center gap-3 text-muted">
          <SectionLink id={SECTION_IDS.experiences} className="group inline-flex items-center gap-1.5 text-ink">
            <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span className="link-u">{t("back")}</span>
          </SectionLink>
          <span aria-hidden="true">/</span>
          <span>№ {pad(number)}</span>
        </nav>

        <div className="mt-10 grid grid-cols-1 gap-10 border-t border-line pt-5 md:grid-cols-12">
          <div className="min-w-0 md:col-span-8">
            <p className="mono text-muted">
              {exp.categories.map((c) => tc(`categories.${c}`)).join(" · ")}
            </p>
            <DecodeText
              as="h1"
              text={l(exp.title, locale)}
              trigger="mount"
              className="display mt-4 block text-[clamp(2.8rem,7vw,5.6rem)] text-ink"
            />
            <p className="mt-5 max-w-2xl text-[1.2rem] leading-snug tracking-[-0.015em] text-ink-2 md:text-[1.4rem]">
              {l(exp.summary, locale)}
            </p>
          </div>
          <dl className="self-end md:col-span-4">
            {meta
              .filter(([, v]) => !!v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-b border-line py-2.5 text-[14px]">
                  <dt className="mono pt-0.5 text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
          </dl>
        </div>

        {exp.recognitions && exp.recognitions.length > 0 && (
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {exp.recognitions.map((r) => (
              <li key={l(r.title, locale)}>
                <RecognitionBadge
                  size="lg"
                  r={{
                    title: l(r.title, locale),
                    detail: r.detail ? l(r.detail, locale) : undefined,
                    rank: r.rank ? ordinal(r.rank, locale) : undefined,
                    href: r.href,
                    kind: r.kind,
                    figure: r.figure ? l(r.figure, locale) : undefined,
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </header>

      {images.length > 0 && (
        <section aria-label={t("photos")} className="wrap mt-14 md:mt-20">
          <p className="mono mb-4 flex justify-between text-muted">
            <span>{t("photos")}</span>
            <span>{pad(images.length)}</span>
          </p>
          <GalleryGrid images={images} title={l(exp.title, locale)} />
        </section>
      )}

      <section className="wrap mt-16 grid grid-cols-1 gap-12 md:mt-24 md:grid-cols-12">
        <div className="min-w-0 md:col-span-7">
          <h2 className="mono mb-5 text-muted">{t("story")}</h2>
          <div className="space-y-5 text-[1.1rem] leading-relaxed text-ink-2">
            {story.map((p, i) => (
              <Reveal key={i} as="p" y={12} delay={i * 0.05}>
                {p}
              </Reveal>
            ))}
          </div>
          {l(exp.participation, locale) && (
            <div className="mt-10 border-l-2 border-accent pl-5">
              <h3 className="mono mb-2 text-muted">{t("participation")}</h3>
              <p className="text-lg leading-relaxed text-ink">{l(exp.participation, locale)}</p>
            </div>
          )}
          {exp.statusNote && (
            <p className="mono mt-8 flex items-center gap-2 text-accent">
              <span className="size-1.5 bg-accent" aria-hidden="true" />
              {l(exp.statusNote, locale)}
            </p>
          )}
        </div>

        <aside className="space-y-10 md:col-span-4 md:col-start-9">
          {exp.technologies && exp.technologies.length > 0 && (
            <div>
              <h3 className="mono mb-3 border-b border-line pb-2 text-ink">{t("technologies")}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {exp.technologies.map((x) => (
                  <li key={x} className="mono bg-paper-2 px-2 py-1 text-[10.5px] text-ink-2">
                    {techLabel(x, locale)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {exp.team?.members && exp.team.members.length > 0 && (
            <div>
              <h3 className="mono mb-1 border-b border-line pb-2 text-ink">
                {t("team")} {exp.team.name && <span className="text-muted">— {exp.team.name}</span>}
              </h3>
              <ul>
                {exp.team.members.map((m) => (
                  <li key={m.name} className="flex justify-between border-b border-line py-2 text-[14.5px] text-ink">
                    {m.url ? (
                      <a href={m.url} target="_blank" rel="noopener noreferrer" className="link-u">
                        {m.name}
                      </a>
                    ) : (
                      m.name
                    )}
                    {m.isMe && <span className="mono text-accent">{t("me")}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {links.length > 0 && (
            <div>
              <h3 className="mono mb-1 border-b border-line pb-2 text-ink">{t("links")}</h3>
              <ul>
                {links.map((link) => (
                  <li key={link.href} className="border-b border-line">
                    <ExternalButton variant="row" link={link} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {posts.length > 1 && (
            <div>
              <h3 className="mono mb-1 border-b border-line pb-2 text-ink">{t("posts")}</h3>
              <ul>
                {posts.map((post) => (
                  <li key={post.href} className="border-b border-line">
                    <ExternalButton variant="row" link={post} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {exp.sources && exp.sources.length > 0 && (
            <div>
              <h3 className="mono mb-1 flex items-center justify-between border-b border-line pb-2 text-ink">
                {t("sources")}
                {exp.verified && (
                  <span className="inline-flex items-center gap-1 text-accent" title={t("verified")}>
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">{t("verified")}</span>
                  </span>
                )}
              </h3>
              <ul>
                {exp.sources.map((src) => (
                  <li key={src.url} className="border-b border-line py-2.5">
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="link-u text-[13.5px] text-ink-2">
                      {src.label}
                    </a>
                    {src.confirms && <p className="mono mt-1 text-[10.5px] leading-relaxed text-muted">{src.confirms}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {media.videos.length > 0 && (
        <section aria-label={t("videos")} className="wrap mt-16 md:mt-24">
          <h2 className="mono mb-4 text-muted">{t("videos")}</h2>
          <div className="grid gap-8 md:grid-cols-2">
            {media.videos.map((v) => (
              <VideoEmbed key={v.src} video={v} />
            ))}
          </div>
        </section>
      )}

      <nav aria-label={t("more")} className="wrap mt-20 grid gap-px border border-line bg-line md:mt-28 md:grid-cols-2">
        {related.map((p) => (
          <div key={p.id} className="bg-paper p-6">
            <p className="mono text-muted">{t("relatedProject")}</p>
            {p.hasPage ? (
              <Link
                href={{ pathname: "/proyectos/[slug]", params: { slug: p.slug } }}
                className="group mt-2 flex items-center justify-between gap-4 text-2xl font-medium tracking-tight text-ink"
              >
                {p.name}
                <ArrowUpRight className="size-5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ) : (
              <p className="mt-2 text-2xl font-medium tracking-tight text-ink">{p.name}</p>
            )}
            <p className="mt-1 text-[14.5px] text-muted">{l(p.tagline, locale)}</p>
          </div>
        ))}
        {next && (
          <Link
            href={{ pathname: "/experiencias/[slug]", params: { slug: next.slug } }}
            className="group bg-paper p-6 transition-colors hover:bg-card"
          >
            <p className="mono text-muted">{t("next")}</p>
            <p className="mt-2 flex items-center justify-between gap-4 text-2xl font-medium tracking-tight text-ink">
              {l(next.title, locale)}
              <ArrowRight className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </p>
            <p className="mt-1 text-[14.5px] text-muted">{l(next.dateLabel, locale)}</p>
          </Link>
        )}
      </nav>
    </article>
  );
}
