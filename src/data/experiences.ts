import type { Experience } from "@/types";

/**
 * EXPERIENCIAS
 * ------------------------------------------------------------------
 * - El orden del array es el orden en que se muestran.
 * - `published: false` = borrador: no aparece en ningún lado.
 * - `hasPage: true` genera /experiencias/[slug] automáticamente.
 * - Las fotos se detectan solas en public/images/experiences/<mediaFolder>/
 *   y se ordenan por nombre (01-…, 02-…). Las tres primeras forman la
 *   pila de fotos de la tarjeta; la primera (o "cover.*") es la portada.
 * - `photos` define alt, epígrafe y encuadre (object-position) por archivo.
 * - Los .mp4/.webm en public/videos/<mediaFolder>/ se detectan solos.
 */
export const experiences: Experience[] = [
  /* ---------------------------------------------------------------- */
  {
    id: "rally-2026",
    slug: "enjambre",
    mediaFolder: "enjambre",
    title: {
      es: "Rally Latinoamericano de Innovación 2026",
      en: "Latin American Innovation Rally 2026",
    },
    shortTitle: "Rally Latinoamericano",
    event: { es: "Rally Latinoamericano de Innovación", en: "Latin American Innovation Rally" },
    organization: "UTN FRCU",
    dateLabel: { es: "2026", en: "2026" },
    date: "2026",
    location: { es: "Argentina", en: "Argentina" },
    venue: {
      es: "UTN Facultad Regional Concepción del Uruguay",
      en: "UTN — Concepción del Uruguay Regional School",
    },
    categories: ["innovation", "recognition"],
    projectName: "ENJAMBRE",
    relatedProjects: ["enjambre"],
    team: { name: "LOISIS", track: "Drones y Telemetría" },
    summary: {
      es: "Drones coordinados para mejorar la respuesta ante emergencias posteriores a terremotos.",
      en: "Coordinated drones to improve emergency response after earthquakes.",
    },
    story: {
      es: [
        "Desarrollamos una propuesta basada en drones coordinados para mejorar la respuesta ante emergencias posteriores a terremotos, mediante reconocimiento del terreno, detección de posibles indicios de personas atrapadas y generación de información para los equipos de emergencia.",
        "Actualmente continuamos trabajando para convertir la propuesta en un sistema funcional mediante simulación de drones, telemetría y sistemas distribuidos.",
      ],
      en: [
        "We developed a proposal based on coordinated drones to improve emergency response after earthquakes: terrain reconnaissance, detection of possible signs of trapped people and generating information for emergency teams.",
        "We keep working to turn the proposal into a working system through drone simulation, telemetry and distributed systems.",
      ],
    },
    participation: {
      es: "Mi participación se centra en el equipo de Drones y Telemetría.",
      en: "My work is focused on the Drones & Telemetry team.",
    },
    technologies: ["PX4", "Gazebo", "MAVSDK", "MAVLink", "Python"],
    recognitions: [
      {
        rank: "1",
        title: { es: "1.º puesto en Innovación", en: "1st place in Innovation" },
        detail: { es: "Sede UTN FRCU", en: "UTN FRCU venue" },
      },
      {
        rank: "8",
        title: { es: "8.º puesto a nivel nacional", en: "8th place nationwide" },
        detail: { es: "Argentina", en: "Argentina" },
      },
    ],
    status: "ongoing",
    statusNote: { es: "El proyecto continúa en desarrollo", en: "The project is still in development" },
    featured: true,
    published: true,
    hasPage: true,
    photos: {
      "01-cierre-certificados.jpg": {
        alt: {
          es: "Equipos participantes con sus certificados en el cierre del Rally Latinoamericano de Innovación",
          en: "Participating teams holding their certificates at the closing of the Latin American Innovation Rally",
        },
        caption: { es: "Cierre del Rally, con los certificados.", en: "Rally closing, certificates in hand." },
        position: "50% 45%",
      },
      "02-presentacion.jpg": {
        alt: {
          es: "Luca presenta ENJAMBRE con un micrófono junto a su equipo y una diapositiva sobre coordinación ante emergencias",
          en: "Luca pitches ENJAMBRE with a microphone next to his team and a slide about emergency coordination",
        },
        caption: { es: "Presentando ENJAMBRE.", en: "Pitching ENJAMBRE." },
        position: "60% 40%",
      },
      "03-desarrollo.jpg": {
        alt: {
          es: "Mesa de trabajo con notebooks y el equipo desarrollando la propuesta durante la noche",
          en: "Work table with laptops and the team building the proposal at night",
        },
        caption: { es: "Desarrollo de la propuesta, hasta tarde.", en: "Building the proposal, late into the night." },
        position: "50% 30%",
      },
      "04-apertura.jpg": {
        alt: {
          es: "Apertura del Rally Latinoamericano de Innovación en UTN FRCU, con público y pantalla del evento",
          en: "Opening of the Latin American Innovation Rally at UTN FRCU, with audience and the event screen",
        },
        caption: { es: "Apertura en UTN FRCU.", en: "Opening at UTN FRCU." },
        position: "55% 40%",
      },
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "platanus-hack-2026",
    slug: "platanus-hack-2026",
    mediaFolder: "platanus-hack",
    title: { es: "Platanus Hack 2026", en: "Platanus Hack 2026" },
    shortTitle: "Platanus Hack",
    event: { es: "Platanus Hack [26]", en: "Platanus Hack [26]" },
    organization: "Platanus",
    // Fecha confirmada por la credencial del evento ("8 → 10 mayo").
    dateLabel: { es: "8 — 10 de mayo de 2026", en: "May 8 — 10, 2026" },
    date: "2026-05-08",
    location: { es: "Buenos Aires, Argentina", en: "Buenos Aires, Argentina" },
    coordinates: { lat: -34.6, lng: -58.38 },
    categories: ["hackathon", "community", "recognition"],
    projectName: "Know A Human",
    relatedProjects: ["know-a-human"],
    team: {
      name: "Team 24",
      members: [
        { name: "Luca Saboredo", isMe: true },
        { name: "Marcos Penon" },
        { name: "Roman Pedro Meclazcke" },
        { name: "Lautaro Guiglioni" },
        { name: "Alejandro Cafaro" },
      ],
    },
    summary: {
      es: "36 horas construyendo, a 400 km de casa, una plataforma que conecta personas con agentes de IA.",
      en: "36 hours building, 400 km from home, a platform that connects people with AI agents.",
    },
    story: {
      es: [
        "Una experiencia de 36 horas de desarrollo intensivo junto a un equipo, en la que construimos una plataforma que utiliza agentes de inteligencia artificial para conectar personas según sus intereses, compatibilidad y objetivos.",
        "Viajé aproximadamente 400 kilómetros para participar de esta experiencia.",
      ],
      en: [
        "A 36-hour stretch of intensive building with a team, where we created a platform that uses AI agents to connect people based on their interests, compatibility and goals.",
        "I travelled roughly 400 kilometres to take part.",
      ],
    },
    participation: {
      es: "Trabajé principalmente en el backend, la integración de servicios, la base de datos y las funcionalidades de inteligencia artificial.",
      en: "I worked mainly on the backend, service integration, the database and the AI features.",
    },
    technologies: ["TypeScript", "Node.js", "Express", "Supabase", "PostgreSQL", "React", "Agentes de IA"],
    links: [
      {
        label: { es: "Repositorio", en: "Repository" },
        href: "https://github.com/platanus-hack/platanus-hack-26-ar-team-24",
        kind: "repo",
      },
      { label: { es: "Demo", en: "Demo" }, href: "https://knewa-human.vercel.app/landing", kind: "demo" },
      {
        label: { es: "Página del proyecto", en: "Project page" },
        href: "https://hack.platan.us/26-ar/vote/knowahuman",
        kind: "official",
      },
    ],
    videos: [
      {
        kind: "youtube",
        src: "JP7laiGtB8o",
        title: { es: "Presentaciones de Platanus Hack 2026", en: "Platanus Hack 2026 presentations" },
      },
    ],
    recognitions: [
      {
        kind: "vote",
        title: { es: "Ganadores de la votación del público", en: "Public vote winners" },
        detail: { es: "Votación virtual · Platanus Hack 26", en: "Online vote · Platanus Hack 26" },
        href: "https://hack.platan.us/26-ar/vote/knowahuman",
      },
    ],
    status: "completed",
    featured: true,
    published: true,
    hasPage: true,
    photos: {
      "01-equipo.jpg": {
        alt: {
          es: "Luca y compañeros con remeras de Platanus Hack conversando en la sede",
          en: "Luca and teammates in Platanus Hack t-shirts talking at the venue",
        },
        caption: { es: "Entre bloques de trabajo.", en: "Between work sessions." },
        position: "35% 35%",
      },
      "02-apertura.jpg": {
        alt: {
          es: "Apertura de Platanus Hack 26 en Buenos Aires: pantalla con el logo PH26 y participantes de espaldas",
          en: "Platanus Hack 26 opening in Buenos Aires: screen with the PH26 logo and participants from behind",
        },
        caption: { es: "Apertura. Arrancan las 36 horas.", en: "Opening. The 36 hours begin." },
        position: "50% 62%",
      },
      "03-credencial.jpg": {
        alt: {
          es: "Credencial de hacker de Luca Saboredo para Platanus Hack 26, del 8 al 10 de mayo",
          en: "Luca Saboredo's hacker badge for Platanus Hack 26, May 8 to 10",
        },
        caption: { es: "La credencial: 8 → 10 de mayo.", en: "The badge: May 8 → 10." },
        position: "50% 42%",
      },
      "04-equipo-selfie.jpg": {
        alt: {
          es: "Selfie del equipo sentado en un sillón durante la hackathon",
          en: "Team selfie on a couch during the hackathon",
        },
        caption: { es: "El equipo, en algún momento de la madrugada.", en: "The team, sometime in the early hours." },
        position: "50% 40%",
      },
      "05-sede.jpg": {
        alt: {
          es: "Fachada del edificio Workplace by IRSA, sede de Platanus Hack 26 en Buenos Aires",
          en: "Workplace by IRSA building, venue of Platanus Hack 26 in Buenos Aires",
        },
        caption: { es: "La sede, después de 400 km.", en: "The venue, after 400 km." },
        position: "50% 70%",
      },
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "trama-2026",
    slug: "trama-2026",
    mediaFolder: "trama",
    title: { es: "Bootcamp Emprendedores TRAMA — ITBA", en: "TRAMA Entrepreneurs Bootcamp — ITBA" },
    shortTitle: "Bootcamp TRAMA",
    event: { es: "Bootcamp Emprendedores — Edición 2026", en: "Entrepreneurs Bootcamp — 2026 edition" },
    organization: "TRAMA — ITBA",
    dateLabel: { es: "2026", en: "2026" },
    date: "2026-06",
    location: { es: "Buenos Aires, Argentina", en: "Buenos Aires, Argentina" },
    venue: { es: "Instituto Tecnológico de Buenos Aires", en: "Buenos Aires Institute of Technology" },
    categories: ["entrepreneurship", "innovation"],
    projectName: "Electrolive",
    relatedProjects: ["electrolive"],
    summary: {
      es: "Formación emprendedora, validación de ideas y presentación de productos, trabajando en Electrolive.",
      en: "Entrepreneurship training, idea validation and product pitching, working on Electrolive.",
    },
    story: {
      es: [
        "Participación en una experiencia de formación emprendedora, validación de ideas, trabajo en equipo y presentación de productos.",
        "Trabajamos en Electrolive, una propuesta orientada al monitoreo del consumo energético en establecimientos tamberos.",
      ],
      en: [
        "An entrepreneurship program focused on training, idea validation, teamwork and product pitching.",
        "We worked on Electrolive, a proposal for monitoring energy consumption on dairy farms.",
      ],
    },
    participation: {
      es: "Me llevó más allá del software: negocio, validación de problemas, comunicación y presentación.",
      en: "It took me beyond software: business, problem validation, communication and pitching.",
    },
    status: "completed",
    featured: false,
    published: true,
    hasPage: true,
    photos: {
      "01-trama.jpg": {
        alt: {
          es: "Luca y un compañero junto al banner de TRAMA ITBA",
          en: "Luca and a fellow participant next to the TRAMA ITBA banner",
        },
        caption: { es: "Junto al banner de TRAMA.", en: "By the TRAMA banner." },
        position: "50% 38%",
      },
      "02-equipo.jpg": {
        alt: {
          es: "Luca con otros tres participantes, vestidos de manera formal, en una sala",
          en: "Luca with three other participants, formally dressed, in a room",
        },
        caption: { es: "Durante el Bootcamp.", en: "During the Bootcamp." },
        position: "50% 32%",
      },
      "03-panel.jpg": {
        alt: {
          es: "Panel con integrantes de Humand en el escenario del Bootcamp Emprendedores 2026",
          en: "Panel with members of Humand on the Entrepreneurs Bootcamp 2026 stage",
        },
        caption: { es: "Panel de Humand.", en: "Humand panel." },
        position: "50% 62%",
      },
      "04-charla-tiendanube.jpg": {
        alt: {
          es: "Charla de Alejandro Vázquez, cofundador de Tiendanube, en el Bootcamp",
          en: "Talk by Alejandro Vázquez, co-founder of Tiendanube, at the Bootcamp",
        },
        caption: { es: "Alejandro Vázquez, Tiendanube.", en: "Alejandro Vázquez, Tiendanube." },
        position: "55% 62%",
      },
      "05-charla-despegar.jpg": {
        alt: {
          es: "Charla de Martín Rastellino, cofundador de Despegar, en el Bootcamp",
          en: "Talk by Martín Rastellino, co-founder of Despegar, at the Bootcamp",
        },
        caption: { es: "Martín Rastellino, Despegar.", en: "Martín Rastellino, Despegar." },
        position: "45% 48%",
      },
      "06-cierre.jpg": {
        alt: {
          es: "Luca y una compañera frente a la pantalla de sponsors del Bootcamp Emprendedores",
          en: "Luca and a fellow participant in front of the Entrepreneurs Bootcamp sponsor screen",
        },
        caption: { es: "Cierre del Bootcamp.", en: "Bootcamp closing." },
        position: "50% 45%",
      },
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: "desafio-ciudadania",
    slug: "desafio-ciudadania",
    mediaFolder: "desafio-ciudadania",
    title: { es: "Desafío CiudadanIA", en: "Desafío CiudadanIA" },
    shortTitle: "Desafío CiudadanIA",
    event: { es: "Desafío CiudadanIA", en: "Desafío CiudadanIA (Citizen AI Challenge)" },
    // Logos visibles en la pantalla del evento. Fecha pendiente de confirmar.
    organization: "La Nube Polo Tecnológico",
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "Argentina", en: "Argentina" },
    venue: { es: "La Nube — Polo Tecnológico", en: "La Nube — Tech Hub" },
    categories: ["innovation", "community", "recognition"],
    projectName: "STUGO",
    relatedProjects: ["stugo"],
    team: {
      members: [
        { name: "Luca Saboredo", isMe: true },
        { name: "Mateo del Valle" },
        { name: "Rafaela Sanna" },
        { name: "Joaquín González Calderón" },
      ],
    },
    summary: {
      es: "3.º puesto con STUGO, una app con asistente conversacional por voz para la comunidad universitaria.",
      en: "3rd place with STUGO, a voice-enabled conversational assistant app for the university community.",
    },
    story: {
      es: [
        "Participé del Desafío CiudadanIA junto a Mateo del Valle, Rafaela Sanna y Joaquín González Calderón.",
        "Desarrollamos STUGO, una aplicación móvil para la comunidad universitaria que facilita el acceso a información y servicios académicos a través de un asistente conversacional con inteligencia artificial, reconocimiento de voz y síntesis de voz.",
      ],
      en: [
        "I took part in the Desafío CiudadanIA together with Mateo del Valle, Rafaela Sanna and Joaquín González Calderón.",
        "We built STUGO, a mobile app for the university community that makes academic information and services easier to reach through a conversational AI assistant with speech recognition and speech synthesis.",
      ],
    },
    recognitions: [
      {
        rank: "3",
        title: { es: "3.º puesto", en: "3rd place" },
        detail: { es: "Desafío CiudadanIA", en: "Desafío CiudadanIA" },
      },
    ],
    participation: { es: "", en: "" },
    technologies: ["React Native", "Expo", "FastAPI", "PostgreSQL", "Inteligencia artificial"],
    status: "completed",
    featured: false,
    published: true,
    hasPage: true,
    photos: {
      "01-equipo.jpg": {
        alt: {
          es: "Luca junto a Mateo del Valle, Rafaela Sanna y Joaquín González Calderón frente a la pantalla del Desafío CiudadanIA",
          en: "Luca with Mateo del Valle, Rafaela Sanna and Joaquín González Calderón in front of the Desafío CiudadanIA screen",
        },
        caption: { es: "El equipo de STUGO.", en: "The STUGO team." },
        position: "58% 55%",
      },
    },
    notes: "Confirmar fecha. Sede deducida de los logos (Municipalidad de C. del Uruguay, La Nube, CISCU).",
  },
  {
    id: "quantum-research",
    slug: "investigacion-cuantica",
    mediaFolder: "research",
    title: {
      es: "Investigación en Computación Cuántica e Inteligencia Artificial",
      en: "Research in Quantum Computing and Artificial Intelligence",
    },
    shortTitle: "Quantum + IA",
    event: { es: "Investigación académica", en: "Academic research" },
    organization: "UADER — FCyT",
    dateLabel: { es: "Desde noviembre de 2026", en: "Since November 2026" },
    date: "2026-11",
    location: { es: "Argentina", en: "Argentina" },
    venue: {
      es: "UADER — Facultad de Ciencia y Tecnología",
      en: "UADER — School of Science and Technology",
    },
    categories: ["research"],
    summary: {
      es: "Una nueva etapa para explorar la intersección entre la computación cuántica y la inteligencia artificial.",
      en: "A new stage exploring the intersection of quantum computing and artificial intelligence.",
    },
    story: {
      es: [
        "Nueva etapa de formación orientada a explorar la intersección entre la computación cuántica y la inteligencia artificial.",
      ],
      en: ["A new learning stage focused on exploring the intersection of quantum computing and artificial intelligence."],
    },
    participation: { es: "Etapa inicial.", en: "Early stage." },
    status: "ongoing",
    statusNote: { es: "Etapa inicial", en: "Early stage" },
    featured: false,
    published: true,
    // Sin página propia hasta que haya avances, actividades o fotografías.
    hasPage: false,
    notes: "No atribuir publicaciones, resultados ni investigaciones finalizadas.",
  },

  /* ---------------------------------------------------------------- */
  /* BORRADORES — no se publican hasta confirmar sus datos              */
  /* ---------------------------------------------------------------- */
  {
    id: "data-center",
    slug: "data-center",
    mediaFolder: "data-center",
    title: { es: "Visita a un Data Center", en: "Data Center visit" },
    shortTitle: "Data Center",
    event: { es: "Visita a un Data Center", en: "Data Center visit" },
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "", en: "" },
    categories: ["community", "recognition"],
    summary: { es: "", en: "" },
    story: { es: [], en: [] },
    participation: { es: "", en: "" },
    status: "completed",
    published: false,
    hasPage: false,
    notes: "Completar reconocimiento, fecha, lugar y fotos antes de publicar.",
  },
  {
    id: "shipba",
    slug: "shipba-hackathon",
    title: { es: "ShipBA Hackathon", en: "ShipBA Hackathon" },
    shortTitle: "ShipBA",
    event: { es: "ShipBA Hackathon", en: "ShipBA Hackathon" },
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "Buenos Aires, Argentina", en: "Buenos Aires, Argentina" },
    categories: ["hackathon"],
    summary: { es: "", en: "" },
    story: { es: [], en: [] },
    participation: { es: "", en: "" },
    status: "upcoming",
    published: false,
    hasPage: false,
    notes: "No publicar hasta confirmar la participación.",
  },
];

export const experienceCategories = [
  "hackathon",
  "innovation",
  "entrepreneurship",
  "research",
  "community",
  "recognition",
] as const;
