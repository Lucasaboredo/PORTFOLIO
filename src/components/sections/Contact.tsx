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
    <section id={SECTION_IDS.contact} aria-labelledby="contact-title" className="wrap scroll-mt-20 pb-16 pt-20 md:pb-24 md:pt-28">
      <div className="border-t border-ink pt-4">
        <div>
          <DecodeText
            as="h2"
            id="contact-title"
            text={l(profile.contact.title, locale)}
            className="block max-w-3xl text-[clamp(2.2rem,5.2vw,4rem)] font-medium leading-[1.02] tracking-[-0.04em] text-ink"
          />
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2">{l(profile.contact.body, locale)}</p>

          <ul className="mt-12 border-t border-line">
            {rows.map((r) => (
              <ContactRow key={r.label} {...r} />
            ))}
            {socialLinks.email && (
              <li className="border-b border-line">
                <CopyEmail email={socialLinks.email.handle} href={socialLinks.email.href} copied={t("copied")} copy={t("copy")} />
              </li>
            )}
          </ul>
          <p className="mono mt-6 text-muted">
            {l(profile.location, locale)}
          </p>
        </div>
      </div>
    </section>
  );
}
