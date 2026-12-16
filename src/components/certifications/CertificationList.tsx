"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { useSound } from "@/components/audio/AudioProvider";
import { ExternalButton } from "@/components/ui/ExternalButton";
import { cn } from "@/lib/utils";
import type { CertificationCategory } from "@/types";
import { IssuerMark } from "./IssuerMark";

export interface CertificationView {
  id: string;
  name: string;
  issuer: string;
  description?: string;
  credentialType?: string;
  partner?: string;
  category: CertificationCategory;
  /** Fecha ya formateada (ej. "ago. 2025"). */
  date?: string;
  credentialUrl?: string;
  certificateUrl?: string;
  credentialId?: string;
  post?: { url: string; date?: string };
  includes: string[];
  logo?: string;
  /** Insignia real del certificado (ej. la de Credly), si está cargada en /public. */
  badge?: string;
}

const ORDER: CertificationCategory[] = ["certification", "course", "participation"];

/**
 * Certificaciones como credenciales: un talón con la insignia (o la marca de la
 * institución) separado por una línea perforada, y el cuerpo con el nombre,
 * quién la emite, el estado y la fecha. Los cursos incluidos se despliegan.
 */
export function CertificationList({ items, initial = 99 }: { items: CertificationView[]; initial?: number }) {
  const t = useTranslations("certifications");
  const { play } = useSound();
  const [all, setAll] = useState(false);
  const shown = [...items].sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));

  return (
    <div>
      <ul className="space-y-3">
        {(all ? shown : shown.slice(0, initial)).map((c, i) => (
          <Credential key={c.id} c={c} i={i} />
        ))}
      </ul>
      {shown.length > initial && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => {
            play(all ? "click" : "open");
            setAll((v) => !v);
          }}
          className="mono mt-4 text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          {all ? t("less") : t("more", { n: shown.length })}
        </button>
      )}
    </div>
  );
}

function Credential({ c, i }: { c: CertificationView; i: number }) {
  const t = useTranslations("certifications");
  const { play } = useSound();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const hasIncludes = c.includes.length > 0;

  return (
    <li
      className="group relative grid grid-cols-[6.25rem_minmax(0,1fr)] overflow-hidden rounded-[20px] bg-card shadow-[var(--shadow-photo)] transition-[translate,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:grid-cols-[8.5rem_minmax(0,1fr)]"
      onPointerEnter={(e) => e.pointerType === "mouse" && play("note", { pitch: 1 + i * 0.125 })}
    >
      {/* Talón: la insignia, sobre el gris del papel. */}
      <div className="relative grid place-items-center bg-paper-2 px-3 py-5">
        {c.badge ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.badge}
            alt={t("badgeAlt", { name: c.name })}
            className="size-[4.5rem] object-contain transition-transform duration-500 ease-[var(--ease-pop)] group-hover:-rotate-6 group-hover:scale-105 sm:size-[5.5rem]"
          />
        ) : (
          <IssuerMark issuer={c.issuer} className="transition-transform duration-500 ease-[var(--ease-pop)] group-hover:-rotate-3 group-hover:scale-105" />
        )}
      </div>

      {/* Perforación entre el talón y el cuerpo. */}
            <span aria-hidden="true" className="pointer-events-none absolute -top-2.5 left-[6.25rem] size-5 -translate-x-1/2 rounded-full border border-line bg-paper sm:left-[8.5rem]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-2.5 left-[6.25rem] size-5 -translate-x-1/2 rounded-full border border-line bg-paper sm:left-[8.5rem]" />

      <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="mono inline-flex items-center gap-1.5 text-accent-ink">
            <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            {t(`category.${c.category}`)}
          </span>
          {c.date && <span className="readout text-muted">{c.date}</span>}
        </div>

        <h4 className="mt-2 text-[1.2rem] font-bold leading-[1.1] tracking-[-0.025em] text-ink [font-variation-settings:'wdth'_108] [text-wrap:balance] sm:text-[1.45rem]">
          {c.name}
        </h4>
        <p className="mt-1.5 text-[0.95rem] text-ink-2">
          {c.issuer}
          {c.partner && <span className="text-muted">, {t("with", { partner: c.partner })}</span>}
        </p>

        {c.credentialType && <p className="mono mt-2 text-muted">{c.credentialType}</p>}
        {c.description && <p className="mt-2 max-w-prose text-[0.9rem] leading-relaxed text-ink-2">{c.description}</p>}

        {(c.credentialId || c.credentialUrl || c.certificateUrl || c.post || hasIncludes) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {c.credentialUrl && <ExternalButton link={{ href: c.credentialUrl, kind: "credential" }} />}
            {c.certificateUrl && <ExternalButton link={{ href: c.certificateUrl, kind: "official", label: t("viewCertificate") }} />}
            {c.post && <ExternalButton link={{ href: c.post.url, kind: "linkedin" }} />}
            {c.credentialId && <CredentialId id={c.credentialId} />}
            {hasIncludes && (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panel}
                onClick={() => {
                  play(open ? "tick" : "open");
                  setOpen((v) => !v);
                }}
                className="mono inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
              >
                {t("includes", { n: c.includes.length })}
                <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              id={panel}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              {c.includes.map((x) => (
                <li key={x} className="mt-2 flex gap-2 text-[0.9rem] text-ink-2">
                  <span className="text-faint" aria-hidden="true">
                    —
                  </span>
                  {x}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** ID de la credencial, abreviado, con botón para copiarlo completo. */
function CredentialId({ id }: { id: string }) {
  const t = useTranslations("certifications");
  const { play } = useSound();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          play("tick");
          setDone(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
      title={id}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-line pl-3.5 pr-3 text-ink-2 transition-colors hover:border-ink hover:text-ink"
    >
      <span className="mono text-muted">{t("credentialId")}</span>
      <span className="readout">{id.slice(0, 8)}…</span>
      {done ? <Check className="size-3.5 text-ok" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      <span className="sr-only" aria-live="polite">
        {done ? t("copied") : t("copyId")}
      </span>
    </button>
  );
}
