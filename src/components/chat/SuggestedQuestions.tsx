"use client";

import { motion, useReducedMotion } from "motion/react";

/** Preguntas sugeridas: cambian según la conversación (las propone el servidor). */
export function SuggestedQuestions({
  items,
  label,
  disabled,
  onPick,
}: {
  items: string[];
  label: string;
  disabled?: boolean;
  onPick: (q: string) => void;
}) {
  const reduce = useReducedMotion();
  if (!items.length) return null;
  return (
    <div>
      <p className="mono mb-2 text-muted">{label}</p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((q, i) => (
          <motion.li
            key={q}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(q)}
              className="bg-paper-2 px-2.5 py-1.5 text-left text-[13px] leading-snug text-ink transition-colors hover:bg-accent disabled:opacity-40 disabled:hover:bg-paper-2"
            >
              {q}
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
