import type { Project } from "@/types";

const gh = (repo: string) => `https://github.com/Lucasaboredo/${repo}`;

/**
 * PROYECTOS
 * ------------------------------------------------------------------
 * - `tier: "selected"` aparece en "Cosas que construí" (orden: `featuredOrder`);
 *   "archive" no se lista en la home: se llega desde GitHub o por su página si tiene `hasPage`.
 * - `hasPage: true` genera /proyectos/[slug].
 * - Fotos: public/images/projects/<slug>/ (se detectan solas).
 * - `status` es opcional: si no se conoce, no se muestra.
 */
export const projects: Project[] = [
  {
    id: "enjambre",
    slug: "enjambre",
    name: "ENJAMBRE",
    tagline: {
      es: "Sistema de drones coordinados para operaciones de respuesta ante emergencias.",
      en: "Coordinated drone system for emergency response operations.",
    },
    description: {
      es: "Prototipo inicial con simulación de vuelo y adquisición de telemetría mediante PX4, Gazebo y MAVSDK. Propone explorar zonas afectadas por terremotos, generar mapas del terreno y enviar información a los centros de operaciones de emergencia.",
      en: "Early prototype with flight simulation and telemetry acquisition using PX4, Gazebo and MAVSDK. It proposes exploring earthquake-affected areas, mapping the terrain and sending information to emergency operations centers.",
    },
    highlights: {
      es: [
        "Simulación de vuelo de drones con PX4 y Gazebo.",
        "Adquisición de telemetría mediante MAVSDK y MAVLink.",
        "Arquitectura orientada a coordinar múltiples drones.",
        "Trabajo en curso sobre sistemas de comunicación.",
      ],
      en: [
        "Drone flight simulation with PX4 and Gazebo.",
        "Telemetry acquisition through MAVSDK and MAVLink.",
        "Architecture designed to coordinate multiple drones.",
        "Ongoing work on communication systems.",
      ],
    },
    categories: ["systems", "research"],
    status: "in-development",
    year: "2026",
    context: { es: "Rally Latinoamericano de Innovación 2026", en: "Latin American Innovation Rally 2026" },
    technologies: ["PX4", "Gazebo", "MAVSDK", "MAVLink", "Python", "Telemetría", "Simulación"],
    experienceId: "rally-2026",
    interests: ["autonomous-systems", "drones", "distributed", "emergency"],
    tier: "selected",
    featured: true,
    published: true,
    hasPage: true,
  },
  {
    id: "know-a-human",
    slug: "know-a-human",
    name: "Know A Human",
    tagline: {
      es: "Plataforma de matching entre personas, equipos y startups utilizando agentes de inteligencia artificial.",
      en: "Matching platform for people, teams and startups powered by AI agents.",
    },
    description: {
      es: "Desarrollada durante Platanus Hack 2026. Utiliza agentes de IA para conectar personas según su compatibilidad, objetivos, intereses y formas de trabajar, con el objetivo de mejorar cómo se encuentran socios, equipos, talentos y oportunidades.",
      en: "Built during Platanus Hack 2026. It uses AI agents to connect people based on compatibility, goals, interests and working styles, aiming to improve how people find partners, teams, talent and opportunities.",
    },
    highlights: {
      es: [
        "Backend en Node.js y Express con APIs REST.",
        "Persistencia en Supabase / PostgreSQL.",
        "Agentes de IA para evaluar compatibilidad entre perfiles.",
        "Construido en 36 horas por un equipo de cinco personas.",
      ],
      en: [
        "Node.js and Express backend with REST APIs.",
        "Persistence on Supabase / PostgreSQL.",
        "AI agents that evaluate compatibility between profiles.",
        "Built in 36 hours by a team of five.",
      ],
    },
    categories: ["ai", "software"],
    status: "prototype",
    year: "2026",
    context: { es: "Platanus Hack 2026 — Track Future", en: "Platanus Hack 2026 — Future track" },
    technologies: ["TypeScript", "Node.js", "Express", "Supabase", "PostgreSQL", "React", "Agentes de IA", "APIs REST"],
    links: [
      {
        label: { es: "Repositorio", en: "Repository" },
        href: "https://github.com/platanus-hack/platanus-hack-26-ar-team-24",
        kind: "repo",
      },
      { label: { es: "Demo", en: "Demo" }, href: "https://knewa-human.vercel.app/landing", kind: "demo" },
      {
        label: { es: "Página oficial", en: "Official page" },
        href: "https://hack.platan.us/26-ar/vote/knowahuman",
        kind: "official",
      },
    ],
    experienceId: "platanus-hack-2026",
    interests: ["ai", "software"],
    tier: "selected",
    featured: true,
    published: true,
    hasPage: true,
  },
  {
    id: "satellite-tracker",
    slug: "satellite-tracker",
    name: "Satellite Tracker",
    tagline: {
      es: "Aplicación móvil para seguimiento de satélites en tiempo real.",
      en: "Mobile app for real-time satellite tracking.",
    },
    description: {
      es: "Aplicación Android que visualiza órbitas, posiciones, mapas, predicciones de pasos y datos orbitales. Propaga las órbitas localmente con SGP4 a partir de catálogos públicos de CelesTrak y funciona sin cuentas ni API keys.",
      en: "Android app that shows orbits, positions, maps, pass predictions and orbital data. It propagates orbits locally with SGP4 from public CelesTrak catalogs and works without accounts or API keys.",
    },
    highlights: {
      es: [
        "Propagación SGP4 local cada 2 segundos: posición, velocidad, azimut y elevación.",
        "Predicción de pasos (AOS, máxima elevación y LOS) con sky chart en SVG.",
        "Mapa con ground track, footprint y capa de Starlink.",
        "Caché en SQLite, notificaciones locales, GPS y orientación por sensores.",
      ],
      en: [
        "Local SGP4 propagation every 2 seconds: position, velocity, azimuth and elevation.",
        "Pass prediction (AOS, max elevation and LOS) with an SVG sky chart.",
        "Map with ground track, footprint and a Starlink layer.",
        "SQLite cache, local notifications, GPS and sensor-based orientation.",
      ],
    },
    categories: ["mobile"],
    status: "academic",
    technologies: ["React Native", "Expo", "TypeScript", "satellite.js", "SGP4", "CelesTrak", "MapLibre", "SQLite", "GPS", "Sensores"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("Satellite_Tracker"), kind: "repo" }],
    interests: ["mobile", "space"],
    tier: "selected",
    featured: true,
    published: true,
    hasPage: true,
  },
  {
    id: "autonomous-academic-agent",
    slug: "autonomous-academic-agent",
    name: "Autonomous Academic Agent",
    tagline: {
      es: "Agente académico autónomo que organiza tareas, exámenes y recordatorios desde Telegram y Notion.",
      en: "Autonomous academic agent that organizes tasks, exams and reminders from Telegram and Notion.",
    },
    description: {
      es: "Interpreta mensajes en lenguaje natural con Groq, persiste la información en Neon PostgreSQL mediante Prisma y ejecuta jobs periódicos que procesan una bandeja de entrada en Notion y envían recordatorios automáticos.",
      en: "It interprets natural-language messages with Groq, stores data in Neon PostgreSQL through Prisma and runs scheduled jobs that process a Notion inbox and send automatic reminders.",
    },
    highlights: {
      es: [
        "Bot de Telegram (Telegraf) con clasificación de intenciones mediante Groq.",
        "Detección de parciales, recuperatorios, finales, trabajos prácticos y entregas.",
        "Bandeja de entrada en Notion procesada automáticamente.",
        "Recordatorios automáticos y validación de entorno con Zod.",
      ],
      en: [
        "Telegram bot (Telegraf) with intent classification via Groq.",
        "Detects midterms, retakes, finals, assignments and deadlines.",
        "Notion inbox processed automatically.",
        "Automatic reminders and environment validation with Zod.",
      ],
    },
    categories: ["ai", "software"],
    technologies: ["TypeScript", "Telegraf", "Groq", "Notion API", "Prisma", "Neon PostgreSQL", "Zod"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("autonomous-academic-agent"), kind: "repo" }],
    interests: ["ai", "automation"],
    tier: "archive",
    published: true,
    hasPage: true,
  },
  {
    id: "stugo",
    slug: "stugo",
    name: "STUGO",
    tagline: {
      es: "App universitaria: viviendas, lugares de interés, empleo y un asistente de IA por voz.",
      en: "University app: housing, places of interest, jobs and a voice-enabled AI assistant.",
    },
    description: {
      es: "Aplicación móvil para la comunidad universitaria que integra búsqueda de viviendas, lugares de interés y oportunidades laborales, con un asistente conversacional de inteligencia artificial con reconocimiento y síntesis de voz. 3.º puesto en el Desafío CiudadanIA.",
      en: "Mobile app for the university community that brings together housing search, places of interest and job opportunities, with a conversational AI assistant featuring speech recognition and synthesis. 3rd place at Desafío CiudadanIA.",
    },
    context: { es: "Desafío CiudadanIA", en: "Desafío CiudadanIA" },
    experienceId: "desafio-ciudadania",
    categories: ["mobile", "ai"],
    technologies: ["React Native", "Expo", "FastAPI", "PostgreSQL", "Inteligencia artificial", "STT", "TTS"],
    interests: ["mobile", "ai"],
    tier: "selected",
    published: true,
    hasPage: false,
  },
  {
    id: "agropulse",
    slug: "agropulse",
    name: "AgroPulse",
    tagline: {
      es: "Monitoreo de riego y telemetría de sensores para operaciones agrícolas.",
      en: "Irrigation monitoring and sensor telemetry for farming operations.",
    },
    description: {
      es: "Plataforma para recolectar en tiempo real datos de humedad y temperatura de los lotes, accionar el riego según umbrales y notificar cambios al instante. Incluye mapas, sectores, control de válvulas y permisos por rol.",
      en: "Platform that collects real-time humidity and temperature data from each plot, triggers irrigation based on thresholds and pushes changes instantly. It includes maps, sectors, valve control and role-based permissions.",
    },
    highlights: {
      es: [
        "Control de válvulas con comandos procesados por un worker en Node.js.",
        "Actualizaciones en tiempo real con Supabase Realtime.",
        "Roles (productor, operador, asesor) protegidos con Row Level Security.",
        "Telemetría bufferizada con Redpanda (Kafka) y datos geoespaciales con PostGIS.",
      ],
      en: [
        "Valve control through commands processed by a Node.js worker.",
        "Real-time updates with Supabase Realtime.",
        "Roles (producer, operator, advisor) enforced with Row Level Security.",
        "Telemetry buffered with Redpanda (Kafka) and geospatial data in PostGIS.",
      ],
    },
    categories: ["systems", "mobile"],
    status: "academic",
    technologies: ["React Native", "Expo", "Supabase", "PostgreSQL", "PostGIS", "Realtime", "Redpanda", "Node.js"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("TP4_AgroPulse"), kind: "repo" }],
    interests: ["agtech", "distributed"],
    tier: "selected",
    published: true,
    hasPage: true,
  },
  {
    id: "medlink-ai",
    slug: "medlink-ai",
    name: "MedLink AI",
    tagline: {
      es: "Prototipo experimental de IA aplicada al ámbito sanitario.",
      en: "Experimental AI prototype for healthcare.",
    },
    description: {
      es: "Explora el análisis asistido de imágenes radiográficas y estudios de laboratorio mediante inteligencia artificial.",
      en: "Explores AI-assisted analysis of radiographic images and lab studies.",
    },
    categories: ["ai", "research"],
    status: "prototype",
    technologies: ["Inteligencia artificial", "Visión por computadora"],
    interests: ["ai", "health"],
    disclaimer: {
      es: "Proyecto experimental. No es un producto médico validado ni una herramienta de diagnóstico clínico.",
      en: "Experimental project. Not a validated medical product nor a clinical diagnostic tool.",
    },
    tier: "selected",
    published: true,
    hasPage: false,
  },
  {
    id: "ptah",
    slug: "ptah",
    name: "PTAH",
    tagline: {
      es: "Aplicación Android con reconocimiento de voz, inteligencia artificial y síntesis de voz.",
      en: "Android app with speech recognition, artificial intelligence and speech synthesis.",
    },
    description: {
      es: "Aplicación Android que integra reconocimiento de voz (STT), inteligencia artificial y síntesis de voz (TTS).",
      en: "Android app that integrates speech recognition (STT), artificial intelligence and speech synthesis (TTS).",
    },
    categories: ["mobile", "ai"],
    technologies: ["Kotlin", "Jetpack Compose", "STT", "TTS", "Inteligencia artificial"],
    links: [
      {
        label: { es: "Cliente Android (equipo)", en: "Android client (team)" },
        href: "https://github.com/DelValleMateo/ANDROID-TTS-STT-",
        kind: "repo",
      },
    ],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "web-sentinel",
    slug: "web-sentinel",
    name: "Web Sentinel",
    tagline: {
      es: "Escáner de seguridad HTTP de línea de comandos.",
      en: "Command-line HTTP security scanner.",
    },
    description: {
      es: "Herramienta en Python que analiza cabeceras de seguridad faltantes, detecta si el servidor expone su tecnología y versión, y consulta la base de datos NVD del NIST para identificar CVEs conocidos.",
      en: "Python tool that checks for missing security headers, detects whether the server exposes its technology and version, and queries NIST's NVD database for known CVEs.",
    },
    highlights: {
      es: [
        "Análisis de cabeceras como CSP, HSTS y X-Frame-Options.",
        "Fingerprinting del servidor.",
        "Búsqueda de CVEs en la API pública del NIST.",
        "Reportes en JSON y Markdown con niveles de severidad y remediación.",
      ],
      en: [
        "Checks headers such as CSP, HSTS and X-Frame-Options.",
        "Server fingerprinting.",
        "CVE lookup through NIST's public API.",
        "JSON and Markdown reports with severity levels and remediation steps.",
      ],
    },
    categories: ["software", "systems"],
    technologies: ["Python", "HTTP", "NIST NVD API", "CLI"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("Web-Sentinel"), kind: "repo" }],
    interests: ["security"],
    tier: "archive",
    published: true,
    hasPage: true,
  },
  {
    id: "electrolive",
    slug: "electrolive",
    name: "Electrolive",
    tagline: {
      es: "Monitoreo energético para establecimientos tamberos.",
      en: "Energy monitoring for dairy farms.",
    },
    description: {
      es: "Concepto de emprendimiento desarrollado durante el BootCamp Emprendedores TRAMA. Propone monitorear el consumo energético en tambos para mejorar la eficiencia y facilitar la toma de decisiones.",
      en: "Entrepreneurship concept developed during the TRAMA Entrepreneurs BootCamp. It proposes monitoring energy consumption on dairy farms to improve efficiency and support decision-making.",
    },
    categories: ["systems"],
    status: "concept",
    year: "2026",
    technologies: [],
    experienceId: "trama-2026",
    interests: ["energy", "entrepreneurship", "agtech"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "multiplayer-game",
    slug: "videojuego-multijugador",
    name: "Videojuego deportivo multijugador",
    tagline: {
      es: "Videojuego arcade 2D con modos de juego, poderes, físicas y sistema competitivo.",
      en: "2D arcade game with game modes, power-ups, physics and a competitive system.",
    },
    description: {
      es: "Proyecto personal en etapa inicial de un videojuego arcade 2D con distintos modos de juego, poderes, físicas y sistema competitivo. Todavía no está publicado.",
      en: "Early-stage personal project: a 2D arcade game with several game modes, power-ups, physics and a competitive system. Not released yet.",
    },
    categories: ["software"],
    status: "early-stage",
    technologies: [],
    interests: ["software"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "dental-management",
    slug: "gestion-odontologica",
    name: "Sistema de gestión odontológica",
    tagline: {
      es: "Plataforma de gestión para consultorios odontológicos.",
      en: "Management platform for dental clinics.",
    },
    description: {
      es: "Gestión de consultorios, usuarios, permisos y funcionalidades administrativas. Desarrollado para un cliente: los detalles se mantienen confidenciales.",
      en: "Management of clinics, users, permissions and administrative features. Built for a client: details are kept confidential.",
    },
    categories: ["professional", "software"],
    technologies: [],
    interests: ["software"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "showroom-pos",
    slug: "showroom-pos",
    name: "Showroom POS",
    tagline: {
      es: "Sistema de gestión comercial para puntos de venta.",
      en: "Retail management system for points of sale.",
    },
    description: {
      es: "Gestión de puntos de venta, productos, variantes, marcas, proveedores e inventario.",
      en: "Management of points of sale, products, variants, brands, suppliers and inventory.",
    },
    categories: ["professional", "software"],
    status: "in-development",
    technologies: [],
    interests: ["software"],
    tier: "archive",
    published: true,
    hasPage: false,
  },

  /* ---------------------------------------------------------------- */
  /* OTROS PROYECTOS (repositorios públicos)                           */
  /* ---------------------------------------------------------------- */
  {
    id: "sentinel-fim",
    slug: "sentinel-fim",
    name: "SentinelFIM",
    tagline: {
      es: "Monitor de integridad de archivos (HIDS) con alertas en tiempo real.",
      en: "File integrity monitor (HIDS) with real-time alerts.",
    },
    description: {
      es: "Línea base criptográfica con SHA-256, detección de cambios por eventos del sistema de archivos, debouncing anti-spam y alertas vía webhooks de Discord.",
      en: "SHA-256 cryptographic baseline, event-driven file system change detection, anti-spam debouncing and alerts through Discord webhooks.",
    },
    categories: ["systems"],
    technologies: ["Python", "SHA-256", "Watchdog", "Discord Webhooks"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("SentinelFIM"), kind: "repo" }],
    interests: ["security"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "network-diagnostics-suite",
    slug: "network-diagnostics-suite",
    name: "Network Diagnostics Suite",
    tagline: {
      es: "App Android offline-first para técnicos de telecomunicaciones.",
      en: "Offline-first Android app for telecom technicians.",
    },
    description: {
      es: "Descubrimiento LAN, SNMP v2c sobre UDP, diagnósticos SSH con verificación de host, lectura de códigos QR, evidencia con foto y GPS, reportes PDF y sincronización mediante Outbox.",
      en: "LAN discovery, SNMP v2c over UDP, SSH diagnostics with host verification, QR scanning, photo and GPS evidence, PDF reports and Outbox-based sync.",
    },
    categories: ["mobile", "systems"],
    status: "academic",
    technologies: ["React Native", "TypeScript", "SNMP", "SSH", "SQLite", "Express"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("NetworkDiagnosticsSuite"), kind: "repo" }],
    interests: ["mobile", "distributed"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "network-qos-monitor",
    slug: "network-qos-monitor",
    name: "Network QoS Monitor",
    tagline: {
      es: "Diagnóstico y análisis de la calidad de servicio de red desde el móvil.",
      en: "Mobile network quality-of-service diagnostics and analysis.",
    },
    description: {
      es: "Detecta el tipo de red y la potencia de señal, mide latencia, jitter y pérdida de paquetes con sondas TCP y evalúa el ancho de banda, con backend en Node.js.",
      en: "Detects network type and signal strength, measures latency, jitter and packet loss with TCP probes and evaluates throughput, with a Node.js backend.",
    },
    categories: ["mobile"],
    status: "academic",
    technologies: ["React Native", "TypeScript", "Node.js", "Express", "SQLite"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("Network_QoS_Monitor"), kind: "repo" }],
    interests: ["mobile"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "banking-events-kafka",
    slug: "eventos-bancarios-kafka",
    name: "Eventos bancarios con Kafka",
    tagline: {
      es: "Transacciones bancarias en tiempo real con arquitectura orientada a eventos.",
      en: "Real-time banking transactions with an event-driven architecture.",
    },
    description: {
      es: "Un orquestador consume eventos de Kafka para reservar fondos, detectar posibles fraudes y confirmar o revertir operaciones; el progreso se transmite al cliente con Server-Sent Events.",
      en: "An orchestrator consumes Kafka events to reserve funds, flag potential fraud and confirm or roll back operations; progress is streamed to the client with Server-Sent Events.",
    },
    categories: ["systems", "software"],
    status: "academic",
    year: "2025",
    technologies: ["Apache Kafka", "Next.js", "TypeScript", "SSE"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("Sistema_bancarios_Kafka"), kind: "repo" }],
    interests: ["distributed"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
  {
    id: "face-flappy",
    slug: "face-flappy",
    name: "Face Flappy",
    tagline: {
      es: "Juego controlado con el movimiento de la cabeza mediante la cámara.",
      en: "A game controlled by head movement through the webcam.",
    },
    description: {
      es: "Detección facial en tiempo real que traduce el movimiento de la cabeza en el movimiento del personaje.",
      en: "Real-time face detection that maps head movement to the character's movement.",
    },
    categories: ["software", "ai"],
    technologies: ["Python", "OpenCV", "MediaPipe", "Pygame"],
    links: [{ label: { es: "Repositorio", en: "Repository" }, href: gh("flappycam"), kind: "repo" }],
    interests: ["ai"],
    tier: "archive",
    published: true,
    hasPage: false,
  },
];

export const projectCategories = ["ai", "software", "mobile", "systems", "research", "professional"] as const;

/** Orden de los proyectos destacados en la home. */
/**
 * Selección de la home (máx. 5). AgroPulse reemplaza a MedLink AI: tiene
 * repositorio público y muestra sistemas distribuidos (Kafka, Realtime, PostGIS).
 */
export const featuredOrder = ["enjambre", "know-a-human", "stugo", "satellite-tracker", "agropulse"];
export const FEATURED_MAX = 5;
