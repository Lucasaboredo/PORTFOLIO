/**
 * Tipos centrales del portfolio.
 * Todo el contenido vive en `src/data/*` y se tipa con estas interfaces.
 */

export type Locale = "es" | "en";

/** Texto en ambos idiomas. */
export type Localized = { es: string; en: string };

/** Lista de textos en ambos idiomas. */
export type LocalizedList = { es: string[]; en: string[] };

/* ------------------------------------------------------------------ */
/* Medios                                                              */
/* ------------------------------------------------------------------ */

/**
 * Metadatos opcionales para una fotografía concreta.
 * Se asocian por nombre de archivo (ej. "equipo-loisis.jpg").
 */
export interface PhotoMeta {
  alt?: Localized;
  caption?: Localized;
  /**
   * Encuadre CSS `object-position` para evitar recortar rostros.
   * Ej: "50% 30%", "center top", "20% 50%".
   */
  position?: string;
  /** Ocultar esta foto sin borrarla del disco. */
  hidden?: boolean;
}

/** Imagen resuelta (descubierta en /public y lista para next/image). */
export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  position?: string;
  fileName: string;
}

/** Video local (public/videos) o externo (YouTube). */
export interface VideoAsset {
  kind: "file" | "youtube";
  src: string;
  title: string;
  poster?: string;
}

/** Video declarado manualmente en los datos. */
export interface VideoEntry {
  kind: "file" | "youtube";
  /** Ruta en /public (kind=file) o ID de YouTube (kind=youtube). */
  src: string;
  title: Localized;
  poster?: string;
}

export interface ExternalLink {
  label: Localized;
  href: string;
  kind?: "repo" | "demo" | "official" | "video" | "site" | "other";
}

/* ------------------------------------------------------------------ */
/* Experiencias                                                        */
/* ------------------------------------------------------------------ */

export type ExperienceCategory =
  | "hackathon"
  | "innovation"
  | "entrepreneurship"
  | "research"
  | "community"
  | "recognition";

export type ExperienceStatus = "completed" | "ongoing" | "upcoming";

export interface Recognition {
  title: Localized;
  detail?: Localized;
  /** Número destacado opcional (ej. "1", "8"). */
  rank?: string;
  /** Enlace a la fuente oficial del reconocimiento. */
  href?: string;
  /** Ícono: trofeo (por defecto) o voto del público. */
  kind?: "award" | "vote";
}

export interface TeamMember {
  name: string;
  /** Perfil público opcional. */
  url?: string;
  isMe?: boolean;
}

export interface Experience {
  id: string;
  /** Slug de la URL: /experiencias/[slug] */
  slug: string;
  title: Localized;
  /** Nombre corto para tarjetas y nodos. */
  shortTitle: string;
  /** Nombre del evento u organización. */
  event: Localized;
  organization?: string;
  /** Fecha legible. */
  dateLabel: Localized;
  /** Fecha ISO para ordenar (YYYY-MM o YYYY-MM-DD). */
  date: string;
  location: Localized;
  /** Sede o institución (opcional). */
  venue?: Localized;
  /** Coordenadas reales del lugar (opcional, se muestran como detalle). */
  coordinates?: { lat: number; lng: number };
  categories: ExperienceCategory[];
  /** Proyecto desarrollado (nombre visible). */
  projectName?: string;
  /** IDs de proyectos relacionados (src/data/projects.ts). */
  relatedProjects?: string[];
  team?: { name?: string; track?: string; members?: TeamMember[] };
  summary: Localized;
  story: LocalizedList;
  participation: Localized;
  technologies?: string[];
  recognitions?: Recognition[];
  links?: ExternalLink[];
  /** Videos declarados manualmente (YouTube, etc). Los .mp4 de public/videos/<slug> se detectan solos. */
  videos?: VideoEntry[];
  /** Metadatos por archivo de las fotos en public/images/experiences/<slug>. */
  photos?: Record<string, PhotoMeta>;
  /** Carpeta de medios si difiere del slug. */
  mediaFolder?: string;
  /** IDs de intereses (constelación). */
  interests?: string[];
  status: ExperienceStatus;
  statusNote?: Localized;
  featured?: boolean;
  /** Si es false la experiencia no se muestra en ningún lado. */
  published: boolean;
  /** Si tiene página individual propia. */
  hasPage: boolean;
  /** Texto de aviso (ej: "no atribuir resultados"). Solo interno. */
  notes?: string;
}

/* ------------------------------------------------------------------ */
/* Proyectos                                                           */
/* ------------------------------------------------------------------ */

export type ProjectCategory =
  | "ai"
  | "software"
  | "mobile"
  | "systems"
  | "research"
  | "professional";

export type ProjectStatus =
  | "in-development"
  | "prototype"
  | "completed"
  | "concept"
  | "early-stage"
  | "planning"
  | "academic";

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: Localized;
  description: Localized;
  highlights?: LocalizedList;
  categories: ProjectCategory[];
  /** Opcional: si no se conoce el estado, no se muestra. */
  status?: ProjectStatus;
  /** "selected": sección principal. "archive": lista de otros proyectos. */
  tier: "selected" | "archive";
  year?: string;
  context?: Localized;
  technologies: string[];
  links?: ExternalLink[];
  /** ID de la experiencia en la que nació. */
  experienceId?: string;
  interests?: string[];
  photos?: Record<string, PhotoMeta>;
  mediaFolder?: string;
  featured?: boolean;
  published: boolean;
  hasPage: boolean;
  /** Advertencia visible (ej. MedLink AI no es herramienta clínica). */
  disclaimer?: Localized;
}

/* ------------------------------------------------------------------ */
/* Clientes                                                            */
/* ------------------------------------------------------------------ */

export interface ClientWork {
  id: string;
  name: string;
  sector: Localized;
  description: Localized;
  scope: LocalizedList;
  links: { label: string; href: string }[];
  photos?: Record<string, PhotoMeta>;
  mediaFolder: string;
  /** Caso destacado: se muestra grande, con capturas desktop + mobile. */
  featured?: boolean;
  /** Funcionalidades técnicas destacadas. */
  highlights?: LocalizedList;
  /** Stack e integraciones. */
  stack?: string[];
  /** Con quién se desarrolló. */
  credit?: Localized;
  /** Aclaración breve (ej. "no es una plantilla"). */
  note?: Localized;
  published: boolean;
}

/* ------------------------------------------------------------------ */
/* Timeline, tecnologías, formación                                    */
/* ------------------------------------------------------------------ */

export interface TechGroup {
  id: string;
  label: Localized;
  items: string[];
}

export interface Education {
  institution: string;
  institutionShort: string;
  faculty: Localized;
  degree: Localized;
  period: string;
  expectedEnd: string;
  intermediate: { title: Localized; year: string };
}

export interface Certification {
  id: string;
  name: Localized;
  issuer: string;
  date?: string;
  credentialUrl?: string;
  /** Imagen del certificado en /public/images/certifications */
  image?: string;
  published: boolean;
}

/* ------------------------------------------------------------------ */
/* Archivo fotográfico "Momentos del camino"                            */
/* ------------------------------------------------------------------ */

/**
 * Foto del archivo. `src` es relativo a /public/images
 * (ej. "experiences/trama/03-panel.jpg" o "gallery/uader.jpg").
 */
export interface ArchiveEntry {
  src: string;
  /** Experiencia de origen: aporta fecha, lugar y enlace. */
  experienceId?: string;
  /** Anotación editorial breve. */
  note?: Localized;
  /** Datos manuales para fotos sin experiencia asociada. */
  event?: Localized;
  year?: string;
  location?: Localized;
  alt?: Localized;
  position?: string;
  /** Tamaño en la composición. */
  size?: "s" | "m" | "l";
  hidden?: boolean;
}

export interface ArchivePhoto extends ImageAsset {
  note?: string;
  event?: string;
  year?: string;
  location?: string;
  href?: string;
  size: "s" | "m" | "l";
}
