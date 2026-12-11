import { getLocale, getTranslations } from "next-intl/server";
import { publishedExperiences } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { toCardData } from "@/components/experiences/to-card-data";
import { ExperienceReel } from "@/components/experiences/ExperienceReel";
import type { Locale } from "@/types";

/**
 * Orden de prioridad de la sección. Las experiencias publicadas que no estén
 * acá (o que pasen del máximo) van a «Más experiencias».
 */
const PRIORITY = ["rally-2026", "platanus-hack-2026", "desafio-ciudadania", "stanford-deepmind", "trama-2026"];
const MAIN_MAX = 5;

/** 01 — Experiencias: la sección protagonista. */
export async function ExperienceGrid() {
  const t = await getTranslations("experiences");
  const locale = (await getLocale()) as Locale;
  const rank = (id: string) => (PRIORITY.indexOf(id) + 1 || 99);
  const sorted = publishedExperiences().sort((a, b) => rank(a.id) - rank(b.id));
  const cards = sorted.map((e, i) => toCardData(e, i, locale, (c) => t(`categories.${c}`)));
  const main = cards.filter((c) => rank(c.id) < 99).slice(0, MAIN_MAX);
  const more = cards.filter((c) => !main.includes(c));

  return (
    <section id={SECTION_IDS.experiences} aria-labelledby="experiences-title" className="theme-night scroll-mt-16 pb-16 pt-16 md:pb-24 md:pt-24">
      <div className="wrap">
      <SectionHead
        title={t("title")}
        titleId="experiences-title"
        lead={t("lead")}
        aside={<p className="mono text-muted">{t("count", { n: cards.length })}</p>}
      />
      <ExperienceReel main={main} more={more} />
      </div>
    </section>
  );
}
