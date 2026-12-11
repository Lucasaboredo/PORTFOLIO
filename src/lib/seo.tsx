import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "./site";

type Href = Parameters<typeof getPathname>[0]["href"];

/** URL absoluta de una ruta en un idioma. */
export function absoluteUrl(href: Href, locale: string) {
  const path = getPathname({ href, locale });
  return `${siteUrl}${path === "/" ? "" : path}` || siteUrl;
}

/** Tamaño de la portada para compartir (Open Graph y X). */
export const OG_SIZE = { width: 1200, height: 630 };

/** La portada para compartir: /og.png, igual en los dos idiomas (solo cambia el texto alternativo). */
export function ogImage(locale: string) {
  return {
    url: `${siteUrl}/og.png`,
    ...OG_SIZE,
    type: "image/png",
    alt:
      locale === "es"
        ? "Luca Saboredo, Software Developer y Systems Analyst: su nombre y su foto sobre fondo naranja."
        : "Luca Saboredo, Software Developer and Systems Analyst: his name and photo on an orange background.",
  };
}

/**
 * Lo que cada página repite de Open Graph. Next no combina el openGraph de una
 * página con el del layout (lo reemplaza entero), así que va en cada una.
 */
export function ogBase(locale: string) {
  return {
    siteName: "Luca Saboredo",
    locale: locale === "es" ? "es_AR" : "en_US",
    alternateLocale: locale === "es" ? ["en_US"] : ["es_AR"],
  };
}

/** canonical + hreflang para metadata. */
export function alternatesFor(href: Href, locale: string) {
  const languages: Record<string, string> = {};
  for (const loc of routing.locales) languages[loc === "es" ? "es-AR" : "en"] = absoluteUrl(href, loc);
  languages["x-default"] = absoluteUrl(href, routing.defaultLocale);
  return { canonical: absoluteUrl(href, locale), languages };
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      // "<" se escribe como secuencia unicode para que ningún dato pueda cerrar la etiqueta <script>.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
