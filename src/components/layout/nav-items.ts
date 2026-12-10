/** Secciones de la home (ids de ancla) y su clave de traducción en `nav`. */
export const SECTION_IDS = {
  intro: "inicio",
  experiences: "experiencias",
  projects: "proyectos",
  about: "sobre-mi",
  journey: "trayectoria",
  work: "trabajo",
  contact: "contacto",
} as const;

/** Las cinco secciones numeradas (01–05), en orden de aparición. */
export const NAV_ITEMS = [
  { id: SECTION_IDS.experiences, key: "experiences", n: "01" },
  { id: SECTION_IDS.projects, key: "projects", n: "02" },
  { id: SECTION_IDS.about, key: "about", n: "03" },
  { id: SECTION_IDS.journey, key: "journey", n: "04" },
  { id: SECTION_IDS.work, key: "work", n: "05" },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];
