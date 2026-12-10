/**
 * Enlaces de contacto. Dejá `null` lo que todavía no está configurado:
 * los componentes lo ocultan automáticamente.
 */
export const socialLinks = {
  github: { label: "GitHub", handle: "Lucasaboredo", href: "https://github.com/Lucasaboredo" },
  linkedin: {
    label: "LinkedIn",
    handle: "luca-saboredo",
    href: "https://www.linkedin.com/in/luca-saboredo-066b242a8/",
  },
  /** Pendiente de configurar. Ej: { label: "Email", handle: "hola@dominio.com", href: "mailto:hola@dominio.com" } */
  email: null as null | { label: string; handle: string; href: string },
};

export type SocialKey = keyof typeof socialLinks;
