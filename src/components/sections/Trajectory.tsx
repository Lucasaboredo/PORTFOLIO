import { getLocale, getTranslations } from "next-intl/server";
import { education } from "@/data/education";
import { certifications } from "@/data/certifications";
import { technologies } from "@/data/technologies";
import { CertificationList } from "@/components/certifications/CertificationList";
import { StackLedger, type StackFolder } from "@/components/trajectory/StackLedger";
import { EducationRail } from "@/components/trajectory/EducationRail";
import { readImage } from "@/lib/media";
import { linkedinPostDate } from "@/lib/links";
import { formatDate, l, techLabel } from "@/lib/utils";
import { SectionHead } from "@/components/ui/SectionHead";
import { SECTION_IDS } from "@/components/layout/nav-items";
import type { Locale } from "@/types";

/** Extensión por herramienta (para el árbol de archivos); si no, la de su carpeta. */
const EXT: Record<string, string> = {
  Python: ".py",
  FastAPI: ".py",
  Kotlin: ".kt",
  "Jetpack Compose": ".kt",
  "C++": ".cpp",
  OpenMP: ".cpp",
  MPI: ".c",
  HTML: ".html",
  CSS: ".css",
  "Tailwind CSS": ".css",
  JavaScript: ".js",
  TypeScript: ".ts",
  Docker: "file",
  Linux: ".sh",
  WSL2: ".sh",
  Git: "ignore",
};
const FOLDER_EXT: Record<string, string> = {
  frontend: ".tsx",
  backend: ".ts",
  mobile: ".tsx",
  databases: ".sql",
  infra: ".yml",
  ai: ".py",
  autonomy: ".launch",
  computing: ".c",
};

function fileName(name: string, folder: string) {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\+/g, "p")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const ext = EXT[name] ?? FOLDER_EXT[folder] ?? ".md";
  if (ext === "file") return "Dockerfile";
  if (ext === "ignore") return ".gitignore";
  return base + ext;
}

/** Insignia real del certificado, si está cargada en /public/images/certifications/<id>.(webp|png|jpg). */
function badgeFor(id: string) {
  for (const ext of ["webp", "png", "jpg"]) {
    const img = readImage(`/images/certifications/${id}.${ext}`, "");
    if (img) return img.src;
  }
  return undefined;
}

/** Título de bloque: sin numeración ni línea; el espacio hace de separador. */
function BlockLabel({ children }: { children: string }) {
  return <h3 className="mb-6 text-[1.05rem] font-semibold tracking-[-0.015em] text-muted">{children}</h3>;
}

/**
 * Trayectoria. Formación a la izquierda, como un riel de la carrera con su hito
 * intermedio; certificaciones a la derecha, cada una como una credencial con su
 * insignia; y el stack abajo, como un índice compacto que no compite.
 */
export async function Trajectory() {
  const t = await getTranslations("trajectory");
  const locale = (await getLocale()) as Locale;
  const certs = certifications.filter((c) => c.published);
  const start = Number(education.period.match(/\d{4}/)?.[0] ?? 0);
  const end = Number(education.expectedEnd);
  const mid = Number(education.intermediate.year);

  const folders: StackFolder[] = technologies.map((g) => ({
    id: g.id,
    label: l(g.label, locale),
    files: g.items.map((x) => {
      const name = techLabel(x, locale);
      return { name, file: fileName(techLabel(x, "en"), g.id) };
    }),
  }));

  return (
    <section id={SECTION_IDS.journey} aria-labelledby="journey-title" className="wrap scroll-mt-16 py-16 md:py-24">
      <SectionHead title={t("title")} titleId="journey-title" lead={t("lead")} />

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
        {/* Formación */}
        <div className="min-w-0 lg:col-span-5">
          <BlockLabel>{t("education")}</BlockLabel>

          <p className="flex flex-wrap items-center gap-2">
            <span className="readout text-ink">
              {start} — {t("present")}
            </span>
            <span className="mono rounded-full bg-paper-2 px-2.5 py-0.5 text-ink-2">{t("expected", { year: education.expectedEnd })}</span>
          </p>
          <h4 className="display mt-4 text-[clamp(1.9rem,4.4vw,2.9rem)] text-ink [font-variation-settings:'wdth'_108] [text-wrap:balance]">
            {l(education.degree, locale)}
          </h4>

          {start > 0 && end >= start && (
            <div className="mt-8">
              <EducationRail start={start} end={end} milestone={mid} todayLabel={t("today")} />
            </div>
          )}

          <div className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 rounded-[20px] bg-paper-2 p-5">
            <span className="mt-1 grid size-9 place-items-center rounded-full bg-accent" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-paper" />
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2">
                <span className="readout font-medium text-accent-ink">{education.intermediate.year}</span>
                <span className="mono text-muted">{t("intermediate")}</span>
              </p>
              <h4 className="mt-1 text-[1.45rem] font-bold leading-tight tracking-[-0.025em] text-ink [font-variation-settings:'wdth'_108]">
                {l(education.intermediate.title, locale)}
              </h4>
            </div>
          </div>
        </div>

        {/* Certificaciones */}
        {certs.length > 0 && (
          <div className="min-w-0 lg:col-span-7">
            <BlockLabel>{t("certifications")}</BlockLabel>
            <CertificationList
              initial={4}
              items={certs.map((c) => ({
                id: c.id,
                name: l(c.name, locale),
                description: c.description ? l(c.description, locale) : undefined,
                credentialType: c.credentialType ? l(c.credentialType, locale) : undefined,
                issuer: c.issuer,
                partner: c.partner,
                category: c.category,
                date: formatDate(c.date, locale),
                credentialUrl: c.credentialUrl,
                certificateUrl: c.certificateUrl,
                credentialId: c.credentialId,
                post: c.linkedinPost ? { url: c.linkedinPost.url, date: linkedinPostDate(c.linkedinPost.url) } : undefined,
                includes: (c.includes ?? []).map((x) => l(x, locale)),
                logo: c.logo,
                badge: badgeFor(c.id),
              }))}
            />
          </div>
        )}
      </div>

      {/* Stack: compacto, en segundo plano. */}
      <div className="mt-20">
        <BlockLabel>{t("stack")}</BlockLabel>
        <StackLedger folders={folders} />
      </div>
    </section>
  );
}
