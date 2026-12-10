import type { Certification } from "@/types";

/**
 * CERTIFICACIONES
 * Espacio preparado para certificados de Cisco, Santander, Google y UADER.
 * Agregá cada certificado con su nombre exacto y `published: true`.
 * Imagen opcional en public/images/certifications/.
 *
 * Ejemplo:
 * {
 *   id: "cisco-xxx",
 *   name: { es: "Nombre exacto del curso", en: "Exact course name" },
 *   issuer: "Cisco Networking Academy",
 *   date: "2025",
 *   credentialUrl: "https://...",
 *   image: "/images/certifications/cisco-xxx.jpg",
 *   published: true,
 * },
 */
export const certifications: Certification[] = [];
