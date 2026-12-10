"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";
import { useEggs } from "@/components/eggs/EggsProvider";
import { cn } from "@/lib/utils";

export interface StackFolder {
  id: string;
  label: string;
  files: { name: string; file: string }[];
}

const ease = [0.16, 1, 0.3, 1] as const;
/** Escala pentatónica: cada archivo suena como una nota distinta. */
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];

/**
 * Las tecnologías como un repositorio: carpetas por área y un archivo por
 * herramienta. Las carpetas se abren y cierran; al pasar por un archivo,
 * la barra de estado muestra su ruta. Sin porcentajes ni niveles.
 */
export function StackTree({ folders, initialOpen = 2 }: { folders: StackFolder[]; initialOpen?: number }) {
  const t = useTranslations("trajectory");
  const { play } = useSound();
  const { toast } = useEggs();
  const [open, setOpen] = useState<Set<string>>(() => new Set(folders.slice(0, initialOpen).map((f) => f.id)));
  const [current, setCurrent] = useState<string | null>(null);
  const total = folders.reduce((n, f) => n + f.files.length, 0);

  const toggle = (id: string, i: number) => {
    const next = new Set(open);
    if (next.has(id)) {
      next.delete(id);
      play("click", { pitch: 0.8 });
    } else {
      next.add(id);
      play("open", { pitch: SCALE[i % SCALE.length] });
      if (next.size === folders.length) setTimeout(() => toast("$ tree ~/stack — " + t("stackFiles", { n: total })), 250);
    }
    setOpen(next);
  };

  return (
    <div className="window font-mono text-[12.5px]">
      <div className="mono flex items-center justify-between border-b border-line px-3 py-2 text-ink">
        <span>~/stack</span>
        <span className="text-muted">
          {folders.length} dir · {total} files
        </span>
      </div>

      <ul className="py-2" role="tree" aria-label={t("stack")}>
        {folders.map((f, i) => {
          const isOpen = open.has(f.id);
          return (
            <li key={f.id} role="treeitem" aria-expanded={isOpen} aria-selected={false}>
              <button
                type="button"
                onClick={() => toggle(f.id, i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
                className="group flex w-full items-center gap-2 px-3 py-2 text-left text-ink transition-colors hover:bg-paper-2 active:bg-paper-2 md:py-1"
              >
                <span className={cn("w-3 text-muted transition-transform duration-300", isOpen && "rotate-90")} aria-hidden="true">
                  ›
                </span>
                <span className={cn("transition-colors", isOpen ? "text-accent" : "text-ink")}>{f.id}/</span>
                <span className="truncate text-muted">{f.label !== f.id ? `# ${f.label}` : ""}</span>
                <span className="ml-auto text-faint">{f.files.length}</span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    role="group"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease }}
                    className="overflow-hidden"
                  >
                    {f.files.map((file, j) => {
                      const last = j === f.files.length - 1;
                      const path = `${f.id}/${file.file}`;
                      return (
                        <li
                          key={file.file}
                          role="treeitem"
                          aria-selected={false}
                          tabIndex={0}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== "mouse") return;
                            setCurrent(`${path} — ${file.name}`);
                            play("note", { pitch: SCALE[j % SCALE.length] * (i % 2 ? 0.75 : 1) });
                          }}
                          onFocus={() => setCurrent(`${path} — ${file.name}`)}
                          // Táctil: tocar un archivo muestra su nombre y suena su nota.
                          onClick={(e) => {
                            if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return;
                            setCurrent(`${path} — ${file.name}`);
                            play("note", { pitch: SCALE[j % SCALE.length] * (i % 2 ? 0.75 : 1) });
                          }}
                          onPointerLeave={(e) => e.pointerType === "mouse" && setCurrent(null)}
                          className="group flex cursor-default items-center gap-2 py-1.5 pl-[2.1rem] pr-3 text-ink-2 outline-none transition-colors hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper active:bg-ink active:text-paper md:py-[3px]"
                        >
                          <span className="text-faint group-hover:text-paper/50" aria-hidden="true">
                            {last ? "└─" : "├─"}
                          </span>
                          <span>{file.file}</span>
                          <span className="sr-only">{file.name}</span>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2 border-t border-line bg-paper-2 px-3 py-1.5 text-[11px] text-muted" aria-live="polite">
        <span className="size-1.5 bg-accent" aria-hidden="true" />
        <span className="line-clamp-2 sm:truncate">{current ?? t("stackHint")}</span>
      </div>
    </div>
  );
}
