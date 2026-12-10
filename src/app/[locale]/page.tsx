import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { education } from "@/data/education";
import { getArchivePhotos, getExperienceMedia, publishedExperiences } from "@/lib/content";
import { absoluteUrl, alternatesFor, JsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { l } from "@/lib/utils";
import type { Locale } from "@/types";
import { PersonalIntro } from "@/components/sections/PersonalIntro";
import { Ribbon } from "@/components/sections/Ribbon";
import { ExperienceGrid } from "@/components/sections/ExperienceGrid";
import { ProjectIndex } from "@/components/sections/ProjectIndex";
import { About } from "@/components/sections/About";
import { Trajectory } from "@/components/sections/Trajectory";
import { TechnologyCollection } from "@/components/sections/TechnologyCollection";
import { PhotoArchive } from "@/components/sections/PhotoArchive";
import { Contact } from "@/components/sections/Contact";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { absolute: t("title") },
    description: t("description"),
    alternates: alternatesFor("/", locale),
    openGraph: { title: t("title"), description: t("description"), url: absoluteUrl("/", locale), type: "profile" },
  };
}

export default async function HomePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (await getLocale()) as Locale;
  const t = await getTranslations();
  const archive = getArchivePhotos(loc);


  const url = absoluteUrl("/", locale);
  const events = publishedExperiences()
    .filter((e) => e.hasPage)
    .map((e) => ({
      "@type": "Event",
      name: l(e.title, locale),
      location: { "@type": "Place", name: e.venue ? l(e.venue, locale) : l(e.location, locale), address: l(e.location, locale) },
      ...(e.date.length >= 7 ? { startDate: e.date } : {}),
      image: getExperienceMedia(e, loc).cover ? `${siteUrl}${getExperienceMedia(e, loc).cover!.src}` : undefined,
    }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${url}#page`, url, name: profile.name, inLanguage: locale, mainEntity: { "@id": `${url}#person` } },
      {
        "@type": "Person",
        "@id": `${url}#person`,
        name: profile.name,
        jobTitle: l(profile.role, locale),
        description: l(profile.intro.description, locale),
        url,
        image: `${siteUrl}/images/profile/hero.jpg`,
        address: { "@type": "PostalAddress", addressCountry: "AR" },
        alumniOf: { "@type": "CollegeOrUniversity", name: education.institution },
        sameAs: [socialLinks.github.href, socialLinks.linkedin.href],
        knowsAbout: ["Software development", "Artificial intelligence", "Distributed systems", "Autonomous systems", "PX4", "TypeScript", "Python"],
        performerIn: events,
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PersonalIntro />
      <Ribbon label={t("intro.ribbon")} />
      <ExperienceGrid />
      <ProjectIndex />
      <About />
      <Trajectory />
      <section id={SECTION_IDS.tech} aria-labelledby="tech-title" className="wrap scroll-mt-20 py-20 md:py-28">
        <SectionHead
          title={t("tech.title")}
          titleId="tech-title"
          lead={t("tech.lead")}
        />
        <TechnologyCollection />
      </section>
      {archive.length > 0 && (
        <section id={SECTION_IDS.archive} aria-labelledby="archive-title" className="wrap scroll-mt-20 py-20 md:py-28">
          <SectionHead
            title={t("archive.title")}
            titleId="archive-title"
            lead={t("archive.lead")}
            aside={<p className="mono text-muted">{t("archive.count", { n: archive.length })}</p>}
          />
          <PhotoArchive photos={archive} />
        </section>
      )}
      <Contact />
    </>
  );
}
