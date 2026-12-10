import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { education } from "@/data/education";
import { certifications } from "@/data/certifications";
import { getClientsWithMedia, publishedExperiences } from "@/lib/content";
import { l, ll } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { FeaturedWork } from "@/components/work/FeaturedWork";
import type { Locale } from "@/types";

/**
 * Trayectoria: el trabajo profesional como protagonista (caso destacado +
 * otros trabajos con capturas reales) y, debajo, formación e investigación.
 */
export async function Trajectory() {
  const t = await getTranslations("trajectory");
  const locale = (await getLocale()) as Locale;
  const clients = getClientsWithMedia(locale);
  const featured = clients.filter((c) => c.featured && (c.images.length > 0 || c.mobile.length > 0));
  const others = clients.filter((c) => !featured.includes(c));
  const certs = certifications.filter((c) => c.published);
  const research = publishedExperiences().filter((e) => e.categories.includes("research"));

  return (
    <section id={SECTION_IDS.journey} aria-labelledby="journey-title" className="wrap scroll-mt-20 py-20 md:py-28">
      <SectionHead title={t("title")} titleId="journey-title" lead={t("lead")} />

      <div className="space-y-6">
        {featured.map((c) => (
          <FeaturedWork
            key={c.id}
            work={{
              id: c.id,
              name: c.name,
              sector: l(c.sector, locale),
              description: l(c.description, locale),
              note: c.note ? l(c.note, locale) : undefined,
              credit: c.credit ? l(c.credit, locale) : undefined,
              highlights: c.highlights ? ll(c.highlights, locale) : [],
              stack: c.stack ?? [],
              link: c.links[0],
              desktop: c.images,
              mobile: c.mobile,
            }}
          />
        ))}
      </div>

      {others.length > 0 && (
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {others.map((c) => {
            const shot = c.images[0];
            return (
              <li key={c.id} className="group flex flex-col border border-line bg-paper p-3 transition-colors hover:bg-card">
                {shot && (
                  <a
                    href={c.links[0]?.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block overflow-hidden rounded-md border border-line-strong bg-paper-2"
                  >
                    <span className="flex gap-1 border-b border-line px-2 py-1.5">
                      <span className="size-1.5 rounded-full bg-line-strong" />
                      <span className="size-1.5 rounded-full bg-line-strong" />
                      <span className="size-1.5 rounded-full bg-line-strong" />
                    </span>
                    <span className="relative block aspect-[16/10] overflow-hidden">
                      <Image
                        src={shot.src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 360px, 92vw"
                        quality={72}
                        className="object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                      />
                    </span>
                  </a>
                )}
                <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                  <p className="mono text-muted">{l(c.sector, locale)}</p>
                  <h3 className="mt-1.5 text-xl font-medium tracking-tight text-ink">{c.name}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{l(c.description, locale)}</p>
                  <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-[13.5px]">
                    {c.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="link-u-on text-ink">
                          {link.label} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-16 grid gap-14 md:mt-24 md:grid-cols-2 md:gap-12">
        {/* Formación + certificaciones */}
        <div>
          <h3 className="mono border-b border-ink pb-2 text-ink">{t("education")}</h3>
          <article className="border-b border-line py-6">
            <p className="mono text-muted">
              {education.period}
              {t("present")} · {t("expected", { year: education.expectedEnd })}
            </p>
            <h4 className="mt-2 text-xl font-medium tracking-tight text-ink">{l(education.degree, locale)}</h4>
            <p className="mt-1 text-[15px] text-ink-2">{education.institution}</p>
            <p className="text-[15px] text-muted">{l(education.faculty, locale)}</p>
          </article>
          <article className="border-b border-line py-6">
            <p className="mono text-muted">
              {education.intermediate.year} · {t("intermediate")}
            </p>
            <h4 className="mt-2 text-xl font-medium tracking-tight text-ink">{l(education.intermediate.title, locale)}</h4>
            <p className="mt-1 text-[15px] text-muted">{t("intermediateNote")}</p>
          </article>

          {certs.length > 0 && (
            <>
              <h3 className="mono mt-10 flex items-center justify-between border-b border-ink pb-2 text-ink">
                {t("certifications")}
                <span className="text-muted">{certs.length}</span>
              </h3>
              <ul>
                {certs.map((c) => (
                  <li key={c.id} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                    <span>
                      <span className="block text-ink">{l(c.name, locale)}</span>
                      <span className="mono text-muted">{c.issuer}</span>
                    </span>
                    <span className="mono shrink-0 text-muted">
                      {c.credentialUrl ? (
                        <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="link-u-on text-ink">
                          {c.date ?? t("credential")} ↗
                        </a>
                      ) : (
                        c.date
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Investigación */}
        {research.length > 0 && (
          <div>
            <h3 className="mono border-b border-ink pb-2 text-ink">{t("research")}</h3>
            <ul>
              {research.map((r) => (
                <li key={r.id} className="border-b border-line py-6">
                  <p className="mono flex items-center gap-2 text-muted">
                    {l(r.dateLabel, locale)}
                    {r.statusNote && (
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        · <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                        {l(r.statusNote, locale)}
                      </span>
                    )}
                  </p>
                  <h4 className="mt-1.5 text-lg font-medium tracking-tight text-ink">{l(r.title, locale)}</h4>
                  <p className="mt-1 text-[14.5px] text-ink-2">{r.venue ? l(r.venue, locale) : r.organization}</p>
                  <p className="mt-1 text-[14.5px] text-muted">{l(r.summary, locale)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
