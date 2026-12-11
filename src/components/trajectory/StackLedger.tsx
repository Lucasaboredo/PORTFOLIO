"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSound } from "@/components/audio/AudioProvider";

export interface StackFolder {
  id: string;
  label: string;
  files: { name: string; file: string }[];
}

/** Escala pentatónica: cada herramienta suena como una nota distinta. */
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];

/**
 * Stack como un índice compacto sobre una superficie gris: un área por columna
 * (con su carpeta) y las herramientas como texto en línea. Al pasar por una,
 * la ruta de su archivo aparece abajo. Queda en segundo plano respecto de
 * formación y certificaciones.
 */
export function StackLedger({ folders }: { folders: StackFolder[] }) {
  const t = useTranslations("trajectory");
  const { play } = useSound();
  const [path, setPath] = useState<string | null>(null);

  return (
    <div className="rounded-[24px] bg-paper-2 p-5 sm:p-7">
      <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {folders.map((f, fi) => (
          <div key={f.id} className="min-w-0">
            <dt className="mb-2 text-[0.95rem] font-semibold tracking-[-0.01em] text-ink">{f.label}</dt>
            <dd className="flex flex-wrap items-start gap-x-1 gap-y-1">
              {f.files.map((x, i) => {
                const here = `${f.id}/${x.file}`;
                const on = path === here;
                return (
                  <span
                    key={x.file}
                    tabIndex={0}
                    onPointerEnter={(e) => {
                      setPath(here);
                      if (e.pointerType === "mouse") play("tick", { pitch: SCALE[(fi + i) % SCALE.length] });
                    }}
                    onFocus={() => setPath(here)}
                    className={`rounded-full px-2 py-0.5 text-[0.875rem] leading-snug outline-none transition-colors duration-200 ${
                      on ? "bg-ink text-paper" : "text-ink-2 hover:bg-card hover:text-ink focus-visible:bg-card"
                    }`}
                  >
                    {x.name}
                  </span>
                );
              })}
            </dd>
          </div>
        ))}
      </dl>
      {/* La ruta de la herramienta señalada: el guiño al repositorio. */}
      <p className="readout mt-6 text-muted [overflow-wrap:anywhere]" aria-live="off">
        {path ? `~/stack/${path}` : t("stackHint")}
      </p>
    </div>
  );
}
