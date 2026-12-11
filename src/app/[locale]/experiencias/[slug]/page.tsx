import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getExperienceBySlug, getExperienceMedia, publishedExperiences } from "@/lib/content";
import { alternatesFor, absoluteUrl, JsonLd, ogBase, ogImage } from "@/lib/seo";
import { l } from "@/lib/utils";
import { profile } from "@/data/profile";
import type { Locale } from "@/types";
import { ExperienceDetail } from "@/components/experiences/ExperienceDetail";

type Params = Promise<{ locale: string; slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    publishedExperiences()
      .filter((e) => e.hasPage)
      .map((e) => ({ locale, slug: e.slug })),
  );
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const exp = getExperienceBySlug(slug);
  if (!exp) return {};
  const href = { pathname: "/experiencias/[slug]" as const, params: { slug } };
  const media = getExperienceMedia(exp, locale as Locale);
  const title = exp.projectName ? `${l(exp.title, locale)} — ${exp.projectName}` : l(exp.title, locale);
  return {
    title,
    description: l(exp.summary, locale),
    alternates: alternatesFor(href, locale),
    openGraph: {
      ...ogBase(locale),
      type: "article",
      title,
      description: l(exp.summary, locale),
      url: absoluteUrl(href, locale),
      // Sin foto de portada, la del sitio (si no, la página se quedaría sin imagen).
      images: [media.cover ? { url: media.cover.src, width: media.cover.width, height: media.cover.height, alt: media.cover.alt } : ogImage(locale)],
    },
  };
}

export default async function ExperiencePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const exp = getExperienceBySlug(slug);
  if (!exp) notFound();
  await getTranslations("experience");

  const withPages = publishedExperiences().filter((e) => e.hasPage);
  const i = withPages.findIndex((e) => e.id === exp.id);
  const next = withPages.length > 1 ? withPages[(i + 1) % withPages.length] : undefined;
  const prev = withPages.length > 1 ? withPages[(i - 1 + withPages.length) % withPages.length] : undefined;
  const href = { pathname: "/experiencias/[slug]" as const, params: { slug } };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: l(exp.title, locale),
    description: l(exp.summary, locale),
    url: absoluteUrl(href, locale),
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: exp.venue ? l(exp.venue, locale) : l(exp.location, locale), address: l(exp.location, locale) },
    ...(exp.date.length >= 7 ? { startDate: exp.date } : {}),
    ...(exp.organization ? { organizer: { "@type": "Organization", name: exp.organization } } : {}),
    performer: { "@type": "Person", name: profile.name },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <ExperienceDetail experience={exp} prev={prev && prev.id !== exp.id ? prev : undefined} next={next && next.id !== exp.id ? next : undefined} />
    </>
  );
}
