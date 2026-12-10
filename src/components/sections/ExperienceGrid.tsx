import { getLocale, getTranslations } from "next-intl/server";
import { publishedExperiences } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { toCardData } from "@/components/experiences/to-card-data";
import { ExperienceEntry, ExperienceNote } from "@/components/experiences/ExperienceEntry";
import type { Locale } from "@/types";

/** 02 — Hackathons, eventos y experiencias: la sección central. */
export async function ExperienceGrid() {
  const t = await getTranslations("experiences");
  const locale = (await getLocale()) as Locale;
  const cards = publishedExperiences().map((e, i) => toCardData(e, i, locale, (c) => t(`categories.${c}`)));

  const withPhotos = cards.filter((c) => c.photos.length > 0);
  const textOnly = cards.filter((c) => c.photos.length === 0);
  const [lead, ...rest] = withPhotos;

  return (
    <section id={SECTION_IDS.experiences} aria-labelledby="experiences-title" className="wrap scroll-mt-20 py-20 md:py-28">
      <SectionHead
        title={t("title")}
        titleId="experiences-title"
        lead={t("lead")}
        aside={<p className="mono text-muted">{t("count", { n: cards.length })}</p>}
      />

      <div className="space-y-16 md:space-y-24">
        {lead && <ExperienceEntry data={lead} layout="wide" />}
        {rest.length > 0 && (
          <div className="grid gap-16 md:grid-cols-2 md:gap-x-12 md:gap-y-20">
            {rest.map((c, i) => (
              <ExperienceEntry key={c.id} data={c} layout="column" offset={i % 2 === 1} />
            ))}
          </div>
        )}
        {textOnly.length > 0 && (
          <ul className="border-t border-line">
            {textOnly.map((c) => (
              <ExperienceNote key={c.id} data={c} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
