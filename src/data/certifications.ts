import type { Certification } from "@/types";

/**
 * CERTIFICACIONES Y FORMACIÓN COMPLEMENTARIA
 * ------------------------------------------------------------------
 * Una sola fuente para la sección de certificaciones.
 * - category: "certification" (profesional), "course" (curso o trayecto
 *   completado) o "participation" (certificado de participación).
 * - date: fecha de emisión. Si falta, se muestra "Fecha a confirmar".
 * - credentialUrl: solo credenciales verificables reales (Credly, NetAcad…).
 * - linkedinPost: URL exacta de la publicación (la fecha se deriva del id).
 * - includes: cursos de un trayecto, solo los confirmados.
 * No cargar certificados de compañeros ni inferir cursos no confirmados.
 */
export const certifications: Certification[] = [
  {
    id: "cisco-junior-cybersecurity-analyst",
    name: {
      es: "Junior Cybersecurity Analyst Career Path",
      en: "Junior Cybersecurity Analyst Career Path",
    },
    issuer: "Cisco Networking Academy",
    category: "course",
    // Fecha e ID: perfil de LinkedIn (captura enviada por Luca, 09/12/2026).
    date: "2025-11",
    credentialId: "e3a469a5-d087-4502-8ccc-34b6eab6e1c0",
    notes: "Falta la URL de «Mostrar credencial» (Credly) y los cursos individuales del trayecto.",
    published: true,
  },
  {
    id: "cisco-ethical-hacker",
    name: { es: "Ethical Hacker", en: "Ethical Hacker" },
    issuer: "Cisco Networking Academy",
    category: "course",
    // Fecha e ID: perfil de LinkedIn (captura enviada por Luca, 09/12/2026).
    date: "2026-06",
    credentialId: "6190397c-3a9d-49b1-9f2b-b9cfdb5e4e0e",
    notes: "Falta la URL de «Mostrar credencial» (Credly).",
    published: true,
  },
  {
    id: "santander-google-ia-productividad",
    name: {
      es: "Google: Inteligencia Artificial y Productividad",
      en: "Google: Artificial Intelligence and Productivity",
    },
    issuer: "Santander Open Academy",
    partner: "Google",
    category: "course",
    // La fecha es la de la publicación (derivada del id de actividad de LinkedIn).
    date: "2025-08",
    linkedinPost: {
      url: "https://www.linkedin.com/posts/luca-saboredo-066b242a8_certificaci%C3%B3n-completada-finalic%C3%A9-el-curso-activity-7363211779415379973-VlAd",
      title: { es: "Certificación completada", en: "Course completed" },
      primary: true,
    },
    notes: "Fecha = publicación en LinkedIn (18/08/2025). Confirmar la fecha exacta del certificado y si hay enlace de credencial.",
    published: true,
  },
];
