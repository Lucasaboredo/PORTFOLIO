import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { cvAvailable } from "@/lib/content";
import { l } from "@/lib/utils";
import { DecodeText } from "@/components/animations/DecodeText";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { CopyEmail, ContactRow } from "./ContactClient";

/** 08 — Contacto: un cierre simple y con personalidad. */
export async function Contact() {
  const t = await getTranslations("contact");
  const locale = await getLocale();
  const hasCv = cvAvailable();

  const rows = [
    { label: "GitHub", value: `@${socialLinks.github.handle}`, href: socialLinks.github.href },
    { label: "LinkedIn", value: socialLinks.linkedin.handle, href: socialLinks.linkedin.href },
    ...(hasCv ? [{ label: "CV", value: t("cv"), href: profile.cvPath }] : []),
  ];

  return (
    <section id={SECTION_IDS.contact} aria-labelledby="contact-title" className="wrap scroll-mt-16 pb-16 pt-16 md:pb-24 md:pt-24">
      <p className="mono mb-4 text-accent">→ {t("label")}</p>
      <h2 id="contact-title" className="display text-[clamp(2.5rem,12.5vw,9.5rem)] text-ink">
        <span className="sr-only">{`${t("line1")} ${t("line2")}`}</span>
        <span aria-hidden="true">
          <DecodeText text={t("line1")} className="block" />
          <DecodeText text={t("line2")} delay={150} className="block" />
        </span>
      </h2>
      <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">{t("lead")}</p>

      <ul className="mt-10 border-t border-line">
        {rows.map((r) => (
          <ContactRow key={r.label} {...r} />
        ))}
        {socialLinks.email && (
          <li className="border-b border-line">
            <CopyEmail email={socialLinks.email.handle} href={socialLinks.email.href} copied={t("copied")} copy={t("copy")} />
          </li>
        )}
      </ul>
      <p className="mono mt-6 text-muted">{l(profile.location, locale)}</p>
    </section>
  );
}
