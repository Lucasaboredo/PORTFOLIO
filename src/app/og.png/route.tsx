import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { L_PATH, LS_VIEWBOX, S_PATH } from "@/components/layout/lsmark";
import { OG_SIZE } from "@/lib/seo";

/*
 * Portada para compartir (LinkedIn, WhatsApp, X…): el póster naranja del inicio
 * en 1200 × 630. Vive en /og.png (una ruta con extensión): el proxy de idiomas
 * no la toca, así que las redes la reciben directo, sin redirecciones.
 * Se genera una sola vez en el build.
 */
export const dynamic = "force-static";

const SIGNAL = "#ff5a1f";
const NIGHT = "#111214";
const PAPER = "#efefea";

/** Archivo, la familia del sitio, en las instancias que usa el póster (TTF: el generador no lee WOFF2). */
async function archivo(wdth: number, wght: number) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@${wdth},${wght}&display=swap`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const [wide, text, photo] = await Promise.all([
    archivo(125, 900),
    archivo(100, 600),
    readFile(join(process.cwd(), "public/images/profile/hero.jpg"), "base64"),
  ]);
  const fonts = [
    ...(wide ? [{ name: "Archivo Wide", data: wide, weight: 900 as const, style: "normal" as const }] : []),
    ...(text ? [{ name: "Archivo", data: text, weight: 600 as const, style: "normal" as const }] : []),
  ];
  const display = { fontFamily: "Archivo Wide", fontWeight: 900, letterSpacing: "-0.045em", lineHeight: 0.82 } as const;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: SIGNAL, overflow: "hidden" }}>
        {/* Logo LS */}
        <svg width="74" height="68" viewBox={LS_VIEWBOX} style={{ position: "absolute", left: 64, top: 56 }}>
          <path d={L_PATH} fill={NIGHT} />
          <path d={S_PATH} fill={NIGHT} />
        </svg>

        {/* LUCA, detrás de la foto */}
        <div style={{ ...display, position: "absolute", left: 56, top: 168, fontSize: 228, color: PAPER, display: "flex" }}>LUCA</div>

        {/* La foto, como una copia impresa inclinada */}
        <div
          style={{
            position: "absolute",
            left: 768,
            top: 64,
            width: 352,
            height: 448,
            display: "flex",
            padding: 12,
            background: PAPER,
            borderRadius: 22,
            transform: "rotate(-4deg)",
            boxShadow: "0 28px 50px rgba(17,18,20,0.35)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- el generador de imágenes solo entiende <img> */}
          <img
            src={`data:image/jpeg;base64,${photo}`}
            alt=""
            width={328}
            height={424}
            style={{ width: 328, height: 424, objectFit: "cover", objectPosition: "50% 28%", borderRadius: 12 }}
          />
        </div>

        {/* SABOREDO, por delante de la foto (como en el inicio) */}
        <div style={{ ...display, position: "absolute", left: 60, top: 352, fontSize: 112, color: PAPER, display: "flex" }}>SABOREDO</div>

        {/* Lo que hace */}
        <div
          style={{
            position: "absolute",
            left: 64,
            bottom: 60,
            display: "flex",
            alignItems: "center",
            height: 64,
            padding: "0 30px",
            borderRadius: 999,
            background: NIGHT,
            color: PAPER,
            fontFamily: "Archivo",
            fontWeight: 600,
            fontSize: 28,
          }}
        >
          Software Developer · Systems Analyst
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
