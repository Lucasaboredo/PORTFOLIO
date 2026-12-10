"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Images, Trophy } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useSound } from "@/components/audio/AudioProvider";
import { Lightbox } from "@/components/gallery/Lightbox";
import { cn, pad } from "@/lib/utils";
import { ExperiencePhotoStack } from "./ExperiencePhotoStack";
import { RecognitionBadge } from "./RecognitionBadge";
import type { ExperienceCardData } from "./types";

/**
 * Una experiencia: composición de 2–3 fotos + ficha compacta.
 * Al interactuar, las fotos se despliegan; la galería se abre con un clic.
 */
export function ExperienceEntry({
  data,
  layout,
  offset = false,
}: {
  data: ExperienceCardData;
  layout: "wide" | "column";
  offset?: boolean;
}) {
  const t = useTranslations("experiences");
  const { play } = useSound();
  const [open, setOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const openGallery = (i = 0) => {
    play("gallery");
    setLightbox(i);
  };

  const wide = layout === "wide";

  return (
    <article
      className={cn("group/exp", wide ? "grid gap-8 md:grid-cols-12 md:gap-10" : "flex flex-col gap-7", offset && "md:mt-24")}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setOpen(true);
        play("hover");
      }}
      onPointerLeave={() => setOpen(false)}
      aria-labelledby={`exp-${data.id}`}
    >
      <div className={cn("relative", wide && "md:col-span-7")}>
        {data.recognitions[0] && (
          // Sello del logro sobre las fotos.
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 right-3 z-20 flex rotate-[4deg] items-center gap-1.5 rounded-full border border-accent/30 bg-card px-3 py-1.5 shadow-[var(--shadow-photo)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/exp:-translate-y-1 group-hover/exp:rotate-0"
          >
            <Trophy className="size-3.5 text-accent" strokeWidth={1.75} />
            <span className="mono text-ink">
              {data.recognitions[0].rank
                ? `${data.recognitions[0].rank.n}${data.recognitions[0].rank.s} ${t("place")}`
                : data.recognitions[0].kind === "vote"
                  ? t("publicVote")
                  : data.recognitions[0].title}
            </span>
          </span>
        )}
        <ExperiencePhotoStack
          photos={data.photos}
          open={open}
          wide={wide}
          count={t("photos", { n: pad(data.photos.length) })}
          label={t("openGallery", { title: data.shortTitle, n: data.photos.length })}
          onOpen={openGallery}
          onFocusChange={setOpen}
        />
      </div>

      <div className={cn("flex flex-col", wide && "md:col-span-5 md:pt-4")}>
        <p className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
          <span className="text-ink">№ {data.index}</span>
          {data.date && (
            <>
              <span>{data.date}</span>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span>{data.categories.join(" · ")}</span>
        </p>

        <h3
          id={`exp-${data.id}`}
          className={cn(
            "mt-3 font-medium leading-[1.08] tracking-[-0.025em] text-ink",
            wide ? "text-[clamp(1.6rem,2.8vw,2.25rem)]" : "text-[1.6rem]",
          )}
        >
          {data.title}
        </h3>

        {(data.project || data.team) && (
          <p className="mt-2 text-[15px] text-ink-2">
            {data.project && (
              <>
                <span className="text-muted">{t("project")}</span> <span className="font-medium text-ink">{data.project}</span>
              </>
            )}
            {data.project && data.team && <span className="text-faint"> · </span>}
            {data.team && (
              <>
                <span className="text-muted">{t("team")}</span> {data.team}
              </>
            )}
          </p>
        )}

        <p className="mono mt-2 flex items-center gap-1.5 text-muted">
          <svg viewBox="0 0 10 12" className="size-2.5" aria-hidden="true">
            <path d="M5 11.5S1 7.4 1 4.6a4 4 0 0 1 8 0C9 7.4 5 11.5 5 11.5Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="5" cy="4.6" r="1.3" fill="currentColor" />
          </svg>
          {data.venue ? `${data.venue} — ${data.location}` : data.location}
        </p>

        {data.recognitions.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {data.recognitions.map((r) => (
              <li key={r.title}>
                <RecognitionBadge r={r} />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-5 max-w-md leading-relaxed text-ink-2">{data.summary}</p>
        {data.status && (
          <p className="mono mt-3 flex items-center gap-2 text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {data.status}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px]">
          {data.photos.length > 0 && (
            <button type="button" onClick={() => openGallery(0)} className="link-u-on inline-flex items-center gap-1.5 text-ink">
              <Images className="size-3.5 text-muted" aria-hidden="true" />
              {t("gallery", { n: pad(data.photos.length) })}
            </button>
          )}
          {data.hasPage && (
            <Link
              href={{ pathname: "/experiencias/[slug]", params: { slug: data.slug } }}
              onClick={() => play("open")}
              className="group/link inline-flex items-center gap-1 text-ink"
            >
              <span className="link-u-on">{t("more")}</span>
              <ArrowUpRight
                className="size-4 text-accent transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </div>

      <Lightbox
        images={data.photos}
        index={lightbox}
        title={data.title}
        onClose={() => setLightbox(null)}
        onIndexChange={setLightbox}
      />
    </article>
  );
}

/** Experiencia sin fotos todavía (ej. investigación en etapa inicial): fila de texto. */
export function ExperienceNote({ data }: { data: ExperienceCardData }) {
  const t = useTranslations("experiences");
  return (
    <li className="grid gap-2 border-b border-line py-5 md:grid-cols-12 md:items-baseline md:gap-6">
      <p className="mono text-muted md:col-span-2">
        <span className="text-ink">№ {data.index}</span>
      </p>
      <div className="md:col-span-6">
        <h3 className="text-lg font-medium tracking-tight text-ink">{data.title}</h3>
        <p className="mt-1 text-[15px] text-muted">{data.summary}</p>
      </div>
      <p className="mono text-muted md:col-span-2">{data.date}</p>
      <p className="mono flex items-center gap-2 text-accent md:col-span-2 md:justify-self-end">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
        {data.status ?? t("ongoing")}
      </p>
    </li>
  );
}
