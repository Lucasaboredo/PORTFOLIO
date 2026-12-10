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

/** 01 — Presentación personal: compacta y editorial (no ocupa toda la pantalla). */
export async function PersonalIntro() {
  const t = await getTranslations("intro");
  const locale = await getLocale();
  const photo = readImage("/images/profile/hero.jpg", t("photoAlt"), profile.intro.photoPosition);
  const hasCv = cvAvailable();

  const links = [
    { label: "GitHub", href: socialLinks.github.href, external: true },
    { label: "LinkedIn", href: socialLinks.linkedin.href, external: true },
    ...(hasCv ? [{ label: t("cv"), href: profile.cvPath, external: true }] : []),
  ];

  return (
    <section id={SECTION_IDS.intro} aria-labelledby="intro-title" className="wrap pb-14 pt-24 md:pb-20 md:pt-32">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col md:col-span-7 md:pr-6">
          <div className="anim-rise mb-8 flex flex-wrap items-center gap-x-5 gap-y-2" style={{ animationDelay: "0.05s" }}>
            <LocationPing
              label={l(profile.location, locale)}
              message={t("locationEgg")}
            />
            {profile.availability && (
              <span className="mono flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-ink">
                <span className="size-1.5 rounded-full bg-[#1f9d55]" aria-hidden="true" />
                {l(profile.availability, locale)}
              </span>
            )}
          </div>

          <DecodeText
            as="h1"
            text={l(profile.intro.greeting, locale)}
            id="intro-title"
            trigger="mount"
            duration={650}
            className="block text-[clamp(2.9rem,7.4vw,5.6rem)] font-medium leading-[0.95] tracking-[-0.045em] text-ink"
          />

          <p
            className="anim-rise mt-7 max-w-xl text-[1.2rem] leading-snug tracking-[-0.01em] text-ink md:text-[1.35rem]"
            style={{ animationDelay: "0.15s" }}
          >
            {l(profile.intro.description, locale)}
          </p>
          <p className="anim-rise mt-4 max-w-lg leading-relaxed text-muted" style={{ animationDelay: "0.22s" }}>
            {l(profile.intro.body, locale)}
          </p>

          <ul
            className="anim-rise mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink"
            style={{ animationDelay: "0.3s" }}
            aria-label={t("interests")}
          >
            {profile.intro.interests.map((tag, i) => (
              <li key={tag} className="flex items-center gap-2">
                {i > 0 && (
                  <span className="text-faint" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="serif text-[1.05rem] italic">{tag}</span>
              </li>
            ))}
          </ul>

          <div className="anim-rise mt-auto pt-10" style={{ animationDelay: "0.38s" }}>
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
              {links.map((link) => (
                <li key={link.label}>
                  <SoundLink href={link.href} className="link-u-on group inline-flex items-center gap-1 text-ink">
                    {link.label}
                    <span aria-hidden="true" className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      ↗
                    </span>
                  </SoundLink>
                </li>
              ))}
              <li>
                <SectionLink id={SECTION_IDS.contact} className="link-u-on inline-flex items-center gap-1 text-ink">
                  {t("contact")}
                  <span aria-hidden="true" className="text-muted">
                    ↓
                  </span>
                </SectionLink>
              </li>
            </ul>
            <p className="mono mt-6 flex items-center gap-2 text-muted">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="ping absolute inset-0 rounded-full bg-accent" />
                <span className="relative size-1.5 rounded-full bg-accent" />
              </span>
              {l(profile.now, locale)}
            </p>
          </div>
        </div>

        <div className="md:col-span-5">
          {photo && (
            <IntroPhoto
              photo={photo}
              caption={l(profile.intro.photoCaption, locale)}
              egg={t("photoEgg")}
              markLabel={t("markLabel")}
            />
          )}
        </div>
      </div>
    </section>
  );
}
