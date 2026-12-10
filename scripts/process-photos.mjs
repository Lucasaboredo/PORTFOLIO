/**
 * Genera versiones optimizadas de las fotografías originales.
 *
 *   node scripts/process-photos.mjs
 *
 * Lee `scripts/photo-manifest.json` (origen → destino, rotación y zonas a
 * difuminar por privacidad), conserva los originales en `assets/originals/`
 * (fuera de /public y fuera de git) y escribe JPEG optimizados, sin EXIF/GPS,
 * con un lado mayor de 2400 px como máximo. next/image genera AVIF/WebP.
 */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "scripts/photo-manifest.json"), "utf8"));
const MAX = 2400;

for (const item of manifest.photos) {
  const src = path.isAbsolute(item.source) ? item.source : path.join(root, item.source);
  if (!fs.existsSync(src)) { console.warn("· falta", item.source); continue; }

  // 1. Conservar el original.
  const keep = path.join(root, "assets/originals", item.event, path.basename(src));
  fs.mkdirSync(path.dirname(keep), { recursive: true });
  if (!fs.existsSync(keep)) fs.copyFileSync(src, keep);

  // 2. Orientación (EXIF + corrección manual) y difuminado de zonas privadas.
  let img = sharp(keep).rotate();
  if (item.rotate) img = sharp(await img.toBuffer()).rotate(item.rotate);
  let buf = await img.toBuffer();
  for (const r of item.blur ?? []) {
    const patch = await sharp(buf).extract(r).blur(28).toBuffer();
    buf = await sharp(buf).composite([{ input: patch, left: r.left, top: r.top }]).toBuffer();
  }

  // 3. Versión optimizada.
  const out = path.join(root, "public", item.output);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(buf)
    .resize(MAX, MAX, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out);
  const m = await sharp(out).metadata();
  console.log("✓", item.output.padEnd(58), `${m.width}x${m.height}`, (fs.statSync(out).size / 1024 | 0) + "KB");
}
