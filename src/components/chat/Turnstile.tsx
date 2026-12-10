"use client";

import { useEffect, useRef } from "react";

/**
 * CAPTCHA adaptativo (Cloudflare Turnstile). Solo se carga cuando el
 * servidor lo pide tras detectar abuso; nunca en una visita normal.
 */

type TurnstileApi = {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void; theme?: string; language?: string }) => string;
  remove: (id: string) => void;
};

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript(): Promise<TurnstileApi> {
  const w = window as unknown as { turnstile?: TurnstileApi };
  if (w.turnstile) return Promise.resolve(w.turnstile);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    const s = existing ?? Object.assign(document.createElement("script"), { src: SCRIPT, async: true, defer: true });
    s.addEventListener("load", () => (w.turnstile ? resolve(w.turnstile) : reject(new Error("turnstile"))));
    s.addEventListener("error", () => reject(new Error("turnstile")));
    if (!existing) document.head.appendChild(s);
  });
}

export function Turnstile({ siteKey, locale, onToken }: { siteKey: string; locale: string; onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  });

  useEffect(() => {
    let id: string | undefined;
    let api: TurnstileApi | undefined;
    let cancelled = false;
    loadScript()
      .then((t) => {
        if (cancelled || !ref.current) return;
        api = t;
        id = t.render(ref.current, { sitekey: siteKey, theme: "light", language: locale, callback: (token) => cb.current(token) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (api && id) api.remove(id);
    };
  }, [siteKey, locale]);

  return <div ref={ref} className="min-h-[65px]" />;
}
