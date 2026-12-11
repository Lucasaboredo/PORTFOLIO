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
    // Sede Concepción del Uruguay: co-organizan universidades locales junto al Polo La Nube.
    organization: "UTN FRCU · UNER · UCU · La Nube",
    dateLabel: { es: "16 — 17 de octubre de 2026", en: "October 16 — 17, 2026" },
    date: "2026-10-16",
    location: { es: "Concepción del Uruguay, Argentina", en: "Concepción del Uruguay, Argentina" },
    venue: { es: "Polo Tecnológico La Nube", en: "La Nube Tech Hub" },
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
        "Durante 28 horas consecutivas, en simultáneo con otras sedes de Latinoamérica, desarrollamos una propuesta basada en drones coordinados para mejorar la respuesta ante emergencias posteriores a terremotos, mediante reconocimiento del terreno, detección de posibles indicios de personas atrapadas y generación de información para los equipos de emergencia.",
        "El equipo LOISIS obtuvo el primer puesto en la categoría Innovación de la sede. Como premio, los equipos ganadores tienen una visita al Data Center de Personal en Pacheco.",
        "Actualmente continuamos trabajando para convertir la propuesta en un sistema funcional mediante simulación de drones, telemetría y sistemas distribuidos.",
      ],
      en: [
        "Over 28 consecutive hours, simultaneously with other venues across Latin America, we developed a proposal based on coordinated drones to improve emergency response after earthquakes: terrain reconnaissance, detection of possible signs of trapped people and generating information for emergency teams.",
        "Team LOISIS won first place in the Innovation category at our venue. As a prize, the winning teams get a visit to Personal's Data Center in Pacheco.",
        "We keep working to turn the proposal into a working system through drone simulation, telemetry and distributed systems.",
      ],
    },
    participation: {
      es: "En Drones y Telemetría, con Feli y Colo pusimos en marcha el primer dron simulado. Además, presenté la propuesta. Lo que salió de esas 28 horas, incluido el primer puesto, fue trabajo de todo LOISIS.",
      en: "On Drones & Telemetry, Feli, Colo and I got the first simulated drone up and running. I also pitched the proposal. What came out of those 28 hours, first place included, was the whole LOISIS team's work.",
    },
    // La foto del pitch acompaña la participación en el detalle (y sale de la galería).
    participationPhoto: "02-presentacion.jpg",
    technologies: ["PX4", "Gazebo", "MAVSDK", "MAVLink", "Python"],
    recognitions: [
      {
        kind: "award",
        rank: "1",
        title: { es: "1.º puesto en Innovación", en: "1st place in Innovation" },
        detail: { es: "Jurado · sede Concepción del Uruguay (UTN FRCU)", en: "Jury · Concepción del Uruguay venue (UTN FRCU)" },
        href: "https://03442.com.ar/2026/11/se-realizo-el-cierre-del-rally-latinoamericano-de-innovacion-2026/",
      },
      {
        kind: "award",
        rank: "8",
        title: { es: "8.º puesto a nivel nacional", en: "8th place nationwide" },
        detail: { es: "Ranking nacional del Rally · Argentina", en: "Rally national ranking · Argentina" },
      },
    ],
    links: [
      { label: { es: "Sitio oficial del Rally", en: "Official Rally site" }, href: "https://www.rallydeinnovacion.org/", kind: "official" },
      {
        label: { es: "Ganadores de la sede (03442 Noticias)", en: "Venue winners (03442 Noticias)" },
        href: "https://03442.com.ar/2026/11/se-realizo-el-cierre-del-rally-latinoamericano-de-innovacion-2026/",
        kind: "press",
      },
    ],
    verified: true,
    sources: [
      {
        label: "UTN FRCU — Rally Latinoamericano de Innovación 2026",
        url: "https://www.frcu.utn.edu.ar/index.php/vida-educativa/noticias/rally-latinoamericano-de-innovacion-2026",
        confirms: "Fechas (16 y 17 de octubre), 28 horas, co-organización y sede en La Nube.",
      },
      {
        label: "03442 Noticias — Concepción fue sede del Rally (19/10/2026)",
        url: "https://03442.com.ar/2026/10/concepcion-fue-sede-del-rally-latinoamericano-de-innovacion-2026/",
        confirms: "1.º puesto en Innovación para el equipo LOISIS con Enjambre.",
      },
      {
        label: "03442 Noticias — Cierre del Rally (29/11/2026)",
        url: "https://03442.com.ar/2026/11/se-realizo-el-cierre-del-rally-latinoamericano-de-innovacion-2026/",
        confirms: "Equipo LOISIS, premio: visita al Data Center de Personal en Pacheco.",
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
        // Lo que dice la diapositiva (n.º 11): el impacto económico y organizacional.
        caption: {
          es: "Explicando el impacto: menos inspecciones repetidas y la información de rescate en un solo lugar.",
          en: "Walking through the impact: fewer repeated inspections and rescue information in one place.",
        },
        // Luca, con el micrófono, está a la derecha: en los encuadres angostos se prioriza su cara.
        position: "90% 38%",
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
      es: "Entre los cinco armamos Know A Human en 36 horas. Mi parte fue el backend: la base de datos, la integración de servicios y las funciones de inteligencia artificial.",
      en: "The five of us built Know A Human in 36 hours. My part was the backend: the database, service integration and the AI features.",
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
      {
        label: { es: "Ver la presentación", en: "Watch the pitch" },
        href: "https://www.youtube.com/watch?v=JP7laiGtB8o&t=6674s",
        kind: "video",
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
        rank: "1",
        title: { es: "1.º en la votación del público", en: "1st in the public vote" },
        detail: { es: "Votación virtual · Platanus Hack 26 Buenos Aires", en: "Online vote · Platanus Hack 26 Buenos Aires" },
        figure: { es: "403 de 1.176 votos · 25 proyectos", en: "403 of 1,176 votes · 25 projects" },
        href: "https://hack.platan.us/26-ar/vote/knowahuman",
      },
    ],
    verified: true,
    sources: [
      {
        label: "Platanus Hack 26 — página de KnowAhuman",
        url: "https://hack.platan.us/26-ar/vote/knowahuman",
        confirms: "403 votos, equipo (team-24), repositorio, demo y video de la presentación.",
      },
      {
        label: "Platanus Hack 26 — votación (cerrada)",
        url: "https://hack.platan.us/26-ar/vote",
        confirms: "Suma de los 25 proyectos: 1.176 votos. KnowAhuman primero (403); segundo, 158.",
      },
    ],
    status: "completed",
    featured: true,
    published: true,
    hasPage: true,
    photos: {
      "06-sede-de-noche.jpg": {
        alt: { es: "La sede de Platanus Hack de noche, con los equipos trabajando en las mesas", en: "The Platanus Hack venue at night, with teams working at the tables" },
      },
      "07-acreditacion.jpg": {
        alt: { es: "Luca recibiendo la credencial en la acreditación de Platanus Hack", en: "Luca getting his badge at Platanus Hack check-in" },
      },
            "08-mesa-de-trabajo.jpg": {
        alt: { es: "Selfie de Luca con su equipo en la mesa de trabajo durante Platanus Hack", en: "Luca's selfie with his team at their table during Platanus Hack" },
      },
      "01-equipo.jpg": {
        alt: {
          es: "Luca y compañeros con remeras de Platanus Hack conversando en la sede",
          en: "Luca and teammates in Platanus Hack t-shirts talking at the venue",
        },
        caption: { es: "Entre bloques de trabajo.", en: "Between work sessions." },
        // Luca es el de la izquierda: el encuadre angosto se corre hacia su cara.
        position: "5% 30%",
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
        // Luca está a la derecha (saca la selfie): el recorte lo incluye y deja ver a los chicos al lado.
        position: "86% 40%",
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
      "07-panel-victor-valle.jpg": {
        alt: { es: "Panel del Bootcamp Emprendedores de TRAMA con Víctor Valle en el escenario", en: "TRAMA Entrepreneurs Bootcamp panel with Víctor Valle on stage" },
      },
      "08-pizarra.jpg": {
        alt: { es: "El equipo de Electrolive definiendo los datos de la app en la pizarra durante el bootcamp", en: "The Electrolive team mapping the app's data on the whiteboard during the bootcamp" },
        caption: {
          es: "Con el equipo de Electrolive, definiendo en la pizarra los datos de la app.",
          en: "With the Electrolive team, mapping the app's data on the whiteboard.",
        },
      },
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
    // Sede confirmada por Luca: Polo Tecnológico La Nube (Concepción del Uruguay). Fecha pendiente.
    organization: "Polo Tecnológico La Nube",
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "Concepción del Uruguay, Argentina", en: "Concepción del Uruguay, Argentina" },
    venue: { es: "Polo Tecnológico La Nube", en: "La Nube Tech Hub" },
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
      es: "3.º puesto con STUGO, una app universitaria con viviendas, lugares de interés, empleo y un asistente de IA por voz.",
      en: "3rd place with STUGO, a university app with housing, places, jobs and a voice-enabled AI assistant.",
    },
    story: {
      es: [
        "Participé del Desafío CiudadanIA junto a Mateo del Valle, Rafaela Sanna y Joaquín González Calderón.",
        "Desarrollamos STUGO, una aplicación móvil para la comunidad universitaria que reúne en un solo lugar la búsqueda de viviendas, lugares de interés y oportunidades laborales, con un asistente conversacional de inteligencia artificial que entiende y responde por voz.",
        "El proyecto obtuvo el tercer puesto de la competencia.",
      ],
      en: [
        "I took part in the Desafío CiudadanIA together with Mateo del Valle, Rafaela Sanna and Joaquín González Calderón.",
        "We built STUGO, a mobile app for the university community that brings together housing search, places of interest and job opportunities, with a conversational AI assistant that understands and answers by voice.",
        "The project won third place in the competition.",
      ],
    },
    recognitions: [
      {
        kind: "award",
        rank: "3",
        title: { es: "3.º puesto", en: "3rd place" },
        detail: { es: "Competencia general · Desafío CiudadanIA", en: "Overall competition · Desafío CiudadanIA" },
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
    notes: "Confirmar fecha. Sede confirmada por la consigna del usuario (Polo Tecnológico La Nube).",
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
    dateLabel: { es: "Desde noviembre de 2026", en: "Since November 2026" },
    date: "2026-11",
    location: { es: "Argentina", en: "Argentina" },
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
    published: false,
    // Sin página propia hasta que haya avances, actividades o fotografías.
    hasPage: false,
    notes: "Despublicada a pedido de Luca (no está trabajando en esto). No volver a publicar sin confirmación.",
  },

  /* ---------------------------------------------------------------- */
  /* BORRADORES — no se publican hasta confirmar sus datos              */
  /* ---------------------------------------------------------------- */
  {
    id: "data-center",
    slug: "data-center",
    mediaFolder: "data-center",
    title: { es: "Visita al Data Center de Personal", en: "Visit to Personal's Data Center" },
    shortTitle: "Data Center",
    event: { es: "Premio del Rally Latinoamericano de Innovación", en: "Latin American Innovation Rally prize" },
    organization: "Personal · UNER",
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "Pacheco, Buenos Aires, Argentina", en: "Pacheco, Buenos Aires, Argentina" },
    venue: { es: "Data Center de Personal", en: "Personal Data Center" },
    categories: ["community", "recognition"],
    relatedProjects: ["enjambre"],
    summary: {
      es: "Visita al Data Center de Personal en Pacheco, premio por el 1.º puesto en Innovación del Rally con ENJAMBRE.",
      en: "Visit to Personal's Data Center in Pacheco, the prize for 1st place in Innovation at the Rally with ENJAMBRE.",
    },
    story: { es: [], en: [] },
    participation: { es: "", en: "" },
    status: "completed",
    sources: [
      {
        label: "03442 Noticias — Cierre del Rally (29/11/2026)",
        url: "https://03442.com.ar/2026/11/se-realizo-el-cierre-del-rally-latinoamericano-de-innovacion-2026/",
        confirms: "El premio es una visita al Data Center de Pacheco ofrecida por Personal, con traslado de la UNER.",
      },
    ],
    published: false,
    hasPage: false,
    notes: "La nota del 29/11 la anuncia como futura. Publicar cuando haya fecha de la visita y fotos.",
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
  {
    id: "stanford-deepmind",
    slug: "hackathon-stanford-deepmind",
    title: { es: "Hackathon Stanford University × Google DeepMind", en: "Stanford University × Google DeepMind Hackathon" },
    shortTitle: "Stanford × DeepMind",
    event: { es: "Hackathon Stanford University × Google DeepMind", en: "Stanford University × Google DeepMind Hackathon" },
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "", en: "" },
    categories: ["hackathon"],
    summary: { es: "", en: "" },
    story: { es: [], en: [] },
    participation: { es: "", en: "" },
    status: "completed",
    published: false,
    hasPage: false,
    notes: "Mencionada por Luca. Falta: nombre oficial, fecha, modalidad, equipo, proyecto, publicación de LinkedIn y fotos.",
  },
  {
    id: "expo-empleo",
    slug: "expo-empleo",
    title: { es: "Expo Empleo", en: "Expo Empleo job fair" },
    shortTitle: "Expo Empleo",
    event: { es: "Expo Empleo", en: "Expo Empleo job fair" },
    dateLabel: { es: "", en: "" },
    date: "",
    location: { es: "Concepción del Uruguay, Argentina", en: "Concepción del Uruguay, Argentina" },
    categories: ["community"],
    summary: { es: "", en: "" },
    story: { es: [], en: [] },
    participation: { es: "", en: "" },
    status: "completed",
    published: false,
    hasPage: false,
    notes: "Mencionada por Luca. Falta: fecha, organizador, qué hizo Luca (stand, charla, visita), publicación de LinkedIn y fotos.",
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
