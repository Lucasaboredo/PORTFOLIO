import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { TechLogo } from "./TechLogo";

/** Personalidad de cada caso: una superficie propia para la banda de color. */
export type CaseTone = "night" | "signal" | "sky" | "paper";
export const toneClass: Record<CaseTone, string> = {
  night: "theme-night",
  signal: "theme-signal",
  sky: "bg-sky text-night",
  paper: "bg-paper-2",
};

/** Entrada y salida de la página: con el tipo de navegación (adelante / atrás). */
export function CaseTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "case-in" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "case-out" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

/** Bloque editorial: el título a la izquierda y el contenido en la columna ancha. */
export function CaseSection({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("wrap grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-12", className)}>
      <h2 className="text-[1.05rem] font-semibold tracking-[-0.015em] text-muted lg:col-span-3 lg:pt-1.5">{title}</h2>
      <div className="min-w-0 lg:col-span-8 lg:col-start-5">{children}</div>
    </section>
  );
}

/** Pares de datos sin líneas: etiqueta chica arriba, valor abajo. */
export function Facts({ items }: { items: [string, string | undefined][] }) {
  const shown = items.filter(([, v]) => !!v);
  if (!shown.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
      {shown.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[0.8125rem] text-muted">{k}</dt>
          <dd className="mt-0.5 text-[0.98rem] font-medium leading-snug text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Banda de tecnologías con sus logos, sobre la superficie del caso. */
export function TechBand({ title, items, tone }: { title: string; items: { key: string; label: string }[]; tone: CaseTone }) {
  if (!items.length) return null;
  return (
    <section className="wrap">
      <div className={cn("rounded-[32px] p-6 sm:p-10", toneClass[tone])}>
        <h2 className="text-[1.05rem] font-semibold tracking-[-0.015em] opacity-70">{title}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((x) => (
            <li key={x.key} className="group flex min-w-0 items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-current/10 transition-transform duration-300 ease-[var(--ease-pop)] group-hover:-rotate-6 group-hover:scale-110">
                <TechLogo name={x.key} className="size-6" />
              </span>
              <span className="text-[1rem] font-medium leading-tight">{x.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Personas del equipo: iniciales en un círculo; «yo» marcado en naranja. */
export function TeamList({ members, meLabel }: { members: { name: string; url?: string; isMe?: boolean }[]; meLabel: string }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {members.map((m) => {
        const initials = m.name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase();
        const body = (
          <>
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-full text-[0.85rem] font-bold",
                m.isMe ? "bg-accent text-night" : "bg-paper-2 text-ink",
              )}
              aria-hidden="true"
            >
              {initials}
            </span>
            <span className="min-w-0 text-[1rem] font-medium text-ink">
              {m.name}
              {m.isMe && <span className="ml-2 rounded-full bg-highlight px-2 py-0.5 text-[0.75rem] text-accent-ink">{meLabel}</span>}
            </span>
          </>
        );
        return (
          <li key={m.name}>
            {m.url ? (
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-full p-1 pr-4 transition-colors duration-200 hover:bg-card"
              >
                {body}
              </a>
            ) : (
              <span className="flex items-center gap-3 p-1 pr-4">{body}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Reconocimientos: el puesto en grande sobre la superficie naranja. */
export function RecognitionBand({
  items,
}: {
  items: { title: string; detail?: string; figure?: string; rank?: { n: string; s: string }; href?: string }[];
}) {
  if (!items.length) return null;
  return (
    <section className="wrap">
      <ul className={cn("theme-signal grid gap-x-10 gap-y-8 rounded-[32px] p-6 sm:p-10", items.length > 1 && "md:grid-cols-2")}>
        {items.map((r) => (
          <li key={r.title} className="flex min-w-0 items-start gap-5">
            {r.rank && (
              <span className="display-wide shrink-0 text-[clamp(3.6rem,8vw,6rem)] leading-[0.8]">
                {r.rank.n}
                <sup className="ml-0.5 align-top text-[0.4em]">{r.rank.s.replace(".", "")}</sup>
              </span>
            )}
            <span className="min-w-0 pt-1">
              <span className="block text-[1.2rem] font-bold leading-snug tracking-[-0.02em] [font-variation-settings:'wdth'_108]">{r.title}</span>
              {r.detail && <span className="mt-1 block text-[0.95rem] text-ink-2">{r.detail}</span>}
              {r.figure && <span className="readout mt-2 block text-ink-2">{r.figure}</span>}
              {r.href && (
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-9 items-center rounded-full bg-ink px-4 text-[0.875rem] font-medium text-paper transition-colors hover:bg-card hover:text-ink">
                  {r.href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}
                </a>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Href =
  | { pathname: "/proyectos/[slug]"; params: { slug: string } }
  | { pathname: "/experiencias/[slug]"; params: { slug: string } };

/** Anterior / siguiente: dos mitades grandes, con transición en la dirección del paso. */
export function CaseNav({
  label,
  prev,
  next,
}: {
  label: string;
  prev?: { href: Href; kicker: string; title: string; sub?: string };
  next?: { href: Href; kicker: string; title: string; sub?: string };
}) {
  if (!prev && !next) return null;
  const tile = "group flex min-h-40 flex-col justify-between gap-6 rounded-[28px] bg-card p-6 shadow-[var(--shadow-photo)] transition-[background-color,translate] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:bg-accent sm:p-8";
  return (
    <nav aria-label={label} className="wrap grid gap-4 md:grid-cols-2">
      {prev ? (
        <Link href={prev.href} transitionTypes={["nav-back"]} className={tile}>
          <span className="flex items-center gap-2 text-[0.9rem] text-muted group-hover:text-night">
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true" />
            {prev.kicker}
          </span>
          <span>
            <span className="display block text-[clamp(1.6rem,3vw,2.4rem)] text-ink group-hover:text-night">{prev.title}</span>
            {prev.sub && <span className="mt-1 block text-[0.95rem] text-muted group-hover:text-night/70">{prev.sub}</span>}
          </span>
        </Link>
      ) : (
        <span className="hidden md:block" />
      )}
      {next && (
        <Link href={next.href} transitionTypes={["nav-forward"]} className={cn(tile, "md:text-right")}>
          <span className="flex items-center gap-2 text-[0.9rem] text-muted group-hover:text-night md:justify-end">
            {next.kicker}
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </span>
          <span>
            <span className="display block text-[clamp(1.6rem,3vw,2.4rem)] text-ink group-hover:text-night">{next.title}</span>
            {next.sub && <span className="mt-1 block text-[0.95rem] text-muted group-hover:text-night/70">{next.sub}</span>}
          </span>
        </Link>
      )}
    </nav>
  );
}
