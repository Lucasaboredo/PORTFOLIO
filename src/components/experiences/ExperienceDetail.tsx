import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { projects } from "@/data/projects";
import { getExperienceMedia } from "@/lib/content";
import { formatDate, l, ll, ordinal, techLabel } from "@/lib/utils";
import { linkedinPostDate, primaryPost, sortLinks } from "@/lib/links";
import { ExternalButton, type ExternalButtonData } from "@/components/ui/ExternalButton";
import type { Experience, Locale } from "@/types";
import { DecodeText } from "@/components/animations/DecodeText";
import { Reveal } from "@/components/animations/Reveal";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { VideoEmbed } from "@/components/gallery/VideoEmbed";
import { BackLink } from "@/components/case/BackLink";
import { CaseNav, CaseSection, CaseTransition, Facts, RecognitionBand, TeamList, TechBand, type CaseTone } from "@/components/case/CaseParts";
import { SECTION_IDS } from "@/components/layout/nav-items";

/**
 * Página de detalle de una experiencia, como un case study: portada con la foto
 * principal, puestos en la banda naranja, la historia con el título fijo al
 * costado, el equipo, las tecnologías con logos y la galería. Todo bloque sin
 * datos se omite.
 */
export async function ExperienceDetail({
  experience: exp,
  prev,
  next,
}: {
  experience: Experience;
  prev?: Experience;
  next?: Experience;
}) {
  const t = await getTranslations("experience");
  const tc = await getTranslations("experiences");
  const locale = (await getLocale()) as Locale;
  const media = getExperienceMedia(exp, locale);
  const date = l(exp.dateLabel, locale);
  const location = l(exp.location, locale);
  const images = media.images.map((img) => ({ ...img, meta: [date, location].filter(Boolean).join(", ") }));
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

  const tone: CaseTone = exp.categories.includes("hackathon") ? "night" : exp.categories.includes("entrepreneurship") ? "sky" : "paper";
  const [lead, ...others] = images;
  // La foto que acompaña la participación no se repite en la galería.
  const roleShot = exp.participationPhoto ? others.find((img) => img.fileName === exp.participationPhoto) : undefined;
  const rest = others.filter((img) => img !== roleShot);
  const recognitions = (exp.recognitions ?? []).map((r) => ({
    title: l(r.title, locale),
    detail: r.detail ? l(r.detail, locale) : undefined,
    figure: r.figure ? l(r.figure, locale) : undefined,
    rank: r.rank ? ordinal(r.rank, locale) : undefined,
    href: r.href,
  }));
  const participation = l(exp.participation, locale);

  return (
    <CaseTransition>
      <article className="space-y-20 pb-20 md:space-y-28">
        {/* Portada */}
        <header className="wrap pt-[calc(5.5rem+env(safe-area-inset-top))] md:pt-28">
          <BackLink section={SECTION_IDS.experiences} label={t("back")} />
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-8">
              <p className="flex flex-wrap gap-2">
                {exp.categories.map((c) => (
                  <span key={c} className="rounded-full bg-paper-2 px-3 py-1 text-[0.85rem] font-medium text-ink-2">
                    {tc(`categories.${c}`)}
                  </span>
                ))}
              </p>
              <DecodeText
                as="h1"
                text={l(exp.title, locale)}
                trigger="mount"
                className="display mt-5 block text-[clamp(2.3rem,5.8vw,5.2rem)] leading-[0.92] text-ink [font-variation-settings:'wdth'_108] [text-wrap:balance]"
              />
              <p className="mt-6 max-w-2xl text-[1.25rem] leading-snug tracking-[-0.015em] text-ink-2 [text-wrap:pretty] md:text-[1.45rem]">{l(exp.summary, locale)}</p>
            </div>
            <div className="flex min-w-0 flex-col justify-end gap-8 lg:col-span-4">
              <Facts
                items={[
                  [t("date"), date],
                  [t("location"), location],
                  [t("venue"), exp.venue ? l(exp.venue, locale) : undefined],
                  [t("organizer"), exp.organization],
                  [t("project"), exp.projectName],
                  [t("team"), exp.team?.name ? `${exp.team.name}${exp.team.track ? ` (${exp.team.track})` : ""}` : undefined],
                ]}
              />
              {links.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {links.map((link) => (
                    <ExternalButton key={link.href} link={link} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {lead && (
          <Reveal as="section" className="wrap" y={24}>
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[32px] bg-paper-2 sm:aspect-[21/10]">
              <Image src={lead.src} alt={lead.alt} fill priority sizes="(min-width: 1320px) 1320px, 100vw" quality={85} className="object-cover" style={{ objectPosition: lead.position }} />
              {lead.caption && (
                <figcaption className="absolute bottom-4 left-4 max-w-[80%] rounded-full bg-card/90 px-3 py-1.5 text-[0.85rem] font-medium text-ink backdrop-blur-sm">{lead.caption}</figcaption>
              )}
            </figure>
          </Reveal>
        )}

        <RecognitionBand items={recognitions} />

        {/* La experiencia */}
        {story.length > 0 && (
          <CaseSection title={t("story")}>
            <div className="max-w-3xl space-y-6">
              {story.map((p, i) => (
                <Reveal
                  key={i}
                  as="p"
                  y={12}
                  delay={i * 0.05}
                  className={i === 0 ? "text-[1.3rem] leading-relaxed tracking-[-0.01em] text-ink md:text-[1.45rem]" : "text-[1.1rem] leading-relaxed text-ink-2"}
                >
                  {p}
                </Reveal>
              ))}
            </div>
            {exp.statusNote && (
              <p className="mt-8 inline-flex rounded-full bg-highlight px-4 py-2 text-[0.95rem] font-medium text-accent-ink">{l(exp.statusNote, locale)}</p>
            )}
          </CaseSection>
        )}

        {participation && (
          <CaseSection title={t("participation")}>
            <div className={roleShot ? "grid items-start gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" : undefined}>
              <p className="max-w-3xl rounded-[24px] bg-card p-6 text-[1.2rem] leading-relaxed text-ink shadow-[var(--shadow-photo)] sm:p-8">{participation}</p>
              {roleShot && (
                <figure>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-paper-2">
                    <Image src={roleShot.src} alt={roleShot.alt} fill sizes="(min-width: 768px) 30vw, 100vw" quality={85} className="object-cover" style={{ objectPosition: "50% 45%" }} />
                  </div>
                  {roleShot.caption && <figcaption className="mt-3 text-[0.95rem] leading-snug text-ink-2">{roleShot.caption}</figcaption>}
                </figure>
              )}
            </div>
          </CaseSection>
        )}

        {exp.team?.members && exp.team.members.length > 0 && (
          <CaseSection title={exp.team.name ? `${t("team")}: ${exp.team.name}` : t("team")}>
            <TeamList members={exp.team.members} meLabel={t("me")} />
          </CaseSection>
        )}

        <TechBand
          title={t("technologies")}
          tone={tone}
          items={(exp.technologies ?? []).map((x) => ({ key: techLabel(x, "en"), label: techLabel(x, locale) }))}
        />

        {rest.length > 0 && (
          <section aria-label={t("photos")} className="wrap">
            <h2 className="mb-6 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("photos")}</h2>
            <GalleryGrid images={rest} title={l(exp.title, locale)} />
          </section>
        )}

        {media.videos.length > 0 && (
          <section aria-label={t("videos")} className="wrap">
            <h2 className="mb-6 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("videos")}</h2>
            <div className="grid gap-8 md:grid-cols-2">
              {media.videos.map((v) => (
                <VideoEmbed key={v.src} video={v} />
              ))}
            </div>
          </section>
        )}

        {/* Proyecto que nació acá, publicaciones y fuentes. */}
        {(related.length > 0 || posts.length > 1 || (exp.sources?.length ?? 0) > 0) && (
          <section className="wrap grid gap-12 md:grid-cols-3 md:gap-8">
            {related.length > 0 && (
              <div>
                <h2 className="mb-4 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("relatedProject")}</h2>
                <ul className="space-y-4">
                  {related.map((p) => (
                    <li key={p.id}>
                      {p.hasPage ? (
                        <Link
                          href={{ pathname: "/proyectos/[slug]", params: { slug: p.slug } }}
                          transitionTypes={["nav-forward"]}
                          className="group inline-flex items-center gap-3 text-[1.5rem] font-bold tracking-[-0.02em] text-ink [font-variation-settings:'wdth'_108]"
                        >
                          <span className="link-u">{p.name}</span>
                          <span className="grid size-9 place-items-center rounded-full bg-accent text-night transition-transform duration-300 ease-[var(--ease-pop)] group-hover:rotate-45" aria-hidden="true">
                            <ArrowUpRight className="size-4" />
                          </span>
                        </Link>
                      ) : (
                        <p className="text-[1.5rem] font-bold tracking-[-0.02em] text-ink [font-variation-settings:'wdth'_108]">{p.name}</p>
                      )}
                      <p className="mt-1 text-[0.95rem] text-muted">{l(p.tagline, locale)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {posts.length > 1 && (
              <div>
                <h2 className="mb-4 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{t("posts")}</h2>
                <ul className="flex flex-wrap gap-2">
                  {posts.map((post) => (
                    <li key={post.href}>
                      <ExternalButton link={post} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {exp.sources && exp.sources.length > 0 && (
              <div>
                <h2 className="mb-4 flex items-center gap-2 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">
                  {t("sources")}
                  {exp.verified && (
                    <span className="inline-flex items-center text-ok" title={t("verified")}>
                      <BadgeCheck className="size-4" aria-hidden="true" />
                      <span className="sr-only">{t("verified")}</span>
                    </span>
                  )}
                </h2>
                <ul className="space-y-3">
                  {exp.sources.map((src) => (
                    <li key={src.url}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="link-u text-[0.95rem] text-ink">
                        {src.label}
                      </a>
                      {src.confirms && <p className="mt-0.5 text-[0.85rem] leading-relaxed text-muted">{src.confirms}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <CaseNav
          label={t("more")}
          prev={prev ? { href: { pathname: "/experiencias/[slug]", params: { slug: prev.slug } }, kicker: t("prev"), title: l(prev.title, locale), sub: l(prev.dateLabel, locale) } : undefined}
          next={next ? { href: { pathname: "/experiencias/[slug]", params: { slug: next.slug } }, kicker: t("next"), title: l(next.title, locale), sub: l(next.dateLabel, locale) } : undefined}
        />
      </article>
    </CaseTransition>
  );
}
