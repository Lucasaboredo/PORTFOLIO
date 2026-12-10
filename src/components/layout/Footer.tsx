import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/data/profile";
import { l } from "@/lib/utils";
import { BackToTop, EndOfJourney, LocalTime, NotesButton } from "./FooterClient";

export async function Footer() {
  const t = await getTranslations("footer");
  const locale = await getLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line bg-paper">
      <EndOfJourney label={t("end")} sub={t("endSub")} />
      <div className="wrap flex flex-col gap-4 border-t border-line py-6 text-[13px] md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-ink">{l(profile.footer.signature, locale)}</p>
          <p className="text-muted">{profile.footer.credit}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <LocalTime />
          <span className="mono text-muted">© {year}</span>
          <NotesButton label={t("notes")} />
          <BackToTop label={t("backToTop")} />
        </div>
      </div>
    </footer>
  );
}
