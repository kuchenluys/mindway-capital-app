---
name: publicar-redes
description: Prepara, sube o programa un video o carrusel en las redes de Luis (YouTube, Instagram, TikTok, Facebook) con título, descripción y hashtags, en la cuenta correcta y sin duplicar. Úsalo cuando diga "súbelo", "publícalo", "prográmalo", "también en Instagram", "dame título, descripción y hashtags" o "¿cuáles ya se subieron?". No crea ni edita el video.
---

# Publicar o programar en redes

Responde en **español**, corto: qué hiciste, qué falta y una sola pregunta si hace falta.

## Regla principal

**No subas, programes ni publiques nada sin un "sí" de Luis** a este conjunto exacto: video + cuentas + texto + fecha y hora.
- Pedir un texto ("dame título y hashtags") **no** es permiso para publicar.
- Si su mensaje ya trae los cuatro datos y la orden ("publícalo"), eso **es** el sí. No lo preguntes otra vez.
- Si después cambia algo de los cuatro, muestra el cambio y pide un sí nuevo.

## Pasos

### 1. Junta los datos
Necesitas: archivo del video, cuentas, texto, fecha y hora.
- Lee `references/cuentas.md` para saber qué cuenta es cada marca. **Si ese archivo no existe, pregunta la cuenta exacta. No la adivines.**
- Busca antes de preguntar: carpeta del video, `PUBLICAR.md`, tablero o calendario del proyecto.
- Si falta algo que solo Luis sabe, haz **una** pregunta con todo lo que falta.

### 2. Revisa el video
```
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height -of default=nw=1 "VIDEO"
ffmpeg -hide_banner -i "VIDEO" -af volumedetect -vn -f null -
```
Comprueba: es la versión final aprobada, es vertical (1080x1920) si es short o reel, y existe una línea `codec_type=audio`.
Si no hay audio o `max_volume` es menor de -40 dB, **PARA** y dile que está mudo.

### 3. Busca duplicados
Abre el perfil de **cada** cuenta: publicados **y** programados. Si el video ya está, no lo subas ahí; dilo con el enlace.

### 4. Escribe el texto (uno por plataforma)
Si Luis dio el texto, úsalo **tal cual**. Si no:

| Parte | Regla |
|---|---|
| Título (YouTube) | Gancho claro, máximo 100 caracteres; lo importante en los primeros 40 |
| Descripción | Primera línea = gancho. Después 1 a 3 frases y una pregunta o llamada a la acción |
| Hashtags | 3 a 5, del tema. Mira los obligatorios de cada marca en `cuentas.md` |
| Trading | Agrega "Contenido educativo, no es consejo financiero". Nunca prometas ganancias |

No inventes datos ni historias de la vida de Luis.

### 5. Muestra el resumen y PARA
```
Video: [archivo] ([duración])
Cuentas: [plataforma @cuenta], [plataforma @cuenta]
Cuándo: [día y hora, hora de México]
Título: …
Descripción y hashtags: …
¿Lo publico así?
```
Salta este paso solo si ya tienes el sí de la regla principal.

### 6. Publica con la primera herramienta que esté disponible

| Destino | 1.ª opción | 2.ª opción |
|---|---|---|
| Instagram | Zernio | Instagram web en Chrome (publica ya; **no programa**) |
| YouTube | vidIQ, si el canal está conectado ahí | YouTube Studio en Chrome |
| TikTok | TikTok Studio en Chrome | Archivo y texto para su teléfono |
| Facebook | Meta Business Suite en Chrome | Archivo y texto para su teléfono |

**En todas:** antes de subir, lee en pantalla (o en la lista de cuentas de la herramienta) el nombre de la cuenta activa. Si no es la correcta, no publiques ahí: cambia de cuenta si ya está en el selector; si pide iniciar sesión, avísale.

- **Zernio:** `list_accounts` → `create_media_upload` → sube el archivo con PUT a la dirección que devuelve → `complete_media_upload` → `create_post` con el texto y la hora. Si van dos Instagram, pon el texto propio de cada cuenta.
- **vidIQ:** `vidiq_user_channels` para confirmar el canal, y `vidiq_video_upload`. Si dice que se acabó el límite diario, usa YouTube Studio.
- **YouTube Studio:** Crear → Subir video → título y descripción → "No es contenido para niños" → Programar. Elige la hora **de la lista**, no la escribas. Si el texto largo se corta, escríbelo por partes y reléelo.
- **Instagram web:** Crear → Publicación → archivo → formato 9:16 → portada → texto → activa "Etiqueta de IA" si se hizo con IA → deja apagado compartir en Facebook, salvo que lo pida → Compartir.
- **Si el archivo pesa más de 10 MB en Chrome**, haz una copia ligera; no toques el original:
```
ffmpeg -i "VIDEO" -c:v libx264 -crf 27 -preset slow -c:a aac -b:a 128k -movflags +faststart "VIDEO_ligero.mp4"
```

### 7. Si falla
1. Revisa primero en el perfil si sí se publicó. **Nunca pulses Compartir otra vez sin revisar.**
2. Si no se publicó, reintenta **una** vez.
3. Si vuelve a fallar, prueba la 2.ª opción de la tabla. Si tampoco, dale el archivo ligero y el texto para subirlo desde el teléfono.

### 8. Comprueba y reporta
Abre cada publicación (o la lista de programados) y confirma cuenta, texto y hora. Actualiza el tablero o calendario si el proyecto tiene uno. Termina con esta tabla:

| Plataforma | Cuenta | Estado | Enlace u hora |
|---|---|---|---|
| Instagram | @… | Publicado / Programado / **Falta** | … |

Di "publicado" solo si lo viste publicado. Si se programó una tarea que usa Chrome, avísale que la computadora, Claude y Chrome deben estar abiertos a esa hora.

## Correcciones que Luis ya hizo

| Pasó esto | Haz esto |
|---|---|
| Se preparó para la marca equivocada | Confirma marca **y** cuenta antes de escribir el texto |
| Se subió a una red y faltó otra | Nombra todas las redes de esa marca y di cuáles faltan |
| "Puedes programarlo tú" | Hazlo tú. No le des instrucciones si tienes la herramienta |
| "Ya has subido por medio de Chrome" | No digas "no se puede" sin probar la 2.ª opción |
| "Descárgalo. Ya te había confirmado" | No pidas permiso dos veces para lo mismo |
| No recuerda qué ya se subió | Revisa los perfiles y contesta con la tabla |
| Un short quedó programado dos veces | El paso 3 es obligatorio, también en los programados |
| "Saturas mucho" | Reporte corto, sin explicar el proceso |

## Nunca
- Escribir contraseñas, aceptar términos, desconectar cuentas o cambiar ajustes de la cuenta.
- Mezclar marcas.
- Borrar una publicación sin que lo pida.
- Pagar un plan o gastar créditos sin decir antes cuánto cuesta y recibir un sí.

## Lista final
- [ ] Tuve un sí para este video, estas cuentas, este texto y esta hora
- [ ] El video tiene audio y es la versión final
- [ ] Vi el nombre de la cuenta antes de subir
- [ ] No quedó duplicado
- [ ] Comprobé cada red y entregué la tabla
