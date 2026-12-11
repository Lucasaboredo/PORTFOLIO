import { ArrowDown, ArrowUpRight } from "lucide-react";
import { AskLucaChip } from "@/components/chat/AskLucaChip";
import { chatEnabled } from "@/lib/chat/config";
import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { cvAvailable, publishedExperiences } from "@/lib/content";
import { readImage } from "@/lib/media";
import { l, ordinal } from "@/lib/utils";
import { SectionLink } from "@/components/layout/NavLink";
import { SECTION_IDS } from "@/components/layout/nav-items";
import type { Locale } from "@/types";
import { IntroPoster, LocationPing, SoundLink, type PosterSticker } from "./IntroClient";

/** Botón de acción sobre el naranja: píldora. La primaria es oscura; las demás, con borde. */
const PILL =
  "group flex h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,translate] duration-200 active:translate-y-px";

/** "1.º puesto en Innovación" → "puesto en Innovación" (el número ya va grande al lado). */
const withoutRank = (title: string) => title.replace(/^\s*\d+\s*(\.º|º|st|nd|rd|th)\s*/i, "");

/** Presentación: el póster naranja (ver IntroPoster). */
export async function PersonalIntro() {
  const t = await getTranslations("intro");
  const locale = (await getLocale()) as Locale;
  const photo = readImage("/images/profile/hero.jpg", t("photoAlt"), profile.intro.photoPosition);
  const hasCv = cvAvailable();
  const [first, ...rest] = profile.name.split(" ");

  const links = [
    { label: "GitHub", href: socialLinks.github.href },
    { label: "LinkedIn", href: socialLinks.linkedin.href },
    ...(hasCv ? [{ label: t("cv"), href: profile.cvPath }] : []),
  ];

  // Palmarés: cada reconocimiento con puesto, ordenado por puesto (los primeros, primero).
  const stickers: PosterSticker[] = publishedExperiences()
    .flatMap((e) =>
      (e.recognitions ?? [])
        .filter((r) => r.rank)
        .map((r) => ({
          key: `${e.id}-${r.rank}`,
          anchor: `exp-${e.id}`,
          event: e.shortTitle ?? l(e.title, locale),
          rank: ordinal(r.rank!, locale),
          label: withoutRank(l(r.title, locale)),
        })),
    )
    .sort((a, b) => Number(a.rank.n) - Number(b.rank.n))
    .slice(0, 4);

  if (!photo) return null;

  return (
    <section
      id={SECTION_IDS.intro}
      aria-labelledby="intro-title"
      className="theme-signal overflow-x-clip pb-12 pt-[calc(5.5rem+env(safe-area-inset-top))] md:pb-14 md:pt-28"
    >
      <IntroPoster
        greeting={t("greeting")}
        first={first}
        last={rest.join(" ")}
        photo={photo}
        flipLabel={t("flip")}
        askLabel={t("askLuca")}
        stickers={stickers}
        recordTitle={t("record")}
        tags={
          <>
            <LocationPing label={l(profile.location, locale)} message={t("locationEgg")} />
            <span className="tag border border-ink/25 bg-transparent text-ink">{t("study")}</span>
          </>
        }
      >
        <p className="max-w-[30rem] text-[1.1rem] leading-[1.45] tracking-[-0.012em] text-ink [text-wrap:pretty] md:text-[1.2rem]">{t("description")}</p>
        <ul className="mt-6 flex flex-wrap items-center gap-2">
          <li>
            <SectionLink id={SECTION_IDS.contact} className={`${PILL} bg-night text-night-ink hover:bg-night-ink hover:text-night`}>
              {t("contact")}
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </SectionLink>
          </li>
          {chatEnabled() && (
            // El chip usa los colores de la página clara: acá se los devolvemos.
            <li className="[--color-accent:var(--color-night-ink)] [--color-ink:var(--color-night)] [--color-paper:var(--color-night-ink)]">
              <AskLucaChip label={t("askLuca")} />
            </li>
          )}
          {links.map((link) => (
            <li key={link.label}>
              <SoundLink href={link.href} className={`${PILL} border border-ink/30 text-ink hover:border-night hover:bg-night hover:text-night-ink`}>
                {link.label}
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </SoundLink>
            </li>
          ))}
        </ul>
      </IntroPoster>
    </section>
  );
}
