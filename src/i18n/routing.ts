import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/experiencias/[slug]": { es: "/experiencias/[slug]", en: "/experiences/[slug]" },
    "/proyectos/[slug]": { es: "/proyectos/[slug]", en: "/projects/[slug]" },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
