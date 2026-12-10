import type { TechGroup } from "@/types";

/** Tecnologías agrupadas por aplicación. Sin porcentajes ni niveles. */
export const technologies: TechGroup[] = [
  { id: "frontend", label: { es: "Frontend", en: "Frontend" }, items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML", "CSS"] },
  { id: "backend", label: { es: "Backend", en: "Backend" }, items: ["Node.js", "Express", "Python", "FastAPI", "APIs REST"] },
  { id: "mobile", label: { es: "Mobile", en: "Mobile" }, items: ["React Native", "Expo", "Kotlin", "Jetpack Compose"] },
  { id: "databases", label: { es: "Bases de datos", en: "Databases" }, items: ["PostgreSQL", "Supabase", "Neon", "SQLite", "DynamoDB"] },
  { id: "infra", label: { es: "Infraestructura", en: "Infrastructure" }, items: ["Git", "GitHub", "Docker", "Linux", "WSL2", "Vercel", "Cloudinary"] },
  { id: "ai", label: { es: "Inteligencia artificial", en: "Artificial intelligence" }, items: ["LLM", "Agentes de IA", "Automatización", "STT", "TTS"] },
  { id: "autonomy", label: { es: "Sistemas autónomos", en: "Autonomous systems" }, items: ["PX4", "Gazebo", "MAVSDK", "MAVLink"] },
  { id: "computing", label: { es: "Computación", en: "Computing" }, items: ["C++", "OpenMP", "MPI", "Computación paralela", "Sistemas distribuidos"] },
];

/** Traducciones de términos técnicos en español usados en los datos. */
export const techTermsEn: Record<string, string> = {
  "APIs REST": "REST APIs",
  "Integración de LLM": "LLM integration",
  "Agentes de IA": "AI agents",
  "Automatización": "Automation",
  "Sistemas distribuidos": "Distributed systems",
  "Computación paralela": "Parallel computing",
  "Telemetría": "Telemetry",
  "Simulación": "Simulation",
  "Información geoespacial": "Geospatial data",
  "Sensores": "Device sensors",
  "Inteligencia artificial": "Artificial intelligence",
  "Visión por computadora": "Computer vision",
  "Proyectos académicos": "Academic projects",
  "Emprendimiento": "Entrepreneurship",
  "Innovación": "Innovation",
  "Investigación": "Research",
  "Título": "Degree",
};
