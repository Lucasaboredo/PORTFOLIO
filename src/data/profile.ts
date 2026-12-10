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
    photoPosition: "50% 28%",
  },

  /**
   * Indicador de disponibilidad.
   * `null` = no se muestra. No afirmar que busco trabajo si no está confirmado.
   * Ej: { es: "Abierto a nuevas oportunidades", en: "Open to new opportunities" }
   */
  availability: null as Localized | null,

  about: {
    title: { es: "Un poco sobre mí.", en: "A bit about me." } satisfies Localized,
    /** Texto de «Sobre mí» (provisto por Luca). */
    paragraphs: {
      es: [
        "Soy Analista en Sistemas y estudiante de Licenciatura en Sistemas de Información. Me apasiona la tecnología, la innovación y la posibilidad de transformar ideas en soluciones reales.",
        "Soy una persona curiosa, con iniciativa y ganas de seguir aprendiendo. Disfruto enfrentar nuevos desafíos, trabajar en equipo, compartir ideas y conocer personas con diferentes perspectivas. Busco constantemente nuevas oportunidades que me permitan crecer tanto personal como profesionalmente.",
        "Me interesa explorar cómo la tecnología puede resolver problemas, generar nuevas oportunidades y producir un impacto positivo.",
      ],
      en: [
        "I'm a Systems Analyst and an Information Systems student. I'm passionate about technology, innovation and the chance to turn ideas into real solutions.",
        "I'm curious, proactive and eager to keep learning. I enjoy taking on new challenges, working in teams, sharing ideas and meeting people with different perspectives. I'm always looking for new opportunities to grow both personally and professionally.",
        "I'm interested in exploring how technology can solve problems, create new opportunities and make a positive impact.",
      ],
    } satisfies LocalizedList,
    interests: {
      es: ["Desarrollo de software", "Inteligencia artificial", "Emprendimiento", "Innovación", "Investigación", "Tecnologías emergentes"],
      en: ["Software development", "Artificial intelligence", "Entrepreneurship", "Innovation", "Research", "Emerging technologies"],
    } satisfies LocalizedList,
    /** Fotos que acompañan "Sobre mí" (rutas en /public). */
    photos: [
      { src: "/images/profile/about-01.jpg", position: "50% 30%" },
      { src: "/images/profile/about-02.jpg", position: "70% 35%" },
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
