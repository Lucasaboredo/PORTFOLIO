import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="wrap flex min-h-[78svh] flex-col justify-center pt-28">
      <p className="mono text-accent">404 — {t("label")}</p>
      <h1 className="mt-5 max-w-[18ch] text-[clamp(2.6rem,6vw,4.5rem)] font-medium leading-[1] tracking-[-0.04em] text-ink">
        {t("title")}
      </h1>
      <p className="serif mt-5 max-w-md text-xl italic text-muted">{t("body")}</p>
      <Link href="/" className="link-u-on mt-10 w-fit text-ink">
        ← {t("home")}
      </Link>
    </section>
  );
}
