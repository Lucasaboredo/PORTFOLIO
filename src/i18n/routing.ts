import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "es"],
  // El inglés es el idioma principal: / es inglés y /es/... español.
  // Sin detección automática: la primera visita siempre entra en inglés.
  defaultLocale: "en",
  localeDetection: false,
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/experiencias/[slug]": { es: "/experiencias/[slug]", en: "/experiences/[slug]" },
    "/proyectos/[slug]": { es: "/proyectos/[slug]", en: "/projects/[slug]" },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
