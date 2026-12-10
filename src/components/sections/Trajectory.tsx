import { getLocale, getTranslations } from "next-intl/server";
import { education } from "@/data/education";
import { certifications } from "@/data/certifications";
import { technologies } from "@/data/technologies";
import { CertificationList } from "@/components/certifications/CertificationList";
import { StackTree, type StackFolder } from "@/components/trajectory/StackTree";
import { linkedinPostDate } from "@/lib/links";
import { formatDate, l, pad, techLabel } from "@/lib/utils";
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

/**
 * 04 — Trayectoria: formación y cursos a la izquierda; las herramientas,
 * como un repositorio navegable, a la derecha.
 */
export async function Trajectory() {
  const t = await getTranslations("trajectory");
  const locale = (await getLocale()) as Locale;
  const certs = certifications.filter((c) => c.published);

  const folders: StackFolder[] = technologies.map((g) => ({
    id: g.id,
    label: l(g.label, locale),
    files: g.items.map((x) => {
      const name = techLabel(x, locale);
      return { name, file: fileName(techLabel(x, "en"), g.id) };
    }),
  }));

  return (
    <section id={SECTION_IDS.journey} aria-labelledby="journey-title" className="wrap scroll-mt-16 py-12 md:py-16">
      <SectionHead index="04" title={t("title")} titleId="journey-title" lead={t("lead")} />

      <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div className="min-w-0">
          <h3 className="mono flex justify-between border-b border-line pb-2 text-ink">
            {t("education")}
            <span className="text-muted">02</span>
          </h3>
          <ol>
            <li className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 border-b border-line py-5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
              <p className="mono pt-1 text-muted">
                {education.period.replace(/\s*—\s*$/, "")}
                <br />
                {t("present")}
              </p>
              <div>
                <h4 className="text-[clamp(1.15rem,4.6vw,1.3rem)] font-medium leading-tight tracking-[-0.025em] text-ink [text-wrap:balance]">{l(education.degree, locale)}</h4>
                <p className="mt-1 text-[14.5px] text-ink-2">
                  {education.institutionShort} · {l(education.faculty, locale)}
                </p>
                <p className="mono mt-1.5 text-muted">{t("expected", { year: education.expectedEnd })}</p>
              </div>
            </li>
            <li className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 border-b border-line py-5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
              <p className="mono pt-1 text-muted">{education.intermediate.year}</p>
              <div>
                <h4 className="text-[clamp(1.15rem,4.6vw,1.3rem)] font-medium leading-tight tracking-[-0.025em] text-ink [text-wrap:balance]">
                  {l(education.intermediate.title, locale)}
                </h4>
                <p className="mt-1 text-[14.5px] text-ink-2">
                  {t("intermediate")} · {education.institutionShort}
                </p>
              </div>
            </li>
          </ol>

          {certs.length > 0 && (
            <>
              <h3 className="mono mt-10 flex justify-between border-b border-line pb-2 text-ink">
                {t("certifications")}
                <span className="text-muted">{pad(certs.length)}</span>
              </h3>
              <CertificationList
                initial={4}
                items={certs.map((c) => ({
                  id: c.id,
                  name: l(c.name, locale),
                  issuer: c.issuer,
                  partner: c.partner,
                  category: c.category,
                  date: formatDate(c.date, locale),
                  credentialUrl: c.credentialUrl,
                  credentialId: c.credentialId,
                  post: c.linkedinPost ? { url: c.linkedinPost.url, date: linkedinPostDate(c.linkedinPost.url) } : undefined,
                  includes: (c.includes ?? []).map((x) => l(x, locale)),
                  logo: c.logo,
                }))}
              />
            </>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="mono mb-3 flex justify-between border-b border-line pb-2 text-ink">
            {t("stack")}
            <span className="text-muted">{pad(folders.length)}</span>
          </h3>
          <StackTree folders={folders} initialOpen={2} />
        </div>
      </div>
    </section>
  );
}
