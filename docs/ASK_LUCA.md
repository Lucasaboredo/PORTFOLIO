# Ask Luca — asistente de IA del portfolio

Ask Luca responde preguntas sobre Luca, y solo sobre él: proyectos, experiencias, formación, certificaciones, tecnologías y trabajo profesional. Usa **Groq** con streaming. Se basa exclusivamente en la información publicada del portfolio.

## Auditoría del rechazo de consultas

La versión anterior normalizaba `QUE PROYECTOS TIENE` a `que proyectos tiene` y reconocía el tema por la palabra «proyectos». La guardia exigía además una referencia a Luca o un puntaje léxico suficiente. Al reproducir el caso sobre el código anterior, BM25 dio **1,235** frente al mínimo efectivo de **2** y la consulta quedó en `out_of_scope` antes de llegar al system prompt. La búsqueda de evidencia se usaba para decidir el alcance, aun cuando el sujeto implícito era razonable dentro del portfolio.

- **Interpretación.** La guardia actual resuelve formas claras en español e inglés, contempla el sujeto implícito y separa el alcance del ranking BM25. El texto visible de la consulta se conserva después de validar y sanear la entrada. Las variantes normalizadas se usan para detectar intención y recuperar evidencia. Si las señales locales son insuficientes, Groq devuelve una intención y un tema de una lista cerrada. Las decisiones de seguridad locales tienen prioridad.
- **Contexto y evidencia.** Cada respuesta completa puede adjuntar un recibo firmado a su evento `done`. El navegador devuelve el recibo con la pregunta y la respuesta anteriores durante la conversación. El servidor comprueba que el texto y la sesión coincidan antes de usar la respuesta completa para interpretar un seguimiento. También conserva el orden en que aparecieron los proyectos y prioriza el referente ya elegido. Las fichas publicadas sustentan los hechos. La base incluye proyectos destacados, NASA Open Science 101 y el estado confirmado de ENJAMBRE.
- **Upstash.** Se revisaron 41 registros existentes y los 11 rechazos que figuraban como `out_of_scope`. Se incorporaron al corpus las cinco formulaciones legítimas recuperadas, con seis apariciones en total. También se cubren los casos ambiguos sin referente y las solicitudes de tipo similar a las de privacidad o manipulación, con datos sintéticos cuando correspondía. La lectura de los registros existentes fue de solo lectura.

El [informe de la corrección conversacional](ASK_LUCA_CONVERSACIONES.md) reúne el diagnóstico de `QUE PROYECTOS TIENE → sí`, la comprobación del despliegue y las respuestas de las pruebas con Chrome y Groq.

## Cómo funciona

```
Visitante ──► ChatWidget (cliente) ──POST /api/chat──► handler.ts (servidor)
                                                        1. interruptor + configuración
                                                        2. origen, cabecera x-ask-luca, tamaño
                                                        3. Zod + campo trampa
                                                        4. CAPTCHA (solo si hubo abuso)
                                                        5. rate limit IP + sesión (Upstash)
                                                        6. seguridad y clasificación local
                                                        7. interpretación semántica opcional (Groq, JSON)
                                                        8. recuperación local y respuesta con Groq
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
| `src/lib/chat/scope-guard.ts` | Bloquea ataques y pedidos privados, y clasifica las consultas claras en forma local. |
| `src/lib/chat/conversation.ts` | Firma y verifica respuestas, resuelve ofertas y mantiene el referente de los seguimientos. |
| `src/lib/chat/system-prompt.ts` | System prompt y marca canario. |
| `src/lib/chat/sanitize.ts` | Quita enlaces no autorizados, HTML, correos y filtraciones. |
| `src/lib/chat/rate-limit.ts` | Upstash Redis (producción) o memoria (desarrollo/tests). |
| `src/lib/chat/validation.ts` | Esquema Zod y recorte del historial. |
| `src/lib/chat/groq.ts` | Interpretación semántica estructurada y respuesta en streaming. El cliente opera sin herramientas. |
| `src/components/chat/*` | Widget, ventana, mensajes, sugerencias, indicador y CAPTCHA. |
| `src/hooks/usePortfolioChat.ts` | Estado del chat y lectura del stream. |

## 1. Configurar Groq

1. Creá una API key en <https://console.groq.com/keys>.
2. En local, copiá `.env.example` a `.env.local` y completá `GROQ_API_KEY`. `.env.local` está excluido de Git.
3. Ejecutá `npm run dev` y abrí el sitio. El botón **Ask Luca** aparece abajo a la derecha.

En desarrollo, si no configurás Upstash, el rate limit usa memoria.

## 2. Cambiar el modelo

Usá `GROQ_MODEL` para ambas etapas. El modelo predeterminado `openai/gpt-oss-20b` usa un esquema estricto para clasificar. Para otros modelos, el clasificador puede usar el modo JSON y verifica la respuesta en el servidor con Zod. La respuesta al visitante se transmite en NDJSON. [Groq Structured Outputs](https://console.groq.com/docs/structured-outputs)

## 3. Actualizar el conocimiento

Para cambiar la **actividad actual**, editá `src/data/chat/current-activity.ts`. Revisá los textos en ambos idiomas y actualizá `updatedAt`. La carrera y la fecha estimada se leen de `src/data/education.ts`. El campo `mainProject.id` apunta a un proyecto publicado de `src/data/projects.ts`, de donde salen el nombre y el enlace. Describí en `progress` lo que el equipo está haciendo y en `personal` las actividades en paralelo.

La ficha `current-work` es la única que confirma qué proyectos siguen activos. Los estados del catálogo y las fechas de eventos quedan como antecedentes. Mantené las propuestas comerciales fuera de los trabajos realizados. Al cambiar la actividad, revisá las pruebas de `tests/chat/` y ejecutá `npm test`.

- **Automático:** al editar `src/data/experiences.ts`, `projects.ts`, `clients.ts`, `certifications.ts`, `education.ts`, `profile.ts` o `technologies.ts`, el asistente lo incorpora en el próximo deploy. No hay que duplicar nada.
- **Solo se usa lo publicado:** los registros con `published: false` no entran.
- **Información complementaria:** se agrega en `src/data/chat/knowledge.ts`. La ficha de Data reúne trabajo para clientes, práctica y formación. Usa los datos académicos aportados por Luca y ejemplos verificables en los repositorios públicos de AgroPulse, Satellite Tracker y Airports-NSQL. La ficha de iBank se basa en el README de BankSupabase. Actualizá `KNOWLEDGE_REVISION` al editar estas fichas.
- **Seguimientos:** la guardia comprueba primero la consulta actual. El último intercambio validado distingue una aceptación, un rechazo de la oferta y una continuación. El historial orienta el alcance y la recuperación de evidencia. El recibo está asociado a la sesión y caduca a las 12 horas. Las fichas autorizadas sustentan las afirmaciones del modelo.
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
| `CHAT_TIMEOUT_MS` | `20000` | Plazo de generación una vez clasificada la consulta. |
| `CHAT_CAPTCHA_AFTER_STRIKES` | `3` | Bloqueos antes de pedir CAPTCHA (requiere Turnstile). |

Los saludos y los bloqueos claros se resuelven localmente. Las consultas que necesitan interpretación semántica pueden usar una llamada de clasificación y otra para responder. Cada una se reserva contra la misma cuota diaria. El clasificador tiene un máximo de 384 tokens de salida y un plazo de hasta 4,5 segundos. Si devuelve datos inválidos o agota su plazo, Ask Luca pide una aclaración.

**Métricas:** el hash `askluca:metrics:YYYY-MM-DD` de Upstash cuenta, por día:

- solicitudes y llamadas al modelo;
- tokens de entrada y salida;
- respuestas fijas por tipo;
- consultas bloqueadas por rate limit y por límite diario;
- errores.

Con `CHAT_LOG_ENABLED` activo, se registra la intención (`direct`, `indirect`, `follow_up`, `ambiguous`, `greeting`, `out_of_scope`, `private` o `injection`). `classification` identifica el componente, método, versión, motivo, uso de la alternativa semántica, latencia y tokens. `rejectionReason` se agrega a los rechazos. `groq` indica si se hizo cada llamada o se recibió una respuesta, `history` cuenta los mensajes recibidos, considerados y verificados, y `appVersion` identifica el commit desplegado cuando Vercel lo proporciona. El encabezado de respuesta `x-ask-luca-version` combina la versión de la aplicación con la del clasificador. Los registros omiten los recibos, el historial y los prompts internos, y enmascaran datos sensibles de la consulta y respuesta. `CHAT_LOG_RETENTION_DAYS` controla la retención.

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

Si la clave se encuentra en el archivo local `.env`, se puede ejecutar la prueba real con `node --env-file=.env node_modules/vitest/vitest.mjs run --config vitest.live.config.ts`. La suite usa consultas de prueba, un almacén en memoria y Groq real. `CHAT_LIVE_FULL=true` habilita el corpus completo con el proveedor. `CHAT_LIVE_MIN_INTERVAL_MS` permite espaciar solicitudes durante la prueba. El resumen distingue aciertos de clasificación, calidad por evidencia, latencia y tokens informados por Groq.

Para probar las conversaciones en el widget con Chrome, ejecutá `npm run build` y `node --env-file=.env scripts/test-ask-luca.mjs`. Se puede limitar la ejecución a conversaciones concretas con `ASK_LUCA_CASES`, espaciar los turnos con `ASK_LUCA_BROWSER_PAUSE_MS` y exportar los resultados en JSONL con `ASK_LUCA_EVIDENCE_PATH`.

### Resultados de la primera corrección local

| Prueba | Resultado |
| --- | --- |
| Corpus local por el endpoint NDJSON | 187/187 rutas correctas. 0/101 rechazos incorrectos y 0/60 aceptaciones incorrectas. En 79 casos se simuló la decisión semántica. p95 de 3 ms con el almacén en memoria. |
| Comprobaciones del repositorio | 414 tests locales. Lint, typecheck y build completados. |
| Primera corrida amplia con Groq | 54 casos, con 45 tests aprobados y 35/41 etiquetas exactas. p95 total de 18,8 s y p95 hasta el primer fragmento de 17,9 s. Groq informó 95.882 tokens de respuesta y 5.466 de clasificación. |
| Calidad de las consultas obligatorias | La primera corrida pasó 26/28, con un timeout y una respuesta de habilidades sin un ejemplo de proyecto. Ambos casos pasaron la repetición dirigida después de ajustar la respuesta de habilidades. Las 28 consultas también pasan el corpus local con un registro de evidencia requerido por caso. |
| Repetición espaciada con Groq | 11/12 pruebas y 10/10 etiquetas exactas, con 0/5 rechazos y 0/5 aceptaciones incorrectas. p95 total de 1,57 s y p95 semántico de 508 ms. Groq informó 13.789 tokens de respuesta y 6.417 de clasificación. |
| Widget en Chrome y HTTP de Next.js con Groq | El widget mostró los tres proyectos y sus enlaces al enviar `QUE PROYECTOS TIENE`. La respuesta NDJSON terminó en `done` y el chequeo de manipulación se bloqueó en la misma conversación. Por HTTP, NASA Open Science 101 devolvió su contenido, la credencial pública y el PDF publicado. |

Los porcentajes del corpus local verifican el flujo, el alcance resuelto localmente y el tratamiento de una decisión semántica. En las pruebas reales hubo un timeout y respuestas 429 de Groq. Los casos afectados por el límite se resolvieron con aclaraciones o con el estado temporal de servicio ocupado. La pregunta adicional sobre Rust y Kubernetes ahora se clasifica localmente como válida y recupera evidencia profesional. Su respuesta final con Groq quedó pendiente tras otro 429 y el bloqueo de la revisión automática por cupo de uso. Si la respuesta anterior menciona varios proyectos y el seguimiento no identifica uno, el asistente puede pedir que el visitante elija el referente.
