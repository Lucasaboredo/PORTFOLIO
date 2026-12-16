/** Common ways visitors ask about a capability and the published records that demonstrate it. */
export const profileTopics: { phrases: string[]; evidence: string[] }[] = [
  {
    phrases: ["que me podes contar", "contame sobre el", "tell me about him", "career summary", "his background"],
    evidence: ["profile", "projects", "professional", "recognitions"],
  },
  {
    phrases: ["estudia", "que cursa", "que carrera sigue", "go to school", "his degree", "his studies", "studying"],
    evidence: ["education"],
  },
  {
    phrases: ["sabe hacer", "sabes hacer", "puede hacer", "se le da bien", "en que se destaca", "habilidades", "fortalezas", "capacidades", "que ofrece", "can he do", "can you do", "good at", "strengths", "skill set", "skills", "brings to the table"],
    evidence: ["profile", "professional:mayma", "experience:platanus-hack-2026", "project:satellite-tracker"],
  },
  {
    phrases: ["por que contratar", "deberia contratarlo", "por que contratarlo", "lo diferencia", "lo distingue", "buen candidato", "podria aportar", "why hire", "should we hire", "should i hire", "sets him apart", "stands out", "good fit"],
    evidence: ["professional:mayma", "experience:platanus-hack-2026", "experience:rally-2026"],
  },
  {
    phrases: ["data", "datos", "analytics", "analitica", "estadistica", "statistics", "modelado", "sql", "data engineering"],
    evidence: ["applied-data", "project:agropulse", "professional:mayma"],
  },
  {
    phrases: ["equipo", "colaboracion", "colabora", "team player", "teamwork", "in a team", "with others", "multidisciplinary", "multidisciplinario"],
    evidence: ["experience:platanus-hack-2026", "experience:rally-2026", "professional:mayma"],
  },
  {
    phrases: ["adaptabilidad", "se adapta", "presion", "adapts", "adaptability", "pressure", "tight deadlines"],
    evidence: ["experience:platanus-hack-2026", "experience:rally-2026"],
  },
  {
    phrases: ["comunicacion", "comunica", "communication", "communicate", "public speaking", "hablar en publico", "presentaciones", "pitch"],
    evidence: ["experience:rally-2026", "experience:trama-2026"],
  },
  {
    phrases: ["pensamiento critico", "critical thinking", "resolucion de problemas", "resuelve problemas", "problem solving", "solve problems", "solves problems"],
    evidence: ["experience:trama-2026", "experience:rally-2026", "project:agropulse"],
  },
  {
    phrases: ["iniciativa", "initiative", "proactivo", "proactive", "por su cuenta"],
    evidence: ["project:autonomous-academic-agent", "professional:mayma"],
  },
  {
    phrases: ["perseverancia", "constancia", "perseverance", "persistence", "sigue adelante"],
    evidence: ["experience:rally-2026", "project:enjambre"],
  },
  {
    phrases: ["aprendizaje continuo", "curiosidad", "sigue aprendiendo", "curiosity", "continuous learning", "keeps learning", "investigacion", "research"],
    evidence: ["profile", "project:medlink-ai", "certifications"],
  },
  {
    phrases: ["emprendimiento", "emprender", "entrepreneurship", "emprendedor"],
    evidence: ["experience:trama-2026", "project:electrolive"],
  },
  {
    phrases: ["full stack", "fullstack", "frontend", "front end", "backend", "back end", "integraciones", "integrations", "apis"],
    evidence: ["professional:mayma", "experience:platanus-hack-2026", "project:autonomous-academic-agent"],
  },
  {
    phrases: ["cloud", "nube", "infraestructura", "infrastructure", "deployment", "despliegues"],
    evidence: ["professional:mayma", "technology:infra", "project:agropulse"],
  },
  {
    phrases: ["movil", "mobile", "android", "para celular", "phone apps"],
    evidence: ["project:satellite-tracker", "mobile-auth", "project:stugo"],
  },
  {
    phrases: ["inteligencia artificial", "artificial intelligence", "ia", "ai", "llms"],
    evidence: ["experience:platanus-hack-2026", "project:autonomous-academic-agent", "project:medlink-ai"],
  },
  {
    phrases: ["ciberseguridad", "cybersecurity", "cyber security", "seguridad informatica"],
    evidence: ["certifications", "project:sentinel-fim", "project:web-sentinel"],
  },
  {
    phrases: ["paralela", "paralelismo", "parallel", "openmp", "mpi"],
    evidence: ["technology:computing"],
  },
  {
    phrases: ["distribuidos", "distributed", "event driven"],
    evidence: ["project:banking-events-kafka", "project:agropulse"],
  },
  {
    phrases: ["autonomos", "autonomous systems", "drones", "dron", "drone"],
    evidence: ["project:enjambre", "experience:rally-2026"],
  },
  {
    phrases: ["experiencia tiene", "experiencia laboral", "experiencia profesional", "work experience", "professional experience", "experience does he have", "para clientes"],
    evidence: ["professional", "professional:mayma", "experience:platanus-hack-2026"],
  },
  {
    phrases: [
      "en que trabaja", "a que se dedica", "en que anda", "esta trabajando", "esta laburando", "esta desarrollando",
      "que esta haciendo", "que hace luca", "que hace ahora", "que hace hoy", "que hace actualmente",
      "que hace en este momento", "que hace en la actualidad", "que anda haciendo", "en que esta enfocado",
      "actividad actual", "proyecto principal", "proyectos personales", "en que proyectos trabaja", "proyectos en desarrollo",
      "proyectos en curso", "proyectos en marcha", "proyectos activos", "proyectos actuales",
      "what does he do", "what does luca do", "working on", "what is he doing", "what is luca doing",
      "what is he up to", "what is luca up to", "current focus", "current activity", "main project",
      "personal projects", "side projects", "projects in development", "work in progress",
    ],
    evidence: ["current-work"],
  },
  {
    phrases: ["lenguajes", "languages", "programa en"],
    evidence: ["technologies", "project:satellite-tracker", "project:sentinel-fim"],
  },
  {
    phrases: ["programar", "programacion", "coding", "can he code", "software development"],
    evidence: ["technologies", "project:satellite-tracker", "professional:mayma"],
  },
];
