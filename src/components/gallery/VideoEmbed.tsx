"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { VideoAsset } from "@/types";

/**
 * Video liviano: YouTube carga el iframe recién al hacer clic (sin cookies de terceros
 * hasta la interacción). Los archivos locales usan <video> con preload="none".
 */
export function VideoEmbed({ video }: { video: VideoAsset }) {
  const [active, setActive] = useState(false);

  if (video.kind === "file") {
    return (
      <figure>
        <video
          controls
          preload="none"
          playsInline
          poster={video.poster}
          className="aspect-video w-full bg-surface object-cover"
          aria-label={video.title}
        >
          <source src={video.src} />
        </video>
        <figcaption className="mt-3 font-mono text-xs text-muted">{video.title}</figcaption>
      </figure>
    );
  }

  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden bg-surface">
        {active ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.src}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setActive(true)} className="group absolute inset-0" aria-label={`▶ ${video.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${video.src}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-60 grayscale transition-all duration-700 group-hover:opacity-80 group-hover:grayscale-0"
            />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-20 place-items-center rounded-full bg-fg text-ink transition-colors duration-500 group-hover:bg-accent">
                <Play className="ml-1 size-6" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 font-mono text-xs text-muted">{video.title} · YouTube</figcaption>
    </figure>
  );
}
