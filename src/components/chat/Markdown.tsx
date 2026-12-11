import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/**
 * Markdown controlado para las respuestas del asistente.
 * Soporta párrafos, listas, **negrita**, *cursiva*, `código` y enlaces.
 * No usa innerHTML: todo se arma con elementos de React, así que el
 * HTML del modelo se muestra como texto. Los enlaces solo pueden ser
 * rutas internas o https (el servidor ya filtró los no autorizados).
 */

const safeHref = (href: string) => (href.startsWith("/") && !href.startsWith("//")) || /^https:\/\//i.test(href);

const INLINE = /(\*\*([^*]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|`([^`]+)`|(?<![*\w])\*([^*\n]+)\*(?!\*)|\bhttps:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;

function inline(text: string, onInternal?: () => void): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `i${i++}`;
    if (m[2]) out.push(<strong key={key} className="font-semibold text-ink">{inline(m[2], onInternal)}</strong>);
    else if (m[3] && m[4]) out.push(<ChatAnchor key={key} href={m[4]} onInternal={onInternal}>{m[3]}</ChatAnchor>);
    else if (m[5]) out.push(<code key={key} className="mono bg-paper-2 px-1 text-[0.85em]">{m[5]}</code>);
    else if (m[6]) out.push(<em key={key}>{m[6]}</em>);
    else if (m[0].startsWith("https://")) out.push(<ChatAnchor key={key} href={m[0]}>{m[0].replace(/^https:\/\/(www\.)?/, "")}</ChatAnchor>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function ChatAnchor({
  href,
  children,
  onInternal,
  className = "font-medium text-ink underline decoration-accent decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-accent-ink",
}: {
  href: string;
  children: ReactNode;
  onInternal?: () => void;
  className?: string;
}) {
  if (!safeHref(href)) return <>{children}</>;
  const cls = className;
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} onClick={onInternal}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  );
}

/** Línea que es solo un enlace markdown (el modelo a veces lo pone debajo de un ítem). */
const LINK_ONLY = /^\[[^\]\n]+\]\([^)\s]+\)[.;,]?$/;

type Block = { type: "p"; lines: string[] } | { type: "list"; ordered: boolean; items: string[] };

export function Markdown({ text, onInternal }: { text: string; onInternal?: () => void }) {
  const blocks: Block[] = [];
  const lines = text.replace(/\r/g, "").split("\n");
  const last = () => blocks.at(-1);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const prev = last();
    if (!line) {
      // Una línea en blanco cierra el párrafo; las listas siguen abiertas por si continúan.
      if (prev?.type === "p" && prev.lines.length) blocks.push({ type: "p", lines: [] });
    } else if (bullet || numbered) {
      const ordered = !!numbered;
      const item = (bullet ?? numbered)![1];
      if (prev?.type === "list" && prev.ordered === ordered) prev.items.push(item);
      else blocks.push({ type: "list", ordered, items: [item] });
    } else if (LINK_ONLY.test(line) && prev?.type === "list") {
      // Enlace suelto debajo de un ítem: se suma al ítem para no partir la lista.
      prev.items[prev.items.length - 1] += ` — ${line.replace(/[.;,]$/, "")}`;
    } else {
      // Los títulos markdown se muestran como texto en negrita.
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      const text = heading ? `**${heading[1]}**` : line;
      if (prev?.type === "p") prev.lines.push(text);
      else blocks.push({ type: "p", lines: [text] });
    }
  }

  return (
    <Fragment>
      {blocks.map((b, i) => {
        if (b.type === "p") return b.lines.length ? <p key={i}>{inline(b.lines.join(" "), onInternal)}</p> : null;
        const Tag = b.ordered ? "ol" : "ul";
        return (
          <Tag key={i} className={b.ordered ? "list-decimal space-y-1 pl-5" : "space-y-1"}>
            {b.items.map((item, idx) => (
              <li key={idx} className={b.ordered ? "" : "relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-accent"}>
                {inline(item, onInternal)}
              </li>
            ))}
          </Tag>
        );
      })}
    </Fragment>
  );
}
