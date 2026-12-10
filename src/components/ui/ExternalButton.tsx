"use client";

import { ArrowUpRight, Award, BadgeCheck, Globe, MonitorPlay, Newspaper, PlayCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentType, SVGProps } from "react";
import { useSound } from "@/components/audio/AudioProvider";
import { cn } from "@/lib/utils";
import type { LinkKind } from "@/types";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;

const ICONS: Record<LinkKind, Icon> = {
  linkedin: LinkedinIcon,
  repo: GithubIcon,
  demo: MonitorPlay,
  official: Globe,
  site: Globe,
  recognition: Award,
  credential: BadgeCheck,
  video: PlayCircle,
  press: Newspaper,
  other: ArrowUpRight,
};

/** Nota (relativa) que suena al pasar el mouse: cada tipo tiene su "voz". */
const PITCH: Record<LinkKind, number> = {
  linkedin: 1,
  repo: 1.125,
  demo: 1.25,
  official: 1.5,
  site: 1.5,
  recognition: 2,
  credential: 1.667,
  video: 1.333,
  press: 0.889,
  other: 1,
};

export interface ExternalButtonData {
  href: string;
  kind: LinkKind;
  /** Texto visible. Si falta, se usa el texto por defecto del tipo. */
  label?: string;
  /** Texto secundario (fecha, dominio…). */
  meta?: string;
}

/**
 * Botón discreto para enlaces externos: ícono reconocible + texto + flecha.
 * - pill: botón compacto (tarjetas).
 * - row: fila de lista (detalle de experiencia o proyecto).
 * Al pasar el mouse suena una nota propia del tipo; al abrir, un "open".
 */
export function ExternalButton({
  link,
  variant = "pill",
  className,
}: {
  link: ExternalButtonData;
  variant?: "pill" | "row";
  className?: string;
}) {
  const t = useTranslations("links");
  const { play } = useSound();
  const Icon = ICONS[link.kind] ?? ArrowUpRight;
  const label = link.label ?? t(link.kind);
  const mail = link.href.startsWith("mailto:");

  const common = {
    href: link.href,
    target: mail ? undefined : "_blank",
    rel: "noopener noreferrer",
    onPointerEnter: () => play("note", { pitch: PITCH[link.kind] ?? 1 }),
    onClick: () => play(link.kind === "recognition" || link.kind === "credential" ? "discover" : "open"),
  } as const;

  if (variant === "row") {
    return (
      <a {...common} className={cn("group flex items-center gap-3 py-2.5 text-[14.5px] text-ink", className)}>
        <Icon
          className={cn(
            "size-4 shrink-0 text-muted transition-[color,transform] duration-300 ease-[var(--ease-snap)] group-hover:-rotate-6 group-hover:scale-110",
            link.kind === "linkedin" ? "group-hover:text-[#0A66C2]" : "group-hover:text-accent",
          )}
        />
        <span className="min-w-0 flex-1">
          <span className="link-u">{label}</span>
          {link.meta && <span className="mono ml-2 text-muted">{link.meta}</span>}
        </span>
        <ArrowUpRight
          className="size-4 shrink-0 text-faint transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
          aria-hidden="true"
        />
        <span className="sr-only">{t("newTab")}</span>
      </a>
    );
  }

  return (
    <a
      {...common}
      className={cn(
        "group inline-flex h-8 items-center gap-1.5 bg-paper-2 pl-2 pr-2.5 text-[12.5px] text-ink transition-[border-color,background-color,transform] duration-300 hover:-translate-y-px hover:bg-accent active:translate-y-0",
        className,
      )}
    >
      <Icon
        className={cn(
          "size-3.5 shrink-0 text-muted transition-[color,transform] duration-300 ease-[var(--ease-snap)] group-hover:-rotate-6 group-hover:scale-110",
          link.kind === "linkedin" ? "group-hover:text-[#0A66C2]" : "group-hover:text-accent",
        )}
      />
      <span>{label}</span>
      <ArrowUpRight
        className="size-3 shrink-0 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
      <span className="sr-only">{t("newTab")}</span>
    </a>
  );
}
