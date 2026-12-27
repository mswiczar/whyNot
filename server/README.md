# Asistente de whyNot

Usa Node.js 22, el contexto de `assistant-content.mjs` y el filtro de `assistant-scope.mjs`. Nginx reenvía `GET` y `POST` de `/api/assistant` y `POST` de `/api/research-ideas` al proceso en `127.0.0.1:18787`.

## Puesta en marcha

Definí `DEEPSEEK_API_KEY` en el entorno privado del servicio. Si el proceso arranca sin esa variable, `GET /api/assistant` devuelve `{"available":false}` y el sitio puede usar la guía local.

Para activar el filtro de TypeSafe usá `DIGITALOCEAN_INFERENCE_KEY`, una clave de acceso a modelos de DigitalOcean con permiso para Jev. El clasificador usa [System One de DigitalOcean](https://docs.digitalocean.com/products/inference/how-to/use-system-one-api/) con el modelo `typesafe-jev-1.13.0`. Cada clave se envía únicamente al servicio que la emitió. Las credenciales anteriores del clasificador se ignoran.

Para arrancar con un archivo de entorno privado que ya exista fuera de la raíz pública, con permisos de lectura para el usuario del servicio:

```bash
node --env-file=/etc/whynot/assistant.env server/assistant.mjs
```

Si el gestor del servicio carga el entorno, ejecutá `node server/assistant.mjs`. El proceso conserva la clave en el servidor y la usa para autenticar llamadas a `https://api.deepseek.com/chat/completions`.

| Variable | Valor predeterminado | Uso |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | Vacía | Habilita las respuestas de DeepSeek. |
| `DEEPSEEK_MODEL` | `deepseek-flash` | Modelo de DeepSeek. |
| `DIGITALOCEAN_INFERENCE_KEY` | Vacía | Clave de acceso a modelos de **DigitalOcean Serverless Inference** para TypeSafe Jev. |
| `ASSISTANT_PORT` | `18787` | Puerto local del proceso. |
| `ASSISTANT_TRUST_PROXY` | `0` | Usá `1` cuando el proxy local sobreescriba `X-Real-IP` con la IP del cliente. |
| `ASSISTANT_TIMEOUT_MS` | `25000` | Espera máxima de una llamada a DeepSeek. |
| `ASSISTANT_JEV_TIMEOUT_MS` | `2500` | Espera máxima de la clasificación con Jev, configurable hasta 5.000 ms. |
| `ASSISTANT_REQUESTS_PER_CLIENT_MINUTE` | `6` | Presupuesto por IP y minuto. |
| `ASSISTANT_REQUESTS_PER_CLIENT_DAY` | `20` | Presupuesto por IP y día UTC. |
| `ASSISTANT_REQUESTS_PER_MINUTE` | `40` | Presupuesto total por minuto. |
| `ASSISTANT_REQUESTS_PER_DAY` | `80` | Presupuesto diario UTC de turnos enviados al asistente remoto. |
| `ASSISTANT_MAX_CONCURRENT` | `2` | Llamadas simultáneas. |
| `RESEARCH_IDEAS_PER_DAY` | `50` | Cupo total del buzón por día UTC. |
| `RESEARCH_IDEAS_PER_CLIENT_DAY` | `3` | Cupo del buzón por IP y día UTC. |
| `ASSISTANT_STATE_DIR` | `~/.local/state/whynot` | Directorio privado para la cuota y el buzón, fuera de la raíz pública. |

El proceso reserva el cupo diario antes de llamar a DeepSeek o guardar una idea. Cada intento admitido consume cupo, incluso si después falla. `quota.json` conserva ambos totales del día UTC al reiniciar el proceso. Los límites por IP, por minuto y de concurrencia se mantienen en memoria. Usá un solo proceso por directorio de estado. Un `429` incluye `Retry-After`. Con el estado ilegible o sin permiso de escritura, el servicio devuelve `503 storage_unavailable`.

## Alcance del asistente

El filtro en español e inglés reconoce preguntas de números, matemáticas recreativas, juegos y controles propios de whyNot. Ante otro tema ofrece volver a jugar con números. Esta respuesta local se devuelve antes de reservar cupo y antes de contactar proveedores. El filtro usa expresiones breves y vocabulario del sitio, por lo que puede pedir reformular preguntas legítimas con términos poco frecuentes. Una cifra aislada dentro de otra consulta no basta para admitirla.

Con ambas claves, `GET /api/assistant` también devuelve `jev: true`. Jev recibe solo la pregunta actual y el tema de la página por `https://inference.do-ai.run/v1/systemone`, con un máximo de 8 KiB de respuesta. Un puntaje válido de 0 a 0,2 indica rechazo claro y termina la consulta. En caso de puntaje más alto, respuesta inválida o demora, DeepSeek aplica su propio filtro mientras prepara la respuesta. Cada turno admitido consume una reserva total y puede hacer hasta una solicitud a cada proveedor. El historial y el estado de los juegos solo se usan en la llamada directa a DeepSeek, con un filtro de alcance adicional. Una negativa del modelo o una respuesta fuera de tema se reemplaza por la misma redirección local.

## Conversación

`POST /api/assistant` recibe JSON con `message` (600 caracteres), `lang` (`es` o `en`), `topic` (`home`, `hypercube`, `dimension` o `magic`) e `history` (hasta seis mensajes de 900 caracteres, con `role` y `content`). `activity` admite hasta 600 caracteres y es opcional. Envía a DeepSeek la pregunta, el contexto del sitio y los fragmentos de historia y actividad que recibe del navegador. El proceso no guarda conversaciones ni registra sus mensajes.

Cada llamada a DeepSeek limita la salida a 450 tokens, el material de referencia a 12.000 bytes UTF-8 y el cuerpo completo a 24 KiB. Si hace falta, descarta primero los turnos más antiguos.

La respuesta incluye `answer` en texto plano, `sources` con IDs de fuentes de la página y, cuando corresponde, `action` con un ID permitido para un juego, un gráfico o un control de la página. Los errores devuelven un objeto con el campo `error` y un código estable.

## Conversar en el observatorio

El tema de página `observatory` acepta un `featureId` opcional del catálogo de 27 figuras. El servidor selecciona la ficha bilingüe de `constellation-guide.mjs`. El navegador envía la vista, el número elegido y la pregunta actual. Las únicas acciones admisibles para este tema se declaran en `assistant-content.mjs` y se aplican en `observatory.js`. El asistente puede cambiar de vista o seleccionar otro punto sin salir de la figura.

## Buzón de ideas

`POST /api/research-ideas` recibe `idea` (12–500 caracteres), `lang` y `topic`. Devuelve `201 {"ok":true}` cuando guarda el texto en `research-ideas.jsonl`, con su fecha UTC, idioma y sección. El archivo queda en el directorio de estado con permisos `0600` y se consulta en el servidor. El buzón funciona sin clave de DeepSeek y solo guarda los campos indicados. Configurá `access_log off` en la ubicación del buzón para evitar registrar la IP en Nginx.

## Instalación con systemd

Creá un usuario de sistema `whynot` con su grupo homónimo y sin acceso interactivo. Instalá Node.js 22 en `/usr/bin/node` o ajustá `ExecStart` a la ruta de tu instalación. Copiá los módulos del servidor a `/opt/whynot`, fuera de la raíz de Nginx.

```bash
sudo install -d -m 0755 /opt/whynot/server
sudo install -m 0644 assistant-content.mjs assistant-scope.mjs constellation-guide.mjs /opt/whynot/
sudo install -m 0644 server/assistant.mjs server/assistant-state.mjs /opt/whynot/server/
sudo install -m 0644 server/whynot-assistant.service /etc/systemd/system/
```

Guardá `DEEPSEEK_API_KEY` y, para usar Jev, la clave de inferencia de DigitalOcean en `DIGITALOCEAN_INFERENCE_KEY` dentro de `/etc/whynot/assistant.env`. Usá permisos `0600` y propietario `root`. La unidad crea `/var/lib/whynot` con permisos `0700` y permite confiar en `X-Real-IP` sobreescrito por Nginx. Levantá el servicio después de configurar el proxy.

Si ya configuraste esas variables, conservá el archivo. Tras actualizar el código de un servicio en ejecución, usá `sudo systemctl restart whynot-assistant.service`. El estado público confirma la presencia de las variables. Una prueba de inferencia es necesaria para comprobar que los proveedores aceptan las credenciales.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now whynot-assistant.service
```

## Verificación local

```bash
node --test server/assistant.test.mjs
```

Las pruebas hacen peticiones HTTP al servidor local e inyectan respuestas simuladas de DigitalOcean y DeepSeek.
