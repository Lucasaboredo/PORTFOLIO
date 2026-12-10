/** Secciones de la home (ids de ancla) y su clave de traducción en `nav`. */
export const SECTION_IDS = {
  intro: "inicio",
  experiences: "experiencias",
  projects: "proyectos",
  about: "sobre-mi",
  journey: "trayectoria",
  tech: "tecnologias",
  archive: "archivo",
  contact: "contacto",
} as const;

export const NAV_ITEMS = [
  { id: SECTION_IDS.experiences, key: "experiences" },
  { id: SECTION_IDS.projects, key: "projects" },
  { id: SECTION_IDS.about, key: "about" },
  { id: SECTION_IDS.journey, key: "journey" },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];
