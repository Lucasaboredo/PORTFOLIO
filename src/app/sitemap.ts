import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { publishedExperiences, publishedProjects } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  type Href = Parameters<typeof absoluteUrl>[0];
  const hrefs: Href[] = [
    "/",
    ...publishedExperiences()
      .filter((e) => e.hasPage)
      .map((e) => ({ pathname: "/experiencias/[slug]" as const, params: { slug: e.slug } })),
    ...publishedProjects()
      .filter((p) => p.hasPage)
      .map((p) => ({ pathname: "/proyectos/[slug]" as const, params: { slug: p.slug } })),
  ];
  return hrefs.map((href) => ({
    url: absoluteUrl(href, routing.defaultLocale),
    lastModified: new Date(),
    changeFrequency: href === "/" ? "monthly" : "yearly",
    priority: href === "/" ? 1 : 0.7,
    alternates: {
      languages: Object.fromEntries(routing.locales.map((loc) => [loc, absoluteUrl(href, loc)])),
    },
  }));
}
