import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { primaryPost, sortLinks } from "@/lib/links";
import { getClientsWithMedia } from "@/lib/content";
import { l, ll, pad } from "@/lib/utils";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import { FeaturedWork } from "@/components/work/FeaturedWork";
import type { Locale } from "@/types";

/** Orden de la selección: Mayma primero (caso destacado). */
const ORDER = ["mayma", "uruguai", "andrea-dure", "cofi"];

/**
 * 05 — Trabajo profesional: Mayma como caso completo y el resto como una
 * lista compacta con captura real, una línea y el enlace al sitio.
 */
export async function ProfessionalWork() {
  const t = await getTranslations("work");
  const tt = await getTranslations("trajectory");
  const locale = (await getLocale()) as Locale;
  const rank = (id: string) => (ORDER.indexOf(id) + 1 || 99);
  const clients = getClientsWithMedia(locale).sort((a, b) => rank(a.id) - rank(b.id));
  const featured = clients.filter((c) => c.featured && (c.images.length > 0 || c.mobile.length > 0));
  const others = clients.filter((c) => !featured.includes(c));

  return (
    <section id={SECTION_IDS.work} aria-labelledby="work-title" className="wrap scroll-mt-16 py-12 md:py-16">
      <SectionHead index="05" title={t("title")} titleId="work-title" lead={t("lead")} />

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
              link: c.links.find((x) => x.kind !== "repo"),
              extra: [
                ...(primaryPost(c.linkedinPosts) ? [{ href: primaryPost(c.linkedinPosts)!.url, kind: "linkedin" as const }] : []),
                ...c.links.filter((x) => x.kind === "repo").map((x) => ({ href: x.href, kind: "repo" as const })),
              ],
              desktop: c.images,
              mobile: c.mobile,
            }}
          />
        ))}
      </div>

      {others.length > 0 && (
        <>
          <h3 className="mono mt-14 flex justify-between border-b border-line pb-2 text-ink">
            {t("other")}
            <span className="text-muted">{pad(others.length)}</span>
          </h3>
          <ul>
            {others.map((c, i) => {
              const shot = c.images[0];
              const site = c.links.find((x) => x.kind !== "repo");
              return (
                <li key={c.id} className="group grid items-center gap-5 border-b border-line py-6 md:grid-cols-12 md:gap-8">
                  <div className="md:col-span-5 md:order-2">
                    {shot && (
                      <a
                        href={site?.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={-1}
                        aria-hidden="true"
                        className="block overflow-hidden bg-paper-2 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]"
                      >
                        <span className="mono flex items-center justify-between border-b border-line bg-card px-2.5 py-1.5 text-[10px] text-ink-2">
                          <span className="truncate">{site?.label ?? c.name}</span>
                          <span className="size-2 bg-ink" />
                        </span>
                        <span className="relative block aspect-[16/9] overflow-hidden">
                          <Image
                            src={shot.src}
                            alt=""
                            fill
                            sizes="(min-width: 768px) 440px, 92vw"
                            quality={72}
                            className="object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                          />
                        </span>
                      </a>
                    )}
                  </div>
                  <div className="md:col-span-7 md:order-1">
                    <p className="mono text-muted">
                      <span className="text-accent">{pad(i + 2)}</span> · {l(c.sector, locale)}
                    </p>
                    <h4 className="display mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)] text-ink">{c.name}</h4>
                    <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-ink-2">{l(c.description, locale)}</p>
                    {c.stack && c.stack.length > 0 && (
                      <p className="mono mt-3 normal-case tracking-normal text-muted" aria-label={tt("stack")}>
                        {c.stack.slice(0, 5).join(" · ")}
                      </p>
                    )}
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {primaryPost(c.linkedinPosts) && (
                        <li>
                          <ExternalButton link={{ href: primaryPost(c.linkedinPosts)!.url, kind: "linkedin" }} />
                        </li>
                      )}
                      {sortLinks(c.links).map((link) => (
                        <li key={link.href}>
                          <ExternalButton
                            link={{ href: link.href, kind: link.kind ?? "site", label: link.kind === "repo" ? undefined : link.label }}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
