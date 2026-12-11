import type { ArchiveEntry } from "@/types";

/**
 * MOMENTOS DEL CAMINO — archivo fotográfico
 * ------------------------------------------------------------------
 * Cada entrada apunta a una foto dentro de /public/images.
 * - Con `experienceId`, la fecha, el lugar y el enlace salen de la experiencia.
 * - Para fotos sueltas (ej. en /public/images/gallery/), completá event/year/location.
 * - `size`: "s" | "m" | "l" controla el tamaño en la composición.
 * - `note`: anotación breve, escrita a mano.
 * - El orden del array es el orden de la composición.
 *
 * Ejemplo de foto suelta:
 * {
 *   src: "gallery/primer-dia-2023.jpg",
 *   event: { es: "Primer día de cursada", en: "First day of classes" },
 *   year: "2023",
 *   location: { es: "Buenos Aires", en: "Buenos Aires" },
 *   alt: { es: "…", en: "…" },
 *   note: { es: "…", en: "…" },
 *   size: "m",
 * },
 */
export const archive: ArchiveEntry[] = [
  {
    src: "experiences/platanus-hack/02-apertura.jpg",
    experienceId: "platanus-hack-2026",
    note: { es: "Arrancan las 36 horas.", en: "The 36 hours begin." },
    size: "l",
  },
  {
    src: "experiences/enjambre/02-presentacion.jpg",
    experienceId: "rally-2026",
    note: { es: "Presentando ENJAMBRE.", en: "Pitching ENJAMBRE." },
    size: "m",
  },
  {
    src: "experiences/platanus-hack/03-credencial.jpg",
    experienceId: "platanus-hack-2026",
    note: { es: "8 → 10 de mayo.", en: "May 8 → 10." },
    size: "s",
  },
  {
    src: "experiences/trama/03-panel.jpg",
    experienceId: "trama-2026",
    note: { es: "Escuchar a quienes ya lo hicieron.", en: "Listening to people who've done it." },
    size: "m",
  },
  {
    src: "experiences/enjambre/01-cierre-certificados.jpg",
    experienceId: "rally-2026",
    note: { es: "1.º en Innovación, sede UTN FRCU.", en: "1st in Innovation, UTN FRCU venue." },
    size: "l",
  },
  {
    src: "experiences/platanus-hack/05-sede.jpg",
    experienceId: "platanus-hack-2026",
    note: { es: "400 km después.", en: "400 km later." },
    size: "s",
  },
  {
    src: "experiences/enjambre/03-desarrollo.jpg",
    experienceId: "rally-2026",
    note: { es: "Hasta tarde.", en: "Late into the night." },
    size: "m",
  },
  {
    src: "experiences/desafio-ciudadania/01-equipo.jpg",
    experienceId: "desafio-ciudadania",
    note: { es: "Equipo STUGO.", en: "Team STUGO." },
    size: "m",
  },
  {
    src: "experiences/trama/01-trama.jpg",
    experienceId: "trama-2026",
    size: "s",
  },
  {
    src: "experiences/platanus-hack/04-equipo-selfie.jpg",
    experienceId: "platanus-hack-2026",
    note: { es: "Team 24.", en: "Team 24." },
    size: "m",
  },
  {
    src: "experiences/trama/04-charla-tiendanube.jpg",
    experienceId: "trama-2026",
    size: "s",
  },
  {
    src: "experiences/enjambre/04-apertura.jpg",
    experienceId: "rally-2026",
    size: "l",
  },
  {
    src: "experiences/trama/06-cierre.jpg",
    experienceId: "trama-2026",
    size: "s",
  },
];
