import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "./site";

type Href = Parameters<typeof getPathname>[0]["href"];

/** URL absoluta de una ruta en un idioma. */
export function absoluteUrl(href: Href, locale: string) {
  const path = getPathname({ href, locale });
  return `${siteUrl}${path === "/" ? "" : path}` || siteUrl;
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
