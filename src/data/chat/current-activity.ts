import { education } from "@/data/education";

/** Solo actividad confirmada por Luca. El estado de una ficha del portfolio no la activa acá. */
export const currentActivity = {
  updatedAt: "2026-12-13",
  studies: {
    es: `Luca sigue cursando la ${education.degree.es}. La finalización está prevista para ${education.expectedEnd}.`,
    en: `Luca is pursuing a ${education.degree.en} and expects to graduate in ${education.expectedEnd}.`,
  },
  mainProject: {
    id: "enjambre",
    progress: {
      es: "Tras los reconocimientos que recibieron en el Rally Latinoamericano de Innovación de 2026, Luca y su equipo trabajan para convertir la propuesta original en un sistema funcional. Se enfocan en la simulación de drones, la telemetría, la comunicación entre sistemas y la coordinación de múltiples drones.",
      en: "After earning recognition at the 2026 Latin American Innovation Rally, Luca and his team are working to turn their original proposal into a functioning system. They focus on drone simulation, telemetry, communication between systems and coordination of multiple drones.",
    },
  },
  personal: {
    es: "En paralelo, desarrolla proyectos personales, explora nuevas tecnologías y sigue aprendiendo sobre desarrollo de software e inteligencia artificial.",
    en: "He also works on personal projects, explores new technologies and continues learning about software development and artificial intelligence.",
  },
};
