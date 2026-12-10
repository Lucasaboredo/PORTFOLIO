import type { RecognitionView } from "./RecognitionBadge";
import type { LightboxImage } from "@/components/gallery/Lightbox";
import type { ExternalButtonData } from "@/components/ui/ExternalButton";

/** Datos serializables de una experiencia para los componentes cliente. */
export interface ExperienceCardData {
  id: string;
  slug: string;
  hasPage: boolean;
  index: string;
  title: string;
  shortTitle: string;
  project?: string;
  team?: string;
  date: string;
  location: string;
  venue?: string;
  categories: string[];
  recognitions: RecognitionView[];
  summary: string;
  status?: string;
  featured: boolean;
  photos: LightboxImage[];
  /** Publicación principal de LinkedIn, repositorio y demo (máx. 3). */
  links: ExternalButtonData[];
}
