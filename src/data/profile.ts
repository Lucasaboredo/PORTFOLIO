import type { Localized, LocalizedList } from "@/types";

/**
 * Datos personales y textos principales.
 * Editá acá los textos de la presentación, "Sobre mí", contacto y footer.
 */
export const profile = {
  name: "Luca Saboredo",
  firstName: "Luca",
  lastName: "Saboredo",
  initials: "LS",
  role: { es: "Desarrollador de software", en: "Software developer" } satisfies Localized,
  location: { es: "Argentina", en: "Argentina" } satisfies Localized,
  /** Coordenadas aproximadas de la provincia (detalle del indicador de ubicación). */

  intro: {
    greeting: { es: "Hola, soy Luca.", en: "Hi, I'm Luca." } satisfies Localized,
    description: {
      es: "Analista en Sistemas, estudiante de Licenciatura en Sistemas de Información y desarrollador de software de Argentina.",
      en: "Systems Analyst, Information Systems student and software developer from Argentina.",
    } satisfies Localized,
    body: {
      es: "Me gusta construir productos, explorar nuevas tecnologías y participar en experiencias que conecten innovación, tecnología y personas.",
      en: "I like building products, exploring new technologies and joining experiences that bring innovation, technology and people together.",
    } satisfies Localized,
    interests: ["Software Development", "AI", "Entrepreneurship", "Autonomous Systems"],
    /** Pie de la fotografía de la presentación. */
    photoCaption: {
      es: "Bootcamp Emprendedores, ITBA — 2026",
      en: "Entrepreneurs Bootcamp, ITBA — 2026",
    } satisfies Localized,
    photoPosition: "50% 28%",
  },

  /**
   * Indicador de disponibilidad.
   * `null` = no se muestra. No afirmar que busco trabajo si no está confirmado.
   * Ej: { es: "Abierto a nuevas oportunidades", en: "Open to new opportunities" }
   */
  availability: null as Localized | null,

  /** "Ahora mismo": lo que estoy haciendo (se muestra junto al indicador de ubicación). */
  now: {
    es: "Ahora: simulación de drones y telemetría para ENJAMBRE",
    en: "Now: drone simulation and telemetry for ENJAMBRE",
  } satisfies Localized,

  about: {
    title: { es: "Un poco sobre mí.", en: "A bit about me." } satisfies Localized,
    paragraphs: {
      es: [
        "Soy Luca Saboredo, Analista en Sistemas y estudiante avanzado de la Licenciatura en Sistemas de Información en la Universidad Autónoma de Entre Ríos.",
        "Me gusta desarrollar software, construir productos y aprender haciendo. Disfruto participar en hackathons, competencias de innovación y experiencias que me permitan conocer personas con diferentes perspectivas.",
        "Me interesan especialmente la inteligencia artificial, los sistemas distribuidos, la automatización, el emprendimiento y las tecnologías emergentes.",
        "Siempre estoy buscando nuevos desafíos que me permitan salir de lo que ya conozco y seguir aprendiendo.",
      ],
      en: [
        "I'm Luca Saboredo, a Systems Analyst and advanced Information Systems student at the Universidad Autónoma de Entre Ríos.",
        "I like developing software, building products and learning by doing. I enjoy hackathons, innovation competitions and experiences that let me meet people with different perspectives.",
        "I'm especially interested in artificial intelligence, distributed systems, automation, entrepreneurship and emerging technologies.",
        "I'm always looking for new challenges that take me beyond what I already know and keep me learning.",
      ],
    } satisfies LocalizedList,
    /** Fotos que acompañan "Sobre mí" (rutas en /public). */
    photos: [
      { src: "/images/experiences/trama/01-trama.jpg", position: "62% 30%" },
      { src: "/images/experiences/platanus-hack/04-equipo-selfie.jpg", position: "80% 40%" },
    ],
  },

  contact: {
    title: { es: "Siempre hay algo nuevo por construir.", en: "There's always something new to build." } satisfies Localized,
    body: {
      es: "Si estás trabajando en algo interesante, querés compartir una idea o simplemente conectar, podemos hablar.",
      en: "If you're working on something interesting, want to share an idea or just connect, let's talk.",
    } satisfies Localized,
  },

  footer: {
    signature: { es: "Luca Saboredo — Argentina.", en: "Luca Saboredo — Argentina." } satisfies Localized,
    credit: "Designed & developed by Luca Saboredo.",
  },

  /**
   * CV: colocá el PDF en esta ruta dentro de /public.
   * El enlace aparece automáticamente solo si el archivo existe.
   */
  cvPath: "/documents/cv-luca-saboredo.pdf",
};
