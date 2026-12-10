# Auditoría de contenido

Última revisión: 9 de diciembre de 2026.

Este archivo registra de dónde sale cada dato del portfolio, qué se verificó y qué falta. Los datos viven en `src/data/` (una sola fuente por tema). El sitio no consulta LinkedIn ni GitHub en tiempo de ejecución: todo lo de acá se relevó durante el desarrollo y quedó guardado en esos archivos.

## Cómo se investigó

| Fuente | Acceso | Qué se obtuvo |
| --- | --- | --- |
| Perfil y actividad de LinkedIn | **Bloqueado.** LinkedIn redirige a la página de registro sin sesión iniciada. | Nada del perfil ni de la actividad. |
| Publicaciones públicas de LinkedIn | Solo las que tienen URL directa. | La publicación del curso de Santander/Google. |
| Buscadores | No devuelven publicaciones del perfil. | Nada. |
| GitHub (API pública) | Completo. | Repositorios propios, de equipos y de organizaciones; visibilidad de cada uno. |
| Sitios oficiales y prensa | Completo. | Fechas, sedes, equipos, votos y premios. |
| Credly | No hay perfil público con el nombre buscado. No se probaron otras URLs para no adivinar. | Nada. |

> **Para completar lo pendiente** hace falta la exportación de datos de LinkedIn (Configuración → Privacidad de datos → Obtener una copia de tus datos → «Publicaciones», «Certificaciones», «Cursos», «Formación», «Proyectos», «Reconocimientos»). Con ese archivo se pueden cargar las URLs exactas de las publicaciones y las fechas de emisión. Otra opción es iniciar sesión en LinkedIn en el navegador del editor durante una sesión de trabajo.

## Reconocimientos verificados

| Experiencia | Reconocimiento | Tipo | Verificación |
| --- | --- | --- | --- |
| Rally Latinoamericano de Innovación 2026 — ENJAMBRE | 1.º puesto en Innovación, sede Concepción del Uruguay | Premio de jurado | ✅ [03442, 19/10](https://03442.com.ar/2026/10/concepcion-fue-sede-del-rally-latinoamericano-de-innovacion-2026/) y [03442, 29/11](https://03442.com.ar/2026/11/se-realizo-el-cierre-del-rally-latinoamericano-de-innovacion-2026/): equipo LOISIS, proyecto Enjambre. |
| Rally Latinoamericano de Innovación 2026 — ENJAMBRE | 8.º puesto a nivel nacional | Premio de jurado | ⚠️ Confirmado por Luca. No hay fuente pública: falta un enlace al ranking nacional. |
| Platanus Hack 26 — Know A Human | 1.º en la votación del público: 403 de 1.176 votos | Votación del público | ✅ [Página del proyecto](https://hack.platan.us/26-ar/vote/knowahuman) (403 votos). Se sumaron los votos de los 25 proyectos de la [votación cerrada](https://hack.platan.us/26-ar/vote): 1.176 en total; el segundo tiene 158. |
| Desafío CiudadanIA — STUGO | 3.º puesto | Premio de la competencia | ⚠️ Confirmado por Luca. No hay fuente pública. |

En el sitio, los premios de jurado llevan un trofeo y las votaciones del público un ícono de voto, para no confundirlos.

## Experiencias

| Experiencia | Estado | Cambios | Pendiente |
| --- | --- | --- | --- |
| Rally Latinoamericano de Innovación 2026 | Publicada, verificada | Fecha 16–17/10/2026; 28 horas; sede Polo Tecnológico La Nube (co-organizan UTN FRCU, UADER, UNER y UCU); equipo LOISIS; premio: visita al Data Center de Personal; enlaces a sitio oficial y prensa; 3 fuentes. | Publicación de LinkedIn; fuente del 8.º puesto nacional; integrantes del equipo. El epígrafe de la foto 04 dice «Apertura en UTN FRCU»: confirmar si la apertura fue en la facultad o en La Nube. |
| Platanus Hack 2026 | Publicada, verificada | Votos verificados; enlace al video de la presentación (minuto 1:51:14). | Publicación de LinkedIn. |
| Desafío CiudadanIA | Publicada | Sede La Nube; descripción de STUGO (viviendas, lugares de interés, empleo, asistente de IA por voz); 3.º puesto. | Fecha, publicación de LinkedIn, fuente del resultado y repositorio (no se encontró uno público). |
| Bootcamp Emprendedores TRAMA — ITBA | Publicada | Sin cambios. | Fecha exacta y publicación de LinkedIn. |
| Investigación en Computación Cuántica e IA | **Despublicada** | Luca pidió sacarla: no está trabajando en esto. También se quitó de «Sobre mí → Ahora». | — |
| Visita al Data Center de Personal (Pacheco) | Borrador | Vinculada al premio del Rally. | La nota del 29/11 la anuncia como futura. Faltan fecha, fotos y publicación. |
| Hackathon Stanford University × Google DeepMind | Borrador | Creado el lugar en los datos. | Nombre oficial, fecha, modalidad, equipo, proyecto, publicación y fotos. |
| Expo Empleo (Concepción del Uruguay) | Borrador | Creado el lugar en los datos. | Fecha, organizador, qué hizo Luca, publicación y fotos. |
| ShipBA Hackathon | Borrador | Sin cambios. | Confirmar participación. |

## Certificaciones y cursos

| Nombre | Emisor | Categoría | Fecha | Credencial | LinkedIn |
| --- | --- | --- | --- | --- | --- |
| Google: Inteligencia Artificial y Productividad | Santander Open Academy (contenido de Google) | Curso completado | ago. 2025 (fecha de la publicación) | Pendiente | ✅ [Publicación](https://www.linkedin.com/posts/luca-saboredo-066b242a8_certificaci%C3%B3n-completada-finalic%C3%A9-el-curso-activity-7363211779415379973-VlAd) |
| Junior Cybersecurity Analyst Career Path | Cisco Networking Academy | Curso completado (trayecto) | Pendiente | Pendiente | Pendiente |

Pendiente para Cisco: fecha de emisión, enlace de Credly o NetAcad, y la lista de cursos del trayecto que efectivamente completaste. No se agregaron cursos individuales porque no hay fuente que los confirme.

La categoría «Certificación profesional» queda para credenciales con examen o insignia verificable. «Participación» queda para certificados de eventos (por ejemplo, los del cierre del Rally, si querés sumarlos).

Los logos de las instituciones se muestran como monograma hasta que se carguen archivos en `public/images/certifications/` (campo `logo`).

## Publicaciones de LinkedIn vinculadas

| Publicación | Fecha (derivada del id) | Vinculada a |
| --- | --- | --- |
| [Certificación completada — Google: IA y Productividad](https://www.linkedin.com/posts/luca-saboredo-066b242a8_certificaci%C3%B3n-completada-finalic%C3%A9-el-curso-activity-7363211779415379973-VlAd) | 18/08/2025 | Certificaciones |

Falta la publicación principal de: ENJAMBRE / Rally, Know A Human / Platanus, STUGO / Desafío CiudadanIA, TRAMA, Mayma Bikinis y los demás trabajos profesionales. Cada experiencia y cliente acepta `linkedinPosts` (una marcada como `primary`). El botón «Ver publicación en LinkedIn» aparece solo cuando hay una URL exacta: nunca enlaza al perfil general.

## Repositorios

| Repositorio | Visibilidad | Uso en el portfolio |
| --- | --- | --- |
| [platanus-hack/platanus-hack-26-ar-team-24](https://github.com/platanus-hack/platanus-hack-26-ar-team-24) | Público (organización) | Know A Human |
| [DelValleMateo/ANDROID-TTS-STT-](https://github.com/DelValleMateo/ANDROID-TTS-STT-) | Público (equipo; Luca figura como colaborador) | PTAH: cliente Android |
| [lufinhastudio/Cofi-Lab](https://github.com/lufinhastudio/Cofi-Lab) | Público | COFI Lab Creativo (Trabajo profesional) |
| Lucasaboredo/Satellite_Tracker, TP4_AgroPulse, autonomous-academic-agent, Web-Sentinel, SentinelFIM, NetworkDiagnosticsSuite, Network_QoS_Monitor, Sistema_bancarios_Kafka, flappycam | Públicos | Proyectos |
| lufinhastudio/mayma-bikinis, Institucional-Uruguai, ODONTOLOGIA, XeneizeRegaleria | **Privados** | No se enlazan |
| JoaquinGonzalezCalderon/TallerDeIntegracion-Sanna-Saboredo-GonzalezCalderon | Público | No se usa: es MATE ÚNICO (Taller de Integración 2025), no STUGO |

No se encontraron repositorios públicos de ENJAMBRE, STUGO ni MedLink AI. Se buscó por nombre, por commits del usuario y por participación en issues y pull requests.

> COFI Lab se enlaza desde la cuenta `lufinhastudio`. Si preferís no mostrar esa cuenta, borrá el enlace `kind: "repo"` del cliente `cofi` en `src/data/clients.ts`.

## Trabajo profesional

- **Mayma Bikinis:** el crédito ahora dice «Desarrollado junto a Rafaela Sanna». El stack queda así: React, Vite, Tailwind CSS, Node.js, Vercel Functions, PostgreSQL, Neon, Mercado Pago Checkout Pro, webhooks de pagos, Correo Argentino MiCorreo, Resend y Cloudinary. El repositorio es privado: no se enlaza. Falta la publicación de LinkedIn.
- **COFI Lab Creativo:** se agregó el repositorio público.
- **Uruguaí y Andrea Duré:** sin cambios. Falta la publicación de LinkedIn de cada uno, si existe.

## Proyectos destacados

Se mantienen los seis prioritarios: ENJAMBRE, Know A Human, STUGO, Satellite Tracker, MedLink AI y AgroPulse. Cada uno está vinculado a su evento cuando corresponde. El resto queda detrás del botón «Explorar todos mis proyectos en GitHub».

Ningún proyecto encontrado supera a estos seis en relevancia. Candidatos si alguno sale:
- **Autonomous Academic Agent:** agente con IA integrado con Telegram, Notion y PostgreSQL.
- **NetworkDiagnosticsSuite:** diagnósticos de red con SNMP, SSH y reportes PDF.

## Fotografías

- Todas las fotos referenciadas en los datos existen en `public/images`.
- No se reemplazó ninguna foto ni se agregaron imágenes de terceros.
- Fotos que podrían sumarse con permiso: la imagen de cierre del Rally de [03442](https://03442.com.ar/wp-content/uploads/2026/11/rally-de-innovacion-LA-NUBE.jpeg). Es de un medio: usarla solo con su autorización.

## Validación de enlaces

Se verificaron con una petición HTTP todos los enlaces externos de `src/data`. Todos responden 200, salvo el perfil de LinkedIn, que responde 999: es el bloqueo de LinkedIn a clientes automáticos y en un navegador abre bien. Todos los repositorios enlazados existen y son públicos.

## Enlaces que no se pudieron recuperar

- Publicaciones de LinkedIn de todos los eventos y trabajos (actividad bloqueada sin sesión iniciada).
- Credencial de Cisco (Credly / NetAcad).
- Ranking nacional del Rally (8.º puesto).
- Fuente pública del 3.º puesto del Desafío CiudadanIA.
- Repositorios de ENJAMBRE, STUGO y MedLink AI (no hay públicos).

## Actualización — 09/12/2026 (rediseño)

- **Certificaciones** (captura del perfil de LinkedIn enviada por Luca):
  - Junior Cybersecurity Analyst Career Path — Cisco Networking Academy · nov. 2025 · ID `e3a469a5-d087-4502-8ccc-34b6eab6e1c0`.
  - Ethical Hacker — Cisco Networking Academy · jun. 2026 · ID `6190397c-3a9d-49b1-9f2b-b9cfdb5e4e0e` (nueva).
  - Pendiente: la URL de «Mostrar credencial» (Credly) de ambas, para el botón «Ver credencial».
- **Fotos nuevas** (Descargas → optimizadas a 2000 px):
  - Platanus Hack: `06-sede-de-noche.jpg`, `07-acreditacion.jpg`, `08-mesa-de-trabajo.jpg`.
  - TRAMA: `07-panel-victor-valle.jpg`, `08-pizarra.jpg` (se asume que la pizarra es del equipo de Electrolive: confirmar).
  - Sobre mí: `profile/about-01.jpg` (retrato) y `profile/about-02.jpg` (TRAMA · ITBA).
- **Proyectos seleccionados**: AgroPulse reemplaza a MedLink AI (repositorio público, sistemas distribuidos). MedLink sigue en los datos.
- **Stanford × DeepMind**: sigue sin publicarse; no hay datos verificados (fecha, proyecto, equipo, fotos).
- **Correo**: `socialLinks.email` sigue vacío, así que el contacto muestra solo GitHub y LinkedIn.
- **Investigación en Computación Cuántica e IA**: sigue despublicada a pedido de Luca.
