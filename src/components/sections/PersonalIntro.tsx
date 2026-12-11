import { ArrowDown, ArrowUpRight } from "lucide-react";
import { AskLucaChip } from "@/components/chat/AskLucaChip";
import { chatEnabled } from "@/lib/chat/config";
import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { cvAvailable, publishedExperiences } from "@/lib/content";
import { readImage } from "@/lib/media";
import { l, ordinal } from "@/lib/utils";
import { DecodeText } from "@/components/animations/DecodeText";
import { SectionLink } from "@/components/layout/NavLink";
import { SECTION_IDS } from "@/components/layout/nav-items";
import type { Locale } from "@/types";
import { IntroPhoto, LocationPing, SoundLink } from "./IntroClient";

/** Botón de acción: píldora. La primaria es naranja; las demás, con borde. */
const PILL =
  "group flex h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,translate] duration-200 active:translate-y-px";

/** "1.º puesto en Innovación" → "puesto en Innovación" (el número ya va enorme al lado). */
const withoutRank = (title: string) => title.replace(/^\s*\d+\s*(\.º|º|st|nd|rd|th)\s*/i, "");

/**
 * Presentación: el nombre en una sola línea expandida, la bajada y las acciones
 * a la izquierda, la foto a la derecha y, debajo, el palmarés: los puestos
 * reales de las experiencias, con el número enorme, enlazados a cada una.
 */
export async function PersonalIntro() {
  const t = await getTranslations("intro");
  const locale = (await getLocale()) as Locale;
  const photo = readImage("/images/profile/hero.jpg", t("photoAlt"), profile.intro.photoPosition);
  const hasCv = cvAvailable();

  const links = [
    { label: "GitHub", href: socialLinks.github.href },
    { label: "LinkedIn", href: socialLinks.linkedin.href },
    ...(hasCv ? [{ label: t("cv"), href: profile.cvPath }] : []),
  ];

  // Palmarés: cada reconocimiento con puesto, ordenado por puesto (los primeros, primero).
  const record = publishedExperiences()
    .flatMap((e) =>
      (e.recognitions ?? [])
        .filter((r) => r.rank)
        .map((r) => ({
          key: `${e.id}-${r.rank}`,
          id: e.id,
          event: e.shortTitle ?? l(e.title, locale),
          rank: ordinal(r.rank!, locale),
          n: Number(r.rank),
          label: withoutRank(l(r.title, locale)),
          vote: r.kind === "vote",
        })),
    )
    .sort((a, b) => a.n - b.n)
    .slice(0, 4);

  return (
    <section id={SECTION_IDS.intro} aria-labelledby="intro-title" className="wrap pb-12 pt-[calc(5.25rem+env(safe-area-inset-top))] md:pb-16 md:pt-28">
      <div className="anim-rise mb-5 flex flex-wrap items-center gap-2 md:mb-7" style={{ animationDelay: "0.05s" }}>
        <LocationPing label={l(profile.location, locale)} message={t("locationEgg")} />
        <span className="tag border border-line-strong bg-transparent text-ink-2">{t("study")}</span>
        {profile.availability && (
          <span className="tag">
            <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" />
            {l(profile.availability, locale)}
          </span>
        )}
      </div>

      {/* El nombre ocupa el ancho del contenedor: en una línea desde tablet, en dos en el celular. */}
      <h1 id="intro-title" className="display-wide text-[clamp(3.6rem,15.5vw,5.5rem)] text-ink md:whitespace-nowrap md:text-[clamp(4rem,9.3vw,8.5rem)]">
        <span className="sr-only">{`${t("hello")} ${t("name")}`}</span>
        <span aria-hidden="true">
          <DecodeText text={t("hello")} trigger="mount" duration={500} className="block md:inline" />
          <span className="hidden md:inline"> </span>
          <DecodeText text={t("name")} trigger="mount" duration={650} delay={120} className="block md:inline" />
        </span>
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-10 md:mt-10 md:grid-cols-12 md:gap-8">
        <div className="flex min-w-0 flex-col md:col-span-7 lg:col-span-6">
          <p className="anim-rise max-w-[34rem] text-[1.15rem] leading-[1.45] tracking-[-0.012em] text-ink-2 [text-wrap:pretty] md:text-[1.3rem]" style={{ animationDelay: "0.18s" }}>
            {t("description")}
          </p>

          <ul className="anim-rise mt-8 flex flex-wrap items-center gap-2" style={{ animationDelay: "0.28s" }}>
            <li>
              <SectionLink id={SECTION_IDS.contact} className={`${PILL} bg-accent text-ink hover:bg-ink hover:text-paper`}>
                {t("contact")}
                <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </SectionLink>
            </li>
            {chatEnabled() && (
              <li>
                <AskLucaChip label={t("askLuca")} />
              </li>
            )}
            {links.map((link) => (
              <li key={link.label}>
                <SoundLink href={link.href} className={`${PILL} border border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-paper`}>
                  {link.label}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </SoundLink>
              </li>
            ))}
          </ul>

          {/* Palmarés: los puestos reales, con el número como protagonista. */}
          {record.length > 0 && (
            <div className="anim-rise mt-auto pt-12" style={{ animationDelay: "0.38s" }}>
              <h2 className="mono mb-3 text-muted">{t("record")}</h2>
              <ol className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                {record.map((r) => (
                  <li key={r.key} className="min-w-0">
                    <SectionLink id={`exp-${r.id}`} className="group block rounded-sm">
                      <span className="display-wide block text-[clamp(2.6rem,6vw,3.6rem)] text-accent transition-transform duration-300 ease-[var(--ease-pop)] group-hover:-translate-y-1">
                        {r.rank.n}
                        <span className="align-top text-[0.42em]">{r.rank.s}</span>
                      </span>
                      <span className="mt-2 block text-[0.9rem] font-medium leading-tight text-ink [text-wrap:balance]">{r.label}</span>
                      <span className="mono mt-1 block text-muted transition-colors group-hover:text-ink">{r.event}</span>
                    </SectionLink>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="md:col-span-5 lg:col-span-5 lg:col-start-8">{photo && <IntroPhoto photo={photo} flipLabel={t("flip")} askLabel={t("askLuca")} />}</div>
      </div>
    </section>
  );
}
