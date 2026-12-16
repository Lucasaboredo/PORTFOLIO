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
    id: "nasa-open-science-101",
    name: { es: "NASA Open Science 101", en: "NASA Open Science 101" },
    issuer: "NASA (National Aeronautics and Space Administration)",
    category: "certification",
    date: "2026-12-15",
    credentialUrl: "https://www.credly.com/badges/87f96d03-7f33-4963-a8b8-075c718d4bea/public_url",
    certificateUrl: "/certificates/nasa-open-science-101.pdf",
    credentialId: "87f96d03-7f33-4963-a8b8-075c718d4bea",
    credentialType: { es: "Certificate of Achievement", en: "Certificate of Achievement" },
    description: {
      es: "Principios y prácticas de ciencia abierta: uso y difusión de datos, código y resultados, junto con herramientas, colaboración y pautas éticas de investigación.",
      en: "Open science principles and practices: using and sharing data, code, and results, alongside research tools, collaboration, and ethical guidelines.",
    },
    published: true,
  },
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
    description: {
      es: "Trayecto sobre seguridad de redes y equipos, amenazas, alertas, vulnerabilidades, gestión de riesgos y fundamentos de respuesta a incidentes.",
      en: "A learning path covering network and endpoint security, threats, alerts, vulnerabilities, risk management, and incident response fundamentals.",
    },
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
    description: {
      es: "Formación en seguridad ofensiva para delimitar y realizar evaluaciones de vulnerabilidades, documentar hallazgos y proponer medidas de mitigación.",
      en: "Offensive security training on scoping and conducting vulnerability assessments, reporting findings, and recommending mitigation measures.",
    },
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
    description: {
      es: "Introducción práctica a la IA y su uso para mejorar la productividad: conceptos básicos y aplicaciones para automatizar tareas, generar ideas y resolver problemas.",
      en: "A practical introduction to AI for productivity: core concepts and applications for automating tasks, generating ideas, and solving problems.",
    },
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
