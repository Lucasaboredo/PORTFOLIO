import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { readImage } from "@/lib/media";
import { ll } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { Reveal } from "@/components/animations/Reveal";
import { Scramble } from "@/components/animations/Scramble";
import { TiltPhoto } from "./TiltPhoto";

/** 03 — Sobre mí: el texto de Luca, intereses y fotos. */
export async function About() {
  const t = await getTranslations("about");
  const locale = await getLocale();
  const paragraphs = ll(profile.about.paragraphs, locale).slice(0, 3);
  const interests = ll(profile.about.interests, locale);
  const photos = profile.about.photos
    .map((p, i) => readImage(p.src, t(i === 0 ? "photoAlt1" : "photoAlt2"), p.position))
    .filter((p) => !!p);

  return (
    <section id={SECTION_IDS.about} aria-labelledby="about-title" className="wrap scroll-mt-16 py-12 md:py-16">
      <SectionHead index="03" title={t("title")} titleId="about-title" />

      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-8">
          <div className="space-y-5">
            {paragraphs.map((p, i) => (
              <Reveal
                key={i}
                as="p"
                delay={i * 0.06}
                y={14}
                className={
                  i === 0
                    ? "text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.2] tracking-[-0.025em] text-ink"
                    : "max-w-2xl text-[1.075rem] leading-relaxed text-ink-2"
                }
              >
                {p}
              </Reveal>
            ))}
          </div>

          <div className="mt-9">
            <p className="mono mb-3 text-muted">{t("interestsLabel")}</p>
            <ul className="flex flex-wrap gap-1.5">
              {interests.map((x, i) => (
                <li key={x}>
                  <span className="tag h-8 px-3 transition-colors hover:bg-ink hover:text-paper">
                    <span className="text-accent" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Scramble text={x} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {photos.length > 0 && (
          <div className="relative mx-auto h-[25rem] w-full max-w-sm md:col-span-4 md:h-[27rem] md:max-w-none">
            {photos[0] && (
              <TiltPhoto photo={photos[0]} tilt={-1.5} aspect="aspect-[4/5]" caption={t("caption1")} className="absolute left-0 top-0 w-[68%]" />
            )}
            {photos[1] && (
              <TiltPhoto photo={photos[1]} tilt={2.5} aspect="aspect-[4/5]" caption={t("caption2")} className="absolute bottom-0 right-0 w-[52%]" />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
