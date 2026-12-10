import "server-only";
import { getExperienceMedia } from "@/lib/content";
import { linkOf, primaryPost } from "@/lib/links";
import { l, ordinal, pad } from "@/lib/utils";
import type { ExternalButtonData } from "@/components/ui/ExternalButton";
import type { Experience, Locale } from "@/types";
import type { ExperienceCardData } from "./types";

export function toCardData(
  exp: Experience,
  i: number,
  locale: Locale,
  categoryLabel: (c: string) => string,
): ExperienceCardData {
  const { images } = getExperienceMedia(exp, locale);
  const date = l(exp.dateLabel, locale);
  const location = l(exp.location, locale);
  return {
    id: exp.id,
    slug: exp.slug,
    hasPage: exp.hasPage,
    index: pad(i + 1),
    title: l(exp.title, locale),
    shortTitle: exp.shortTitle,
    project: exp.projectName,
    team: exp.team?.name,
    date,
    location,
    venue: exp.venue ? l(exp.venue, locale) : undefined,
    categories: exp.categories.map(categoryLabel),
    recognitions: (exp.recognitions ?? []).map((r) => ({
      rank: r.rank ? ordinal(r.rank, locale) : undefined,
      title: l(r.title, locale),
      detail: r.detail ? l(r.detail, locale) : undefined,
      href: r.href,
      kind: r.kind,
      figure: r.figure ? l(r.figure, locale) : undefined,
    })),
    summary: l(exp.summary, locale),
    status: exp.statusNote ? l(exp.statusNote, locale) : undefined,
    featured: !!exp.featured,
    links: cardLinks(exp),
    photos: images.map((img) => ({ ...img, meta: [date, location].filter(Boolean).join(" · "), title: l(exp.title, locale) })),
  };
}

/** Botones de la tarjeta: publicación principal de LinkedIn, repositorio y demo. */
function cardLinks(exp: Experience): ExternalButtonData[] {
  const out: ExternalButtonData[] = [];
  const post = primaryPost(exp.linkedinPosts);
  if (post) out.push({ href: post.url, kind: "linkedin" });
  const repo = linkOf(exp.links, "repo");
  if (repo) out.push({ href: repo.href, kind: "repo" });
  const demo = linkOf(exp.links, "demo");
  if (demo) out.push({ href: demo.href, kind: "demo" });
  return out.slice(0, 3);
}
