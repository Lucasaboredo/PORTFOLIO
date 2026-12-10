import { AskLucaChip } from "@/components/chat/AskLucaChip";
import { chatEnabled } from "@/lib/chat/config";
import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { cvAvailable } from "@/lib/content";
import { readImage } from "@/lib/media";
import { l } from "@/lib/utils";
import { DecodeText } from "@/components/animations/DecodeText";
import { SectionLink } from "@/components/layout/NavLink";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { IntroPhoto, LocationPing, SoundLink } from "./IntroClient";

/**
 * Presentación: titular enorme en dos líneas, bajada corta, enlaces en
 * etiquetas mono y la foto como un archivo abierto. No ocupa una pantalla
 * completa: las experiencias asoman enseguida.
 */
export async function PersonalIntro() {
  const t = await getTranslations("intro");
  const locale = await getLocale();
  const photo = readImage("/images/profile/hero.jpg", t("photoAlt"), profile.intro.photoPosition);
  const hasCv = cvAvailable();

  const links = [
    { label: "GitHub", href: socialLinks.github.href },
    { label: "LinkedIn", href: socialLinks.linkedin.href },
    ...(hasCv ? [{ label: t("cv"), href: profile.cvPath }] : []),
  ];

  return (
    <section id={SECTION_IDS.intro} aria-labelledby="intro-title" className="wrap pb-10 pt-[calc(5rem+env(safe-area-inset-top))] md:pb-14 md:pt-24">
      <div className="grid items-end gap-8 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-8">
          <div className="anim-rise mb-6 flex flex-wrap items-center gap-2" style={{ animationDelay: "0.05s" }}>
            <LocationPing label={l(profile.location, locale)} message={t("locationEgg")} />
            <span className="tag border-line-strong text-ink-2">{t("study")}</span>
            {profile.availability && (
              <span className="tag">
                <span className="size-1.5 bg-[#1f9d55]" aria-hidden="true" />
                {l(profile.availability, locale)}
              </span>
            )}
          </div>

          <h1 id="intro-title" className="display text-[clamp(4rem,12.5vw,10.5rem)] text-ink">
            <span className="sr-only">{`${t("hello")} ${t("name")}`}</span>
            <span aria-hidden="true">
              <DecodeText text={t("hello")} trigger="mount" duration={500} className="block" />
              <DecodeText text={t("name")} trigger="mount" duration={650} delay={120} className="block" />
            </span>
          </h1>

          <p
            className="anim-rise mt-6 max-w-[36rem] border-l border-line pl-4 text-[1.1rem] leading-snug tracking-[-0.01em] text-ink-2 md:text-[1.25rem]"
            style={{ animationDelay: "0.18s" }}
          >
            {t("description")}
          </p>

          <ul className="anim-rise mt-7 flex flex-wrap items-center gap-1.5" style={{ animationDelay: "0.28s" }}>
            {links.map((link) => (
              <li key={link.label}>
                <SoundLink
                  href={link.href}
                  className="group mono flex h-9 items-center gap-2 bg-paper-2 px-3 text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  {link.label}
                  <span aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    ↗
                  </span>
                </SoundLink>
              </li>
            ))}
            {chatEnabled() && (
              <li>
                <AskLucaChip label={t("askLuca")} />
              </li>
            )}
            <li>
              <SectionLink
                id={SECTION_IDS.contact}
                className="group mono flex h-9 items-center gap-2 bg-accent px-3 text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                {t("contact")}
                <span aria-hidden="true" className="transition-transform group-hover:translate-y-0.5">
                  ↓
                </span>
              </SectionLink>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          {photo && <IntroPhoto photo={photo} />}
        </div>
      </div>
    </section>
  );
}
