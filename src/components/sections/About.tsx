import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { education } from "@/data/education";
import { readImage } from "@/lib/media";
import { l, ll } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { Reveal } from "@/components/animations/Reveal";
import { TiltPhoto } from "./TiltPhoto";

/** 04 — Sobre mí: texto personal + dos fotografías superpuestas. */
export async function About() {
  const t = await getTranslations("about");
  const locale = await getLocale();
  const paragraphs = ll(profile.about.paragraphs, locale);
  const photos = profile.about.photos
    .map((p, i) => readImage(p.src, t(`photoAlt${i + 1}` as "photoAlt1"), p.position))
    .filter((p) => !!p);

  const facts = [
    [t("factBase"), l(profile.location, locale)],
    [t("factStudy"), `${education.institutionShort} — ${l(education.degree, locale)}`],
    [t("factNow"), t("factNowValue")],
  ];

  return (
    <section id={SECTION_IDS.about} aria-labelledby="about-title" className="wrap scroll-mt-20 py-20 md:py-28">
      <SectionHead title={l(profile.about.title, locale)} titleId="about-title" />


      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6 md:col-start-4">
          <div className="space-y-5 text-[1.075rem] leading-relaxed text-ink-2">
            {paragraphs.map((p, i) => (
              <Reveal key={i} as="p" delay={i * 0.05} y={14} className={i === 0 ? "text-[1.2rem] leading-snug text-ink" : undefined}>
                {p}
              </Reveal>
            ))}
          </div>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3 text-[14px]">
                <dt className="mono pt-0.5 text-muted">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {photos.length > 0 && (
          <div className="relative mx-auto h-[26rem] w-full max-w-sm md:col-span-3 md:h-auto md:max-w-none">
            {photos[0] && (
              <TiltPhoto photo={photos[0]} className="absolute left-0 top-0 w-[72%] md:relative md:w-full" tilt={-2.5} caption={t("caption1")} />
            )}
            {photos[1] && (
              <TiltPhoto
                photo={photos[1]}
                className="absolute bottom-0 right-0 w-[64%] md:-ml-10 md:mt-[-3rem] md:w-[95%] md:relative"
                tilt={3}
                aspect="aspect-[4/3]"
                caption={t("caption2")}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
