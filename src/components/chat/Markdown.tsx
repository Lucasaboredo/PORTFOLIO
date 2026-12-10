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
  className = "link-u font-medium text-ink",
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

export function Markdown({ text, onInternal }: { text: string; onInternal?: () => void }) {
  const blocks: ReactNode[] = [];
  const lines = text.replace(/\r/g, "").split("\n");
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(" "), onInternal)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const Tag = list.ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={`l${blocks.length}`} className={list.ordered ? "list-decimal space-y-1 pl-5" : "space-y-1"}>
          {list.items.map((item, idx) => (
            <li key={idx} className={list!.ordered ? "" : "relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:bg-accent"}>
              {inline(item, onInternal)}
            </li>
          ))}
        </Tag>,
      );
      list = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (!line) {
      flushPara();
      flushList();
    } else if (bullet || numbered) {
      flushPara();
      const ordered = !!numbered;
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else {
      flushList();
      // Los títulos markdown se muestran como texto en negrita.
      const heading = line.match(/^#{1,6}\s+(.*)$/);
      para.push(heading ? `**${heading[1]}**` : line);
    }
  }
  flushPara();
  flushList();

  return <Fragment>{blocks}</Fragment>;
}
