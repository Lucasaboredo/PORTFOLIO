# Inventario de fotografías

Todas las fotos son reales y no tienen filtros ni retoques de rostros. Los originales se guardan en `assets/originals/<evento>/`, que no se sube al repositorio. Las versiones publicadas salen de `node scripts/process-photos.mjs`: ese paso corrige la orientación, quita los metadatos EXIF, limita el lado mayor a 2400 px y exporta en JPEG con calidad 84. Next.js sirve AVIF y WebP automáticamente.

La **calidad** se clasifica así:
- **alta**: foto original de cámara, nítida;
- **media**: foto comprimida por mensajería (960–1280 px), suficiente para tarjetas y visor;
- **baja**: no se usa.

| Original | Evento | Archivo publicado | Orientación | Resolución | Calidad | Ubicación en el sitio | Fecha |
|---|---|---|---|---|---|---|---|
| rally.jpeg | Rally Latinoamericano de Innovación | experiences/enjambre/01-cierre-certificados.jpg | horizontal | 1280×960 | media | Pila de Experiencias (portada), Trayectoria, Archivo | 2026 (mes sin confirmar) |
| rally2.jpg | Rally | experiences/enjambre/02-presentacion.jpg | vertical | 960×1280 | media | Pila, galería, Archivo, vista previa de ENJAMBRE | 2026 |
| rally3.jpeg | Rally | experiences/enjambre/03-desarrollo.jpg | vertical | 1800×2400 | alta | Galería, Archivo. **Pantalla de la notebook difuminada** (se veían un correo, un ID de sesión y una URL de Notion) | 2026 |
| rally4.jpeg | Rally | experiences/enjambre/04-apertura.jpg | horizontal | 2400×1106 | alta | Galería | 2026 |
| platanus4.jpeg | Platanus Hack 2026 | experiences/platanus-hack/01-equipo.jpg | horizontal | 1179×786 | media | Pila (portada), Trayectoria | 8–10 mayo 2026 (confirmado por la credencial) |
| platanus2.jpg | Platanus Hack | experiences/platanus-hack/02-apertura.jpg | vertical | 1800×2400 | alta | Galería, Archivo | 8–10 mayo 2026 |
| platanus3.jpeg | Platanus Hack | experiences/platanus-hack/03-credencial.jpg | vertical | 1800×2400 | alta | Galería, Archivo | 8–10 mayo 2026 |
| platanus.jpg | Platanus Hack | experiences/platanus-hack/04-equipo-selfie.jpg | horizontal (rotada 270°) | 1280×720 | media | Galería, Sobre mí | 8–10 mayo 2026 |
| platanus5.jpeg | Platanus Hack | experiences/platanus-hack/05-sede.jpg | vertical | 1800×2400 | alta | Galería, Archivo | 8–10 mayo 2026 |
| bootcamp2.jpg | Bootcamp Emprendedores TRAMA — ITBA | experiences/trama/01-trama.jpg | vertical | 1800×2400 | alta | Pila (portada), Sobre mí, Trayectoria | 2026 |
| bootcamp6.jpeg | TRAMA | experiences/trama/02-equipo.jpg | vertical | 960×1280 | media | Galería. *Se asoció al evento por la ropa, que coincide con las demás fotos* | 2026 |
| bootcamp5.jpeg | TRAMA | experiences/trama/03-panel.jpg | vertical | 960×1280 | media | Galería, Archivo | 2026 |
| bootcamp4.jpeg | TRAMA | experiences/trama/04-charla-tiendanube.jpg | vertical | 960×1280 | media | Galería | 2026 |
| bootcamp3.jpeg | TRAMA | experiences/trama/05-charla-despegar.jpg | vertical | 960×1280 | media | Galería, Archivo | 2026 |
| bootcamp7.jpeg | TRAMA | experiences/trama/06-cierre.jpg | vertical | 960×1280 | media | Galería, Archivo | 2026 |
| bootcamp1.jpeg | TRAMA | profile/hero.jpg | vertical | 1000×1280 | media | Presentación (foto principal) | 2026 |
| desafio ciudadania.jpg | Desafío CiudadanIA | experiences/desafio-ciudadania/01-equipo.jpg | horizontal | 2400×1800 | alta | Pila y galería de la experiencia, Archivo. Equipo: Luca, Mateo del Valle, Rafaela Sanna y Joaquín González Calderón | Sin confirmar |

Capturas de Mayma Bikinis (`clients/mayma/`): las tomé del sitio público con Chrome headless (desktop 1440×900; mobile 390×844 @2x con emulación de dispositivo). Muestran inicio, catálogo y personalizador.

Los textos alternativos, epígrafes y encuadres (`position`) de cada foto están en `src/data/experiences.ts`, dentro de `photos`. La selección del Archivo se define en `src/data/gallery.ts`.

## Carpetas

```
public/images/
  profile/                 foto principal (hero.jpg)
  experiences/<carpeta>/   enjambre, platanus-hack, trama, research, data-center, …
  projects/<slug>/         capturas reales de cada proyecto (cover.*, 01-…)
  clients/<id>/            capturas de los sitios profesionales
  gallery/                 fotos sueltas para el Archivo
  certifications/          certificados (solo con datos oficiales)
public/audio/              no se usa: los sonidos se sintetizan con Web Audio
public/documents/          CV (cv-luca-saboredo.pdf) cuando exista
```
