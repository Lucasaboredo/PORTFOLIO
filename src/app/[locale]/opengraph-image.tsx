import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { MONO_ACCENT, MONO_PIXELS } from "@/components/layout/monogram";

export const alt = "Luca Saboredo — Software Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const description = en ? profile.intro.description.en : profile.intro.description.es;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FAFAF8",
          backgroundImage: "radial-gradient(rgba(23,23,23,0.10) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          padding: 72,
          color: "#171717",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 20, color: "#6F6F6C", letterSpacing: 2 }}>
          <div style={{ display: "flex", position: "relative", width: 96, height: 96, border: "3px solid #DEDEDA", borderRadius: 14, background: "#fff" }}>
            {[...MONO_PIXELS, MONO_ACCENT].map(([x, y], i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 13 + x * 7.6,
                  top: 19 + y * 7.6,
                  width: 6.4,
                  height: 6.4,
                  borderRadius: 1,
                  background: i === MONO_PIXELS.length ? "#3455FF" : "#171717",
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex" }}>ARGENTINA</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 124, fontWeight: 600, letterSpacing: -6, lineHeight: 0.95 }}>
            {en ? "Hi, I'm Luca" : "Hola, soy Luca"}
            <span style={{ color: "#3455FF" }}>.</span>
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 32, color: "#3A3A38", maxWidth: 940, lineHeight: 1.3 }}>{description}</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 20, color: "#6F6F6C", letterSpacing: 1 }}>
            HACKATHONS · {en ? "PROJECTS" : "PROYECTOS"} · {en ? "PHOTO ARCHIVE" : "ARCHIVO"}
          </div>
        </div>
      </div>
    ),
    size,
  );
}

export function generateStaticParams() {
  return [{ locale: "es" }, { locale: "en" }];
}
