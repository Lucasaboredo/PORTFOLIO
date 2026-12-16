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

/**
 * Tipo de enlace externo. Define el ícono, el texto por defecto y el sonido.
 * - repo: repositorio público (nunca enlazar repos privados).
 * - demo: aplicación desplegada.
 * - official: página oficial del evento o del proyecto.
 * - recognition: fuente que respalda un reconocimiento.
 * - credential: credencial verificable (Credly, Cisco, etc).
 * - linkedin: publicación concreta de LinkedIn (nunca el perfil general).
 * - press: nota de prensa o institucional.
 */
export type LinkKind =
  | "repo"
  | "demo"
  | "official"
  | "video"
  | "site"
  | "linkedin"
  | "credential"
  | "recognition"
  | "press"
  | "other";

export interface ExternalLink {
  label: Localized;
  href: string;
  kind?: LinkKind;
}

/** Publicación de LinkedIn sobre una experiencia, proyecto o certificación. */
export interface LinkedInPost {
  /** URL exacta de la publicación (…/posts/…-activity-<id>-…). */
  url: string;
  title: Localized;
  /** Fecha ISO (YYYY-MM-DD). Se puede derivar del id de actividad. */
  date?: string;
  /** La más representativa: es la que abre el botón principal. */
  primary?: boolean;
}

/** Fuente usada para verificar un dato (para CONTENT_AUDIT.md y el detalle). */
export interface Source {
  label: string;
  url: string;
  /** Qué confirma esta fuente. */
  confirms?: string;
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
  /**
   * award = premio otorgado por un jurado (trofeo).
   * vote = votación del público (ícono de voto). Se muestran distinto
   * para no confundir un premio general con una votación abierta.
   */
  kind?: "award" | "vote";
  /** Cifra verificada que acompaña al reconocimiento (ej. "403 de 1.176 votos"). */
  figure?: Localized;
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
  /** Foto (nombre de archivo) que acompaña la participación en el detalle; sale de la galería. */
  participationPhoto?: string;
  technologies?: string[];
  recognitions?: Recognition[];
  /** Repositorio, demo, sitio oficial, prensa… (uno por tipo, salvo prensa). */
  links?: ExternalLink[];
  /** Publicaciones de LinkedIn sobre la experiencia (una marcada como primary). */
  linkedinPosts?: LinkedInPost[];
  /** Fuentes que respaldan fechas, lugares y reconocimientos. */
  sources?: Source[];
  /** true = fecha, lugar y logros contrastados con una fuente. */
  verified?: boolean;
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
  links: { label: string; href: string; kind?: LinkKind }[];
  /** Publicaciones de LinkedIn donde se presentó el trabajo. */
  linkedinPosts?: LinkedInPost[];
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
  degree: Localized;
  period: string;
  expectedEnd: string;
  intermediate: { title: Localized; year: string };
}

/**
 * - certification: certificación profesional (examen o insignia verificable).
 * - course: curso o trayecto formativo completado.
 * - participation: certificado de participación en un evento.
 */
export type CertificationCategory = "certification" | "course" | "participation";

export interface Certification {
  id: string;
  /** Nombre oficial, tal como figura en la credencial. */
  name: Localized;
  /** Descripción breve para la ficha pública. */
  description?: Localized;
  /** Tipo oficial del certificado, si corresponde. */
  credentialType?: Localized;
  issuer: string;
  /** Con contenido de… (ej. Google en un curso de Santander Open Academy). */
  partner?: string;
  category: CertificationCategory;
  /** Fecha de emisión ISO (YYYY-MM o YYYY-MM-DD). Vacía = pendiente. */
  date?: string;
  credentialUrl?: string;
  /** PDF oficial del certificado, si está disponible en /public. */
  certificateUrl?: string;
  /** ID de la credencial tal como figura en LinkedIn / Credly. */
  credentialId?: string;
  linkedinPost?: LinkedInPost;
  /** Cursos que componen un trayecto (solo los confirmados). */
  includes?: Localized[];
  /** Logo en /public/images/certifications (opcional; si falta se usa un monograma). */
  logo?: string;
  /** Imagen del certificado en /public/images/certifications */
  image?: string;
  /** Datos pendientes de confirmar (interno). */
  notes?: string;
  published: boolean;
}

/* ------------------------------------------------------------------ */
/* Archivo fotográfico "Momentos del camino"                            */
/* ------------------------------------------------------------------ */

/**
 * Foto del archivo. `src` es relativo a /public/images
 * (ej. "experiences/trama/03-panel.jpg" o "gallery/primer-dia.jpg").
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
