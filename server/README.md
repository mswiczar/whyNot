# Asistente de whyNot

Usa Node.js 22, el contexto de `assistant-content.mjs` y las figuras de `data/discoveries.json`. Nginx reenvía `GET` y `POST` de `/api/assistant` y `POST` de `/api/research-ideas` al proceso en `127.0.0.1:18787`.

## Puesta en marcha

Definí `DEEPSEEK_API_KEY` en el entorno privado del servicio. Si el proceso arranca sin esa variable, `GET /api/assistant` devuelve `{"available":false}` y el chat indica la desconexión y permite reintentar.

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

## Conversación por inferencia

Cada envío de chat, incluyendo voz transcrita, preguntas sugeridas y respuestas escritas a los juegos, se procesa por inferencia. Abrir un gráfico, leer la leyenda y tocar directamente una opción de juego siguen siendo operaciones locales. El navegador conserva el borrador y permite reintentar si falla el servicio.

Con ambas claves, `GET /api/assistant` devuelve `available: true` y `jev: true`. Jev recibe solo la pregunta actual y el tema por DigitalOcean. Su estimación se envía como una señal opcional a DeepSeek. DeepSeek interpreta el idioma, el contexto y la intención, y decide si debe responder sobre la figura, pedir una aclaración o recordar el límite temático. Los turnos ajenos al tema también consumen cupo. Una negativa del modelo no dispara acciones.

`POST /api/assistant` recibe `message` (hasta 600 caracteres), `lang` (idioma de referencia), `topic` (home, hypercube, dimension, magic u observatory), `history` (hasta seis mensajes de 900 caracteres), `activity` (hasta 600 caracteres), `featureId` y `scene` opcionales. El servidor separa la referencia verificada de los datos aportados por el navegador y conserva como máximo 2.500 bytes de campos permitidos de la escena. Los mensajes se tratan como datos y el servidor no persiste la conversación.

La salida está limitada a 450 tokens y el cuerpo enviado a DeepSeek a 24 KiB. Si hace falta, se quitan primero los turnos antiguos. El navegador muestra la respuesta como texto. El servidor solo admite referencias y acciones conocidas para cada página y valida los parámetros de las acciones. El modelo elige la opción de un juego a partir de una respuesta escrita y el juego calcula si es correcta. Una respuesta inválida o la falta de conexión produce un error visible.

## Conversar en el observatorio

El tema de página `observatory` acepta un `featureId` opcional del catálogo de 27 figuras. El servidor selecciona la ficha bilingüe de `constellation-guide.mjs` y consulta la copia de `data/discoveries.json` para identificar los valores, ejes y filas de la figura. La copia del catálogo debe pertenecer a la misma versión del sitio. El navegador envía la vista, el número elegido y la pregunta actual. Las únicas acciones admisibles para este tema se declaran en `assistant-content.mjs` y se aplican en `observatory.js`. El asistente puede cambiar de vista o seleccionar otro punto sin salir de la figura.

Los módulos `server/scene-cubes.mjs` y `server/scene-figures.mjs` aportan ejemplos bilingües comprobables para las 27 figuras. DeepSeek recibe solo el ejemplo de la constelación activa, junto con el punto elegido, el anterior si corresponde y los datos calculados para esa vista.

## Buzón de ideas

`POST /api/research-ideas` recibe `idea` (12–500 caracteres), `lang` y `topic`. Devuelve `201 {"ok":true}` cuando guarda el texto en `research-ideas.jsonl`, con su fecha UTC, idioma y sección. El archivo queda en el directorio de estado con permisos `0600` y se consulta en el servidor. El buzón funciona sin clave de DeepSeek y solo guarda los campos indicados. Configurá `access_log off` en la ubicación del buzón para evitar registrar la IP en Nginx.

## Instalación con systemd

Creá un usuario de sistema `whynot` con su grupo homónimo y sin acceso interactivo. Instalá Node.js 22 en `/usr/bin/node` o ajustá `ExecStart` a la ruta de tu instalación. Copiá los módulos del servidor a `/opt/whynot`, fuera de la raíz de Nginx.

```bash
sudo install -d -m 0755 /opt/whynot/server /opt/whynot/data
sudo install -m 0644 data/discoveries.json /opt/whynot/data/
sudo install -m 0644 assistant-content.mjs constellation-guide.mjs gematria.js /opt/whynot/
sudo install -m 0644 server/assistant.mjs server/assistant-state.mjs /opt/whynot/server/
sudo install -m 0644 server/scene-cubes.mjs server/scene-figures.mjs /opt/whynot/server/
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
