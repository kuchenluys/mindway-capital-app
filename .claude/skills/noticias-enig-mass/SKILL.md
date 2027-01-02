---
name: noticias-enig-mass
description: Crea, sube y programa videos largos de noticias mundiales impactantes para el canal de YouTube ENIG-MASS de Luis (programa "Lo Confirmado"), con seguimiento de Cuba por ahora. Úsalo siempre que Luis escriba algo de ENIG-MASS, Cuba, noticias, videos o sonidos, "Lo Confirmado", "súbelo al canal de noticias" "crea el siguiente video de enigmas" o "CamGen, genera el video de enigmas", sin que lo repita, y al correr la tarea programada de noticias.
---

# Noticias para ENIG-MASS

Responde en **español**, corto. Luis se satura con mucho texto: di qué hiciste, qué falta y una sola pregunta.

## Acuerdos con Luis (28 dic 2026)
- **"Crea el siguiente video de enigmas"** o **"CamGen, genera el video de enigmas"** (CamGen es la unidad de IA de Mindway; aquí la frase va dirigida a ti), en este chat o en uno nuevo, significa hacer todo sin más explicaciones: ver el historial y lo último del canal, investigar qué cambió, guion, voz de Jorge, escenas, sonido, miniatura, descripción y revisión. Entrégaselo y pregunta: "¿Lo subo a ENIG-MASS?".
- La tarea automática de cada 3 horas ("Noticias ENIG-MASS") está **activa** desde el 2 ene 2027, a petición suya. Crea el video solo si hay algo nuevo y siempre pide su sí antes de subir. Si pide pausarla, apágala; no la borres.
- **Sonido:** usa siempre grabaciones profesionales de Higgsfield (`search_sound_effects` y `download_sound_effect`) en los momentos clave: explosiones, jets, reja y golpes graves. También cuando no haya créditos, porque esas descargas no gastaron el 28 dic 2026; compara el saldo antes y después. Completa lo demás, o todo si Higgsfield falla, con `fx_gratis.py`. No generes efectos ni música con créditos sin su sí al costo.
- Después de subir un video, anótalo en el historial de abajo y guarda el cambio.
- Haz tú todo lo que puedas y pídele solo el sí. Usa también `enig-mass-sin-trabas` y `cinematografia`.
- **Nunca le entregues un video sin sonido:** voz y efectos. La primera versión del video 3 iba solo con voz y le pareció plana.
- **Ningún video se sube, programa ni publica sin su sí a ese video.**
- No gastes créditos de Higgsfield ni de otro servicio sin que apruebe el costo.
- "António Guterres" se dice así; Luis lo confirmó.

## Datos fijos (no volver a preguntar)
- Canal: **ENIG-MASS**, `@ENIG-MASS` (doble S), ID `UCKD5BrF5oYOjvnPNdtnsOMQ`. No es `@ENIG-MAS`, ni Kuchenluis, ni ENAGENA-2.
- Programa: "Lo Confirmado". Formato: horizontal 1920x1080, unos 5 minutos, voz de IA en español.
- Voz: **Jorge**, `es-MX-JorgeNeural` con edge-tts (gratis; ver OpenMontage en la skill `cinematografia`). Voz anterior: Diego, ElevenLabs `dF1Qg3iMRirscWEMtEKb`.
- Colores: fondo `#0d1b2a`, amarillo `#ffb703`, blanco `#f6f4ee`. Letra Inter.
- PC de Luis: `kuchen10`. Archivos listos en `C:\Users\dared\Videos\ENIG-MASS\`. Zona horaria: centro de México (GMT-6).
- Tema: noticias mundiales impactantes; por ahora, seguimiento de Cuba.

## Reglas editoriales
- Cada dato con su fuente ("según NBC"). Separa: confirmado, se afirma, no se sabe.
- **Busca siempre el dato que contradiga tu enfoque** antes de grabar, e inclúyelo (en el video 4 fue el reporte de Axios sobre 300 drones).
- No des víctimas ni daños sin confirmar. No copies artículos.
- Nada de imágenes realistas hechas con IA de ataques o personas reales. Usa las escenas cinematográficas hechas con código, mapas, texto y gráficos.
- Toda ilustración lleva su aviso en pantalla (`cine()` ya lo pone; no lo quites ni lo hagas más chico: las escenas se ven muy reales) y va con la etiqueta que toque. Dibujar algo no lo confirma: si los drones solo se afirman, pon "Se afirma".
- Título y miniatura con gancho fuerte, pero que el video lo cumpla. Título de 100 caracteres máximo.
- Di la fecha de la información. Vuelve a revisar la noticia justo antes de publicar.

**Lleva cada video lo más lejos posible** (regla de Luis, detallada en la skill `cinematografia`): critícalo y mejóralo tú solo antes de entregarlo, sin gastar créditos de más ni exagerar los hechos.

## Pasos
1. **Investiga** en varias fuentes y revisa qué cambió desde el último video (`plantilla/guion.txt` es el video 1 y `plantilla/video-3.html` el 3 y `plantilla/video-4.html` el 4; los dos primeros del 28 dic 2026).
2. **Escribe** título, texto de miniatura y guion. Un video de 5 minutos son unos 5,200 caracteres. Para un Short, sigue "Short vertical" de la skill `cinematografia`.
3. **Voz:** una grabación por parte del guion; guarda `voz-1.mp3`, `voz-2.mp3`... Con Jorge: textos en `partes/1.txt`, `partes/2.txt`...; `python3 graba.py 1` graba una parte y `python3 tiempos.py` crea `tiempos.json` con los tiempos exactos (ajusta el número de partes en el `range`). Así no hace falta `align.py`. `python3 srt.py` crea los subtítulos.
4. **Video:** copia a una misma carpeta de trabajo `plantilla/` y el `motor/` de la skill `cinematografia` (ahí están las escenas, los mapas y el sonido; léela). Cambia `guion.txt`, las frases de `marks` y el número de partes en `align.py`, y las escenas de `video.html`.
   - `python3 align.py` crea `tiempos.json`.
   - **Todo el video va en estilo cinematográfico** (Luis, 28 dic 2026: "todo lo de la noticia represéntalo así"). Escenas 3D hechas con código en `cine.js`; cambia de escena o de cámara cada 4 a 7 segundos. `:2` y `:3` son otras cámaras:
     `explosion` `explosion:2` · `jets` `:2` `:3` · `drones` `:2` `:3` · `radar` `:2` · `apagon` · `mapa` `:2` (Cuba) · `planeta` `:2` (satélite) · `barco` `:2` · `refineria` `:2` · `calle` `:2` (La Habana con lluvia) · `capitolio` `:2` (gobierno) · `banderas` `:2` (EE. UU. y Cuba) · `podio` `:2` (declaraciones, sin personas) · `reja` `:2` (sede oficial que cierra) · `onu` `:2` (sala de consejo vacía).
     En `video.html`: `[31, cine('drones:2')+tag('a',31)+`<div class=franja><div class=l data-a=31>Drones de ataque</div></div>`]`. Para poner cifras o mucho texto encima: `cine('mapa',1)` oscurece el fondo.
     Si la noticia necesita otra cosa, agrega una escena a `E` en `cine.js` con el mismo estilo (sin `Math.random()`) y revísala: `node cine-render.js foto ESCENA SEGUNDO DURACION x.jpg`.
   - Instala `npm i three@0.170` en la carpeta de trabajo.
   - `node render.js cine` calcula las escenas (unos 2 a 3 cuadros por segundo: un video de 5 minutos tarda cerca de una hora). Córrelo en segundo plano; si se corta, repítelo y solo hace lo que falta.
   - Antes de calcular: `node render.js cine lista` muestra la duración de cada toma y avisa si alguna pasa de 8.5 segundos; divídela.
   - Voz unida y golpes graves: `python3 audio.py 3 12 31` (números de frase) crea `voz.wav` y `escenas-fx.json`; luego `python3 mezcla.py escenas-fx.json fx fondo.wav`.
   - `node render.js check` guarda una imagen por escena en `chk/`: míralas todas, critícalas y corrige antes de seguir.
   - Atajo: con `final.wav` listo, `bash arma.sh CUADROS` (segundos x 25) renderiza en 4 procesos, une y agrega el sonido en `video.mp4`. `oye.py` (en `motor/`) transcribe tramos del sonido y los compara con el guion.
   - `node render.js render INICIO FIN segN.mp4` (cuadros, 25 por segundo). Une los segmentos y la voz con ffmpeg (0.55 s de pausa entre partes).
   - **Sonido:** `python3 fx_gratis.py fx` baja grabaciones reales gratuitas (así se hizo el video 3), o usa las de Higgsfield que indica la skill `cinematografia` (nuevas para cada video). Corre `python3 mezcla.py escenas.json fx fondo.wav`. Mézclalo por debajo de la voz: `[fondo]volume=.55[f];[f][voz]sidechaincompress=threshold=.03:ratio=8:release=400[g];[voz2][g]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5` (usa `asplit` para sacar `voz` y `voz2`). La voz siempre tiene que entenderse.
   - `map.mjs` rehace `map.json` para otro país (necesita d3-geo, topojson-client y world-atlas).
   - `miniatura.js` hace la miniatura sobre una escena ya calculada (cambia la imagen y el texto) (1280x720, menos de 2 MB).
5. **Revisa** imágenes, audio y subtítulos, y vuelve a comprobar la noticia. Si un dato central no tiene dos fuentes confiables, no publiques: avisa.
6. **Con su sí, sube** (abajo) y da enlace, visibilidad y hora.

## Subir a YouTube
Usa lo primero que funcione. No le pidas pasos a Luis sin haberlo intentado antes.
1. `mcp__claude-in-chrome__*`, si la sesión lo tiene.
2. **Sesión en la nube con `kuchen10` conectado:** PowerShell con UIAutomation sobre su Chrome, que ya tiene la sesión de YouTube abierta. Así se subió el video 1.
3. vidIQ, solo si ENIG-MASS aparece en `vidiq_social_account_list`.

Con PowerShell:
- Abre una ventana nueva en `https://studio.youtube.com/channel/UCKD5BrF5oYOjvnPNdtnsOMQ/videos/upload?d=ud` y confirma que la cuenta diga ENIG-MASS.
- La primera lectura de la página puede salir vacía: espera unos segundos y lee otra vez.
- **El canal está en el perfil de Chrome "luis miguel" (`Profile 2`).** Los otros perfiles dan "No tienes permiso". Abre con `Start-Process chrome.exe -ArgumentList '"--profile-directory=Profile 2"','--new-window','URL'`. Conecta la carpeta `Videos` de `KUCHEN10`.
- Miniatura y subtítulos viajan en un MP4 pequeño (`extra-N.mp4`: carátula y pista `mov_text`); en la PC se sacan con ffmpeg. La descripción se escribe con `Write` en la PC.
- El campo de la descripción no muestra su texto con `ValuePattern`: léelo con `TextPattern`.
- Botones: `InvokePattern`. Opciones: `SelectionItemPattern.Select()`.
- Cuadro "Abrir" de Windows: campo de clase `Edit` con id `1148` (mensaje WM_SETTEXT) y botón id `1` (BM_CLICK).
- Título, descripción, fecha y hora: comprueba que Chrome esté al frente y el campo tenga el foco; luego Ctrl+A y pegar. Devuelve el portapapeles como estaba.
- Para llevar el video a su PC desde la nube: `vidiq_video_upload` con `localFile`, y luego `curl.exe` en la PC con el `videoUrl`; compara el hash.
- Después de elegir el archivo, espera hasta 30 segundos y lee otra vez antes de repetir: la página tarda en cambiar.
- Comprueba que quedó público pidiendo `https://www.youtube.com/oembed?format=json&url=...` sin cuenta.
- PowerShell no distingue mayúsculas: `$t` pisa a `$T`. Escribe `([char]243)` entre paréntesis dentro de listas de argumentos.
- Acentos en la descripción: lee el archivo como UTF-8.
- Los comandos con acentos, o que juntan abrir Chrome y leer la página, a veces se rechazan: escribe sin acentos (`Espa*`) y haz una sola cosa por comando.
- Subtítulos: `.../video/ID/edit` → botón `subtitles-editor-link` → Opciones → Subir archivo → Con sincronización → Continuar → elegir el `.srt` → Listo. Los automáticos de YouTube fallan en nombres propios.
- Programar desde la subida: tres veces "Siguiente", `second-container-expand-button`, fecha, hora, y botón "Programar". La hora trae un espacio especial: compárala con `\s`.
- Si el campo del cuadro "Abrir" no deja leer su valor, compruébalo con `Current.Name`.
- Si su PC rechaza un comando, no lo disfraces para que pase: dilo y busca otro camino permitido.
- No presiones Escape en el cuadro de subida.

Lista antes de guardar:
- [ ] Título y descripción con fuentes
- [ ] Hashtags al final de la descripción: `#Cuba #LaHabana #Noticias #Trump #EstadosUnidos #UltimaHora`, según el tema (los 3 primeros son los que más se ven)
- [ ] Miniatura
- [ ] No es para niños
- [ ] Uso de IA: Sí
- [ ] Subtítulos en español
- [ ] Visibilidad: programado, una hora después de subirlo o a la hora que Luis dijo

Para programar: `https://studio.youtube.com/video/ID/edit` → Visibilidad → Programar → fecha (`28 dic 2026`) y hora (`4:55 a.m.`) → Listo → Guardar. Comprueba que diga "Programado".

**Antes de subir CADA video, pide su sí** (regla nueva de Luis, 28 dic 2026; reemplaza el permiso permanente). Investiga, crea y arregla sin preguntar, pero no subas, programes ni publiques sin su sí a ese video en el chat. No compres créditos ni cambies planes.

## Historial
| # | Fecha | Título | Enlace |
|---|---|---|---|
| 1 | 28 dic 2026, 4:55 a.m. | Trump dice que lanzó 32 bombas sobre La Habana. ¿Y las pruebas? | https://youtu.be/la4BBwzT-L0 |
| 2 | 28 dic 2026, 11:51 a.m. (Short) | ¿Cuba iba a atacar a Estados Unidos? Esto respondió Trump #Shorts | https://youtube.com/shorts/fbSYG6JzbLo |
| 3 | 28 dic 2026, programado 3:25 p.m. | Cuba rompe con Estados Unidos: ¿quién miente, Trump o La Habana? | https://youtu.be/XD9FwHIGmoM |
| 4 | 29 dic 2026, 3:59 a.m. | Trump mostró los drones de Cuba. Uno parece un modelo de 195 dólares | https://youtu.be/AmIVSk5qu0o |
