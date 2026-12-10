# Luca Saboredo — Portfolio

Portfolio personal: un sitio claro, editorial y con detalles interactivos, en español e inglés.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lenis · next-intl · lucide-react · Web Audio API.
**Tipografías:** Geist, Instrument Serif e IBM Plex Mono.

## Cómo correrlo

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build && npm start
```

Copiá `.env.example` a `.env.local` y definí `NEXT_PUBLIC_SITE_URL` con el dominio final. Esa variable se usa en los canonical, hreflang, el sitemap, Open Graph y JSON-LD.

## Estructura

```
src/
  app/[locale]/            home, /experiencias/[slug], /proyectos/[slug], OG image, 404
  components/
    sections/              PersonalIntro, Ribbon, ExperienceGrid, ProjectIndex, About,
                           Trajectory (trabajo profesional + formación), TechnologyCollection,
                           PhotoArchive, Contact
    experiences/           ExperienceEntry, ExperiencePhotoStack, ExperienceDetail
    projects/              ProjectList, ProjectPreview (vista previa flotante)
    work/                  FeaturedWork (caso destacado: navegador + celular)
    gallery/               Lightbox (visor), GalleryGrid, VideoEmbed
    audio/                 AudioProvider, SoundToggle
    eggs/                  EggsProvider, DevNotes
    layout/                Header, MobileMenu, LanguageSwitcher, Footer, Logo
  data/                    todo el contenido editable (ver abajo)
  lib/content.ts           filtros de publicación y armado de medios
  lib/media.ts             detecta las fotos de cada carpeta automáticamente
  messages/es.json, en.json  textos de la interfaz
```

## Agregar una experiencia

1. Creá la carpeta `public/images/experiences/<carpeta>/` y poné las fotos numeradas (`01-...jpg`, `02-...jpg`). El orden de los archivos es el orden de la galería. Los videos (`.mp4`/`.webm`) también se detectan.
2. En `src/data/experiences.ts` agregá un objeto con `id`, `slug`, `mediaFolder: "<carpeta>"`, título, fecha, lugar, `categories`, `summary`, `story`, etc. Los textos van en `{ es, en }`.
3. En `photos` podés definir el `alt`, el epígrafe (`caption`) y el encuadre (`position`, por ejemplo `"50% 30%"`) de cada archivo.
4. `published: false` deja la experiencia como **borrador**: no aparece en el sitio, el sitemap ni la trayectoria. `hasPage: false` la muestra solo como fila de texto, sin página de detalle.
5. Agregá `recognitions` **solo si están confirmados**: `rank` muestra el puesto, `kind: "vote"` usa el ícono de voto y `href` enlaza a la fuente oficial.
   Con `figure` se muestra una cifra verificada (ej. «403 de 1.176 votos»).
6. Enlaces: `links` con `kind` (`repo`, `demo`, `official`, `video`, `press`, `recognition`…). Cada tipo tiene su ícono, su texto («Ver repositorio», «Ver demo»…) y su sonido. Nunca enlaces repositorios privados.
7. `linkedinPosts`: URLs **exactas** de publicaciones (nunca el perfil). La marcada con `primary: true` es la del botón «Ver publicación en LinkedIn»; si hay más de una, el detalle las lista todas. La fecha se deriva sola del id de actividad de la URL.
8. `sources` y `verified`: fuentes que respaldan fechas y logros. Se muestran en el detalle y se resumen en `CONTENT_AUDIT.md`.

Las experiencias `data-center` y `shipba` ya están cargadas como borradores.

## Agregar fotos con el script

1. Sumá una entrada en `scripts/photo-manifest.json` con `source` (la ruta original), `output` (destino dentro de `public/`), y opcionalmente `rotate` (grados) y `blur` (zonas a difuminar, en píxeles del original).
2. Corré `node scripts/process-photos.mjs`. El script copia el original a `assets/originals/`, corrige la orientación, quita el EXIF y optimiza la imagen.
3. Actualizá `docs/FOTOS.md`, que es el inventario.

Si una foto no se puede asociar con seguridad a un evento, dejala en una carpeta de un evento en borrador.

## Agregar un proyecto

En `src/data/projects.ts`: `tier: "selected"` lo muestra en "Cosas que construí", en el orden de `featuredOrder` (al final del archivo). `"archive"` lo deja fuera de la home; el resto se consulta desde el enlace a GitHub. Si el proyecto nació en una experiencia, `experienceId` y `context` enlazan ambos lados sin repetir la historia. `status` acepta `in-development | prototype | completed | concept | early-stage | planning | academic`. Con `hasPage: true` se genera `/proyectos/<slug>`. Para la vista previa flotante y la galería, poné capturas reales en `public/images/projects/<slug>/`; el archivo `cover.*` es la portada. Si no hay capturas, se usa una foto de la experiencia relacionada (`experienceId`).

## Otros contenidos

| Qué | Dónde |
|---|---|
| Presentación, sobre mí, contacto, footer, "Ahora: …" | `src/data/profile.ts` |
| Indicador de disponibilidad | `profile.availability` (`null` lo oculta) |
| Formación | `src/data/education.ts` |
| Certificaciones | `src/data/certifications.ts`: `category` (`certification`, `course` o `participation`), fecha de emisión, credencial, publicación de LinkedIn y cursos incluidos. Solo datos oficiales; la lista vacía no se muestra |
| Trabajo profesional | `src/data/clients.ts` + capturas en `public/images/clients/<id>/`. Las capturas `mobile-*` van en el marco de celular; `featured: true` lo muestra como caso destacado, con funcionalidades y stack |
| Tecnologías | `src/data/technologies.ts` |
| Fotos del Archivo | `src/data/gallery.ts` |
| GitHub, LinkedIn, email | `src/data/social-links.ts`. Con `email: null` se ocultan el correo y el botón de copiar |
| CV | Subí `public/documents/cv-luca-saboredo.pdf`. El enlace aparece solo si el archivo existe |
| Textos de la interfaz | `src/messages/es.json` y `en.json` |

## Ask Luca (asistente de IA)

Chatbot especializado en el perfil, con Groq y streaming. Se alimenta de `src/data/*` y se actualiza solo. Para configurar Groq y Upstash, cambiar el modelo, controlar el consumo y desplegar, ver [docs/ASK_LUCA.md](docs/ASK_LUCA.md).

```bash
npm test         # pruebas del asistente
npm run lint
```

## Sonido

`AudioProvider` sintetiza los sonidos en vivo con Web Audio, sin archivos de audio. El sonido está **siempre activo**: los navegadores solo permiten reproducir audio después de una interacción, así que suena a partir del primer clic o tecla. Hay un solo sonido a la vez y el hover está limitado para que no se repita. Para agregar o cambiar sonidos, editá el `switch` de `play` en `src/components/audio/AudioProvider.tsx`.

## Easter eggs

- La tecla `?` (o el botón `?` del footer) abre las **Developer Notes**.
- Cinco clics en el monograma LS lo hacen girar y muestran un mensaje.
- La marca de registro de la foto principal y el indicador de ubicación esconden mensajes.
- Marcar todas las piezas de Tecnologías muestra un mensaje.
- Al final de la página, el monograma se dibuja solo.

## Accesibilidad y rendimiento

- Todo funciona sin sonido y sin animaciones, y respeta `prefers-reduced-motion`.
- El visor y los menús atrapan el foco, se cierran con Esc y devuelven el foco al elemento que los abrió.
- Lighthouse sobre el build de producción: 100 en accesibilidad, buenas prácticas y SEO, y 90 o más en rendimiento.

## Deploy en Vercel

Importá el repositorio en Vercel (se detecta Next.js), definí `NEXT_PUBLIC_SITE_URL` y desplegá. Si la variable no está definida, se usa la URL de Vercel.
