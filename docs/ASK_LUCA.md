# Ask Luca — asistente de IA del portfolio

Ask Luca responde preguntas sobre Luca, y solo sobre él: proyectos, experiencias, formación, certificaciones, tecnologías y trabajo profesional. Usa **Groq** con streaming. Se basa exclusivamente en la información publicada del portfolio.

## Cómo funciona

```
Visitante ──► ChatWidget (cliente) ──POST /api/chat──► handler.ts (servidor)
                                                        1. interruptor + configuración
                                                        2. origen, cabecera x-ask-luca, tamaño
                                                        3. Zod + campo trampa
                                                        4. CAPTCHA (solo si hubo abuso)
                                                        5. rate limit IP + sesión (Upstash)
                                                        6. guardia temática (sin modelo)
                                                        7. límite diario global
                                                        8. recuperación local + Groq (timeout)
                                                        9. saneo del stream (enlaces, filtraciones)
```

| Archivo | Qué hace |
| --- | --- |
| `src/app/api/chat/route.ts` | Route handler (delegado en `handler.ts`). |
| `src/lib/chat/handler.ts` | Orquesta todos los controles y el stream NDJSON. |
| `src/lib/chat/knowledge.ts` | Arma la base de conocimiento desde `src/data/*`. |
| `src/data/chat/current-activity.ts` | Fuente de la ficha `current-work` en español e inglés. |
| `src/data/chat/knowledge.ts` | Conocimiento complementario, solo para el asistente. |
| `src/data/chat/topics.ts` | Relaciona capacidades técnicas y personales con las fichas públicas que las demuestran. |
| `src/lib/chat/retrieval.ts` | Combina BM25, variantes de escritura, áreas de conocimiento y nombres de proyectos del historial reciente. |
| `src/lib/chat/scope-guard.ts` | Clasifica la consulta y define las respuestas fijas. |
| `src/lib/chat/system-prompt.ts` | System prompt y marca canario. |
| `src/lib/chat/sanitize.ts` | Quita enlaces no autorizados, HTML, correos y filtraciones. |
| `src/lib/chat/rate-limit.ts` | Upstash Redis (producción) o memoria (desarrollo/tests). |
| `src/lib/chat/validation.ts` | Esquema Zod y recorte del historial. |
| `src/lib/chat/groq.ts` | Cliente de Groq. Sin herramientas: el modelo no puede ejecutar nada. |
| `src/components/chat/*` | Widget, ventana, mensajes, sugerencias, indicador y CAPTCHA. |
| `src/hooks/usePortfolioChat.ts` | Estado del chat y lectura del stream. |

## 1. Configurar Groq

1. Creá una API key en <https://console.groq.com/keys>.
2. En local, copiá `.env.example` a `.env.local` y completá `GROQ_API_KEY`. `.env.local` está excluido de Git.
3. Ejecutá `npm run dev` y abrí el sitio. El botón **Ask Luca** aparece abajo a la derecha.

En desarrollo, si no configurás Upstash, el rate limit usa memoria.

## 2. Cambiar el modelo

Usá la variable `GROQ_MODEL`. El valor por defecto es `openai/gpt-oss-20b`, y con los modelos `gpt-oss` se envía `reasoning_effort: "low"`. Cualquier modelo de chat disponible en Groq sirve: <https://console.groq.com/docs/models>. Después de cambiarlo, corré `npm run test:live` para comprobar que responde bien.

## 3. Actualizar el conocimiento

Para cambiar la **actividad actual**, editá `src/data/chat/current-activity.ts`. Revisá los textos en ambos idiomas y actualizá `updatedAt`. La carrera y la fecha estimada se leen de `src/data/education.ts`. El campo `mainProject.id` apunta a un proyecto publicado de `src/data/projects.ts`, de donde salen el nombre y el enlace. Describí en `progress` lo que el equipo está haciendo y en `personal` las actividades en paralelo.

La ficha `current-work` es la única que confirma qué proyectos siguen activos. Los estados del catálogo y las fechas de eventos quedan como antecedentes. Mantené las propuestas comerciales fuera de los trabajos realizados. Al cambiar la actividad, revisá las pruebas de `tests/chat/` y ejecutá `npm test`.

- **Automático:** al editar `src/data/experiences.ts`, `projects.ts`, `clients.ts`, `certifications.ts`, `education.ts`, `profile.ts` o `technologies.ts`, el asistente lo incorpora en el próximo deploy. No hay que duplicar nada.
- **Solo se usa lo publicado:** los registros con `published: false` no entran.
- **Información complementaria:** se agrega en `src/data/chat/knowledge.ts`. La ficha de Data reúne trabajo para clientes, práctica y formación. Usa los datos académicos aportados por Luca y ejemplos verificables en los repositorios públicos de AgroPulse, Satellite Tracker y Airports-NSQL. La ficha de iBank se basa en el README de BankSupabase. Actualizá `KNOWLEDGE_REVISION` al editar estas fichas.
- **Seguimientos:** la guardia comprueba primero la consulta actual. Para identificar el proyecto en referencias como «¿y qué tecnologías utilizó?», la búsqueda puede usar nombres publicados mencionados por el visitante o en la respuesta anterior. El historial orienta la búsqueda. Solo las fichas autorizadas sustentan las afirmaciones del modelo.
- **Enlaces:** el asistente solo puede mostrar URLs que aparezcan en la base. Cualquier otra se elimina de la respuesta.
- **Nunca agregar:** DNI, domicilio, teléfono, contraseñas, datos de clientes, presupuestos, repositorios privados ni información médica.

## 4. Controlar el consumo

| Variable | Por defecto | Efecto |
| --- | --- | --- |
| `CHAT_ENABLED` | `true` | `false` oculta el widget y el endpoint responde 503. |
| `CHAT_RATE_LIMIT` / `CHAT_RATE_WINDOW_SECONDS` | `10` / `600` | Consultas por IP **y** por sesión en la ventana. |
| `CHAT_DAILY_REQUEST_LIMIT` | `300` | Llamadas al modelo por día (UTC) en todo el sitio. |
| `CHAT_MAX_OUTPUT_TOKENS` | `500` | Tope de tokens de cada respuesta. |
| `CHAT_MAX_HISTORY` | `8` | Mensajes previos que se envían al modelo. |
| `CHAT_TIMEOUT_MS` | `20000` | Tiempo máximo de cada respuesta. |
| `CHAT_CAPTCHA_AFTER_STRIKES` | `3` | Bloqueos antes de pedir CAPTCHA (requiere Turnstile). |

Los saludos y las preguntas fuera de alcance, privadas o de manipulación se responden sin llamar a Groq y no consumen la cuota diaria.

**Métricas:** el hash `askluca:metrics:YYYY-MM-DD` de Upstash cuenta, por día:

- solicitudes y llamadas al modelo;
- tokens de entrada y salida;
- respuestas fijas por tipo;
- consultas bloqueadas por rate limit y por límite diario;
- errores.

Con `CHAT_LOG_ENABLED` activo, el registro de consultas en Upstash guarda pregunta, respuesta, intención y métricas con una sesión anónima. Se enmascaran correos, números largos y claves reconocibles. La retención se configura con `CHAT_LOG_RETENTION_DAYS`. Las IP se usan como hash en las claves temporales de rate limit.

## 5. Desplegar en Vercel

1. Creá una base Redis en Upstash (desde **Vercel → Storage → Upstash** o en <https://console.upstash.com>).
2. En **Vercel → Project → Settings → Environment Variables**, cargá:
   - `GROQ_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - Opcionalmente, las de la tabla anterior.
3. Hacé un redeploy. `CHAT_ENABLED` se lee al generar las páginas, así que cambiarlo requiere un nuevo deploy.

Sin Upstash, en producción el chat queda deshabilitado (503 `not_configured`) en lugar de usar un rate limiter en memoria.

**CAPTCHA (opcional):** creá un widget de Cloudflare Turnstile y cargá `TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`. Solo se muestra a quien acumuló bloqueos.

## 6. Pruebas

```bash
npm run lint
npm run typecheck
npm test            # pruebas sin red: conocimiento, búsqueda, guardia, saneo, límites y endpoint
npm run test:live   # contra Groq real (requiere GROQ_API_KEY; consume tokens)
npm run build
```
