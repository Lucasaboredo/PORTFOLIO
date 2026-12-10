import "server-only";
import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";
import { clients } from "@/data/clients";
import { archive } from "@/data/gallery";
import { profile } from "@/data/profile";
import type { ArchivePhoto, Experience, ImageAsset, Locale, Project, VideoAsset } from "@/types";
import { getFolderImages, getFolderVideos, pickCover, publicFileExists, readImage } from "./media";
import { l } from "./utils";

/* ------------------------------ Experiencias ------------------------------ */

export const publishedExperiences = () => experiences.filter((e) => e.published);

export function getExperienceBySlug(slug: string) {
  return publishedExperiences().find((e) => e.slug === slug && e.hasPage);
}

export const experienceFolder = (exp: Experience) => `images/experiences/${exp.mediaFolder ?? exp.slug}`;

export function getExperienceMedia(exp: Experience, locale: Locale): {
  images: ImageAsset[];
  cover?: ImageAsset;
  videos: VideoAsset[];
} {
  const altBase = `${l(exp.title, locale)}${exp.projectName ? ` · ${exp.projectName}` : ""}`;
  const images = getFolderImages(experienceFolder(exp), locale, { meta: exp.photos, altBase });
  const videos = getFolderVideos(`videos/${exp.mediaFolder ?? exp.slug}`, locale, exp.videos, l(exp.title, locale));
  return { images, cover: pickCover(images), videos };
}

/* -------------------------------- Proyectos ------------------------------- */

export const publishedProjects = () => projects.filter((p) => p.published);

export function getProjectBySlug(slug: string) {
  return publishedProjects().find((p) => p.slug === slug && p.hasPage);
}

export function getProjectMedia(project: Project, locale: Locale) {
  const folder = project.mediaFolder ?? project.slug;
  const images = getFolderImages(`images/projects/${folder}`, locale, { meta: project.photos, altBase: project.name });
  return { images, cover: pickCover(images) };
}

/**
 * Vista previa de un proyecto: su captura propia o, si no tiene,
 * una foto real de la experiencia en la que nació.
 */
export function getProjectPreview(project: Project, locale: Locale): ImageAsset | undefined {
  const own = getProjectMedia(project, locale).cover;
  if (own) return own;
  const exp = project.experienceId ? publishedExperiences().find((e) => e.id === project.experienceId) : undefined;
  if (!exp) return undefined;
  const { images } = getExperienceMedia(exp, locale);
  // Preferir una foto de presentación/desarrollo sobre la portada.
  return images.find((i) => /presentacion|desarrollo|equipo/.test(i.fileName)) ?? images[0];
}

/* -------------------------------- Clientes -------------------------------- */

export function getClientsWithMedia(locale: Locale) {
  return clients
    .filter((c) => c.published)
    .map((c) => {
      const all = getFolderImages(`images/clients/${c.mediaFolder}`, locale, { meta: c.photos, altBase: c.name });
      return {
        ...c,
        images: all.filter((img) => !img.fileName.startsWith("mobile-")),
        mobile: all.filter((img) => img.fileName.startsWith("mobile-")),
      };
    });
}
export type ClientWithMedia = ReturnType<typeof getClientsWithMedia>[number];

/* ------------------------- Archivo fotográfico --------------------------- */

export function getArchivePhotos(locale: Locale): ArchivePhoto[] {
  const exps = publishedExperiences();
  const out: ArchivePhoto[] = [];
  for (const entry of archive) {
    if (entry.hidden) continue;
    const exp = entry.experienceId ? exps.find((e) => e.id === entry.experienceId) : undefined;
    // Una foto de una experiencia en borrador nunca se publica.
    if (entry.experienceId && !exp) continue;
    const fileName = entry.src.split("/").pop() ?? "";
    const meta = exp?.photos?.[fileName];
    if (meta?.hidden) continue;
    const alt = entry.alt ? l(entry.alt, locale) : meta?.alt ? l(meta.alt, locale) : exp ? l(exp.title, locale) : "";
    const img = readImage(`/images/${entry.src}`, alt, entry.position ?? meta?.position);
    if (!img) continue;
    out.push({
      ...img,
      caption: meta?.caption ? l(meta.caption, locale) : undefined,
      note: entry.note ? l(entry.note, locale) : undefined,
      event: exp ? exp.shortTitle : entry.event ? l(entry.event, locale) : undefined,
      year: exp ? exp.date.slice(0, 4) : entry.year,
      location: exp ? l(exp.location, locale) : entry.location ? l(entry.location, locale) : undefined,
      href: exp?.hasPage ? exp.slug : undefined,
      size: entry.size ?? "m",
    });
  }
  return out;
}

/* ----------------------------------- CV ----------------------------------- */

export const cvAvailable = () => publicFileExists(profile.cvPath);
