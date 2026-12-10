import "server-only";
import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import type { ImageAsset, Locale, PhotoMeta, VideoAsset, VideoEntry } from "@/types";
import { l } from "./utils";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);

const dirCache = new Map<string, string[]>();
const sizeCache = new Map<string, { width: number; height: number } | null>();

function listDir(rel: string): string[] {
  if (dirCache.has(rel)) return dirCache.get(rel)!;
  const abs = path.join(PUBLIC_DIR, rel);
  let files: string[] = [];
  try {
    files = fs
      .readdirSync(abs, { withFileTypes: true })
      .filter((d) => d.isFile() && !d.name.startsWith("."))
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  } catch {
    files = [];
  }
  dirCache.set(rel, files);
  return files;
}

function readSize(rel: string) {
  if (sizeCache.has(rel)) return sizeCache.get(rel)!;
  let result: { width: number; height: number } | null = null;
  try {
    const buf = fs.readFileSync(path.join(PUBLIC_DIR, rel));
    const dim = imageSize(buf);
    if (dim.width && dim.height) {
      const rotated = dim.orientation && dim.orientation >= 5;
      result = rotated ? { width: dim.height, height: dim.width } : { width: dim.width, height: dim.height };
    }
  } catch {
    result = null;
  }
  sizeCache.set(rel, result);
  return result;
}

const toUrl = (rel: string) => "/" + rel.split(path.sep).join("/").split("/").map(encodeURIComponent).join("/");

/**
 * Lee todas las imágenes de una carpeta dentro de /public.
 * @param folder ruta relativa a /public, ej "images/experiences/enjambre"
 */
export function getFolderImages(
  folder: string,
  locale: Locale,
  opts: { meta?: Record<string, PhotoMeta>; altBase: string } ,
): ImageAsset[] {
  const files = listDir(folder).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()));
  const images: ImageAsset[] = [];
  files.forEach((file, i) => {
    const meta = opts.meta?.[file];
    if (meta?.hidden) return;
    const rel = path.join(folder, file);
    const size = readSize(rel);
    if (!size) return;
    images.push({
      src: toUrl(path.join(folder, file)),
      width: size.width,
      height: size.height,
      alt: meta?.alt ? l(meta.alt, locale) : `${opts.altBase} — ${i + 1}`,
      caption: meta?.caption ? l(meta.caption, locale) : undefined,
      position: meta?.position,
      fileName: file,
    });
  });
  return images;
}

/** Elige la portada: archivo "cover.*" o la primera imagen. */
export function pickCover(images: ImageAsset[]): ImageAsset | undefined {
  return images.find((img) => /^cover\./i.test(img.fileName)) ?? images[0];
}

export function getFolderVideos(folder: string, locale: Locale, manual: VideoEntry[] = [], titleBase = ""): VideoAsset[] {
  const files = listDir(folder).filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()));
  const posters = new Set(listDir(folder).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase())));
  const local: VideoAsset[] = files.map((f, i) => {
    const base = f.replace(/\.[^.]+$/, "");
    const poster = [...posters].find((p) => p.replace(/\.[^.]+$/, "") === base);
    return {
      kind: "file",
      src: toUrl(path.join(folder, f)),
      title: `${titleBase} — video ${i + 1}`,
      poster: poster ? toUrl(path.join(folder, poster)) : undefined,
    };
  });
  const declared: VideoAsset[] = manual.map((v) => ({ kind: v.kind, src: v.src, title: l(v.title, locale), poster: v.poster }));
  return [...declared, ...local];
}

/** ¿Existe este archivo en /public? (ej. "/documents/cv.pdf") */
export function publicFileExists(publicPath: string): boolean {
  try {
    return fs.statSync(path.join(PUBLIC_DIR, publicPath.replace(/^\//, ""))).isFile();
  } catch {
    return false;
  }
}

/** Primera imagen de /public/images/profile cuyo nombre empiece con `prefix`. */
export function getProfileImage(prefix: string, locale: Locale, alt: string): ImageAsset | undefined {
  const imgs = getFolderImages("images/profile", locale, { altBase: alt });
  return imgs.find((i) => i.fileName.toLowerCase().startsWith(prefix)) ?? undefined;
}

export function getProfileImages(locale: Locale, alt: string): ImageAsset[] {
  return getFolderImages("images/profile", locale, { altBase: alt });
}

/** Resuelve una imagen puntual de /public (ej. "/images/profile/hero.jpg"). */
export function readImage(publicPath: string, alt: string, position?: string): ImageAsset | undefined {
  const rel = publicPath.replace(/^\//, "");
  const size = readSize(rel);
  if (!size) return undefined;
  return {
    src: toUrl(rel),
    width: size.width,
    height: size.height,
    alt,
    position,
    fileName: rel.split("/").pop() ?? rel,
  };
}
