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
    <footer className="relative border-t border-line bg-paper">
      <EndOfJourney label={t("end")} sub={t("endSub")} hint={t("playHint")} />

      <div className="wrap grid gap-10 border-t border-line py-10 md:grid-cols-12 md:gap-8">
        <div className="space-y-1 text-[14px] md:col-span-5">
          <p className="text-ink">{l(profile.footer.signature, locale)}</p>
          <p className="text-muted">{profile.footer.credit}</p>
        </div>
        <nav aria-label={t("navLabel")} className="md:col-span-4">
          <p className="mono mb-3 text-muted">{t("sections")}</p>
          <FooterNav items={nav} />
        </nav>
        <div className="md:col-span-3">
          <p className="mono mb-3 text-muted">{t("elsewhere")}</p>
          <FooterExternal items={external.map((s) => ({ label: s.label, href: s.href, handle: s.handle }))} />
        </div>
      </div>

      {/* En celulares deja lugar al botón flotante de Ask Luca y al área segura inferior. */}
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pb-[calc(5rem+env(safe-area-inset-bottom))] pt-5 text-[13px] sm:py-5">
        <div className="flex items-center gap-6">
          <LocalTime label={t("timeLabel")} />
          <span className="mono text-muted">© {year}</span>
        </div>
        <BackToTop label={t("backToTop")} />
      </div>
    </footer>
  );
}
