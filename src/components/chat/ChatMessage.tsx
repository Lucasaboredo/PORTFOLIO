"use client";

import { motion, useReducedMotion } from "motion/react";
import type { UiMessage } from "@/hooks/usePortfolioChat";
import { cn } from "@/lib/utils";
import { ChatAnchor, Markdown } from "./Markdown";
import { LucaPose } from "./LucaCharacter";
import { TypingIndicator } from "./TypingIndicator";

export interface ChatMessageLabels {
  you: string;
  assistant: string;
  thinking: string;
  related: string;
  streamError: Record<string, string>;
}

export function ChatMessage({
  message,
  labels,
  onInternalLink,
}: {
  message: UiMessage;
  labels: ChatMessageLabels;
  onInternalLink?: () => void;
}) {
  const reduce = useReducedMotion();
  const isUser = message.role === "user";
  const waiting = !isUser && message.status === "streaming" && !message.content;

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex flex-col gap-1.5", isUser ? "items-end" : "items-start")}
    >
      {!isUser && <span className="mono pl-1 text-muted">{labels.assistant}</span>}

      {isUser ? (
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[1.25rem] rounded-br-md bg-ink px-4 py-2.5 text-[14.5px] leading-snug text-paper">{message.content}</p>
      ) : waiting ? (
        <div className="flex items-end gap-3">
          <LucaPose pose="thinking" className="h-24 shrink-0" />
          <div className="mb-2">
            <TypingIndicator label={labels.thinking} />
          </div>
        </div>
      ) : (
        <div className="max-w-full space-y-2.5 break-words rounded-[1.25rem] rounded-tl-md bg-paper-2 px-4 py-3 text-[14.5px] leading-relaxed text-ink">
          <Markdown text={message.content} onInternal={onInternalLink} />
          {message.status === "streaming" && (
            <span className="ask-dot ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 rounded-full bg-accent" aria-hidden="true" />
          )}
        </div>
      )}

      {!isUser && message.streamError && (
        <p className="mono pl-1 text-accent-ink" role="alert">
          {labels.streamError[message.streamError] ?? labels.streamError.interrupted}
        </p>
      )}

      {!isUser && message.status !== "streaming" && message.links && message.links.length > 0 && (
        <div className="mt-1 w-full">
          <p className="mono mb-1.5 pl-1 text-muted">{labels.related}</p>
          <ul className="flex flex-wrap gap-1.5">
            {message.links.map((link) => (
              <li key={link.href}>
                <ChatAnchor
                  href={link.href}
                  onInternal={onInternalLink}
                  className="mono inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {link.label}
                  <span aria-hidden="true">{link.internal ? "→" : "↗"}</span>
                </ChatAnchor>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.li>
  );
}
