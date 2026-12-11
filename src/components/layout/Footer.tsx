import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";
import { l } from "@/lib/utils";
import { NAV_ITEMS, SECTION_IDS } from "./nav-items";
import { BackToTop, EndOfJourney, FooterExternal, FooterNav, LocalTime } from "./FooterClient";

export async function Footer() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");
  const locale = await getLocale();
  const year = new Date().getFullYear();

  const nav = [
    ...NAV_ITEMS.map((item) => ({ id: item.id, label: tn(item.key) })),
    { id: SECTION_IDS.contact, label: tn("contact") },
  ];
  const external = [socialLinks.github, socialLinks.linkedin, socialLinks.email].filter((s) => !!s);

  return (
    <footer className="theme-night relative mt-10 rounded-t-[36px] bg-paper text-ink md:rounded-t-[48px]">
      <div className="wrap grid gap-12 pt-14 md:grid-cols-12 md:gap-8 md:pt-20">
        {/* Cierre: la marca que se toca y la despedida. */}
        <div className="md:col-span-5">
          <EndOfJourney hint={t("playHint")} />
          <p className="mono mt-5 text-muted">{t("playHint")}</p>
        </div>
        <div className="md:col-span-6 md:col-start-7 md:self-end">
          <p className="display text-[clamp(1.9rem,3.6vw,3rem)] text-ink [text-wrap:balance]">{t("end")}</p>
          <p className="mt-2 text-[1rem] text-muted">{t("endSub")}</p>
        </div>
      </div>

      <div className="wrap mt-14 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-8">
        <nav aria-label={t("navLabel")} className="md:col-span-5">
          <p className="mb-3 text-[0.95rem] font-semibold text-muted">{t("sections")}</p>
          <FooterNav items={nav} />
        </nav>
        <div className="md:col-span-3">
          <p className="mb-3 text-[0.95rem] font-semibold text-muted">{t("elsewhere")}</p>
          <FooterExternal items={external.map((s) => ({ label: s.label, href: s.href, handle: s.handle }))} />
        </div>
        <div className="space-y-1 text-[0.95rem] md:col-span-4 md:text-right">
          <p className="text-ink">{l(profile.footer.signature, locale)}</p>
          <p className="text-muted">{profile.footer.credit}</p>
        </div>
      </div>

      {/* Firma grande al pie. */}
      <p aria-hidden="true" className="wrap display-wide mt-14 select-none whitespace-nowrap text-[clamp(2.4rem,9.4vw,8.4rem)] leading-[0.86] text-paper-2 max-sm:whitespace-normal md:mt-20">
        Luca Saboredo
      </p>

      {/* En celulares deja lugar al botón flotante de Ask Luca y al área segura inferior. */}
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-6 text-[0.875rem] sm:pb-8">
        <div className="flex items-center gap-6">
          <LocalTime label={t("timeLabel")} />
          <span className="mono text-muted">© {year}</span>
        </div>
        <BackToTop label={t("backToTop")} />
      </div>
    </footer>
  );
}
