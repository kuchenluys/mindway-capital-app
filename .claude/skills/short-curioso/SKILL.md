---
name: short-curioso
description: Crea un short de ciencia para el canal Curioso Animado, del tema al video listo para subir (tema, guion, voz, escena, control de calidad, miniatura y textos). Úsalo cuando Luis diga "hagamos un short de Curioso", "los 2 shorts de hoy", "dame un tema para Curioso", "sigue con Curioso Animado" o "ya están las voces". Para subirlo usa publicar-redes.
---

# Short de Curioso Animado

Responde en **español**, corto. **Un paso a la vez y una pregunta a la vez.**

Se trabaja en la carpeta del canal en la PC de Luis (la que tiene `oficina/` y `ESPANOL/`). Si no la encuentras, pregunta dónde está. No crees otra.

## Primero: ¿en qué paso va?
Lee `CLAUDE.md` del canal, `oficina/HOY.md` y `oficina/TABLERO.md`. Vuelve a leer el tablero antes de editarlo: otro chat pudo cambiarlo. Luego haz **solo** lo que toca:

| Estado en el tablero | Haz el paso |
|---|---|
| No hay tema | 1 |
| 1-TEMA ELEGIDO | 2 |
| 2-GUION LISTO, sin aprobar | Pide su sí al guion |
| 2-GUION APROBADO | 3 |
| 3-VOZ LISTA, o existe `voice/original.mp3` sin video final | 4 |
| 4-VIDEO LISTO | 6 |
| 5-LISTO PARA SUBIR | Usa `publicar-redes` |

Si `CLAUDE.md` del canal contradice este skill, gana el del canal; avísale.

## 1. Tema
1. Mira el tablero y su historial: no repitas tema, ni un objeto principal de los últimos 5 shorts.
2. Propón **3** temas "¿Qué pasaría si…?", con una línea de por qué engancha cada uno, y recomienda uno.
3. **PARA.** Cuando elija, crea `ESPANOL/<nombre>-short/` y pon `1-TEMA ELEGIDO`.

## 2. Guion
Escribe `SCRIPT.md` con estas reglas:

| Regla | Valor |
|---|---|
| Largo | 150 a 165 palabras; el video debe durar de 1:00 a 1:05 y **pasar de 60 segundos** |
| Primera línea | Gancho en segunda persona: "Si tú…", "Saltas y…" |
| Números | Con letras: "ocho mil millones" |
| Prohibido | "¿Sabías que…?" y frases con "¡…!" |
| Historia | Gancho → qué pasa primero → se pone peor → dato sorpresa → cierre corto que conecte con el inicio |
| Datos | Cada dato con su fuente (enlace). Si no lo confirmaste, márcalo **SIN CONFIRMAR** y no lo uses en la voz |

Después:
1. Cuenta las palabras con un comando, no a ojo.
2. **Evalúa el guion antes de generar la voz.** Usa `agents/evaluador.md` del skill `skill-udnia-2-0` si está instalado. Si no, revisa: ¿se entiende en 3 segundos?, ¿cada frase da una imagen?, ¿sobra algo?, ¿todo tiene fuente? Corrige.
3. Pon `2-GUION LISTO`, muéstrale el guion completo y **PARA**. Con su sí, pon `2-GUION APROBADO`.

## 3. Voz
1. Pregunta qué voz quiere, si no está decidido en `CLAUDE.md` o `HOY.md`. Opciones usadas: Google AI Studio, voz "Riko" (gratis, la genera él), o ElevenLabs (gasta créditos).
2. Si gasta créditos, di saldo y costo exacto, y **PARA** hasta tener su sí.
3. Si la genera él, dale solo esto: el texto listo para copiar, el nombre de la voz y dónde guardar el archivo: `ESPANOL/<nombre>-short/voice/original.mp3`.
4. Comprueba que el archivo existe y su duración. Pon `3-VOZ LISTA`.

## 4. Video
Usa los scripts que ya tiene el canal y el estilo de `shorts-animados-claude`. Lee su `SKILL.md` antes. No inventes otro proceso. Orden:

1. `preparar_voz.py` → limpia la voz y ajusta la duración.
2. `transcribe.py` → tiempos por palabra. Corrige las palabras mal oídas comparando con `SCRIPT.md`.
3. `palabras_stage.py` → subtítulos, **una palabra a la vez**.
4. `beats.py` y `build_scene.py` → la escena. Cada frase importante tiene su propia imagen o acción.
5. **Fotos fijas primero.** Revísalas todas antes de renderizar.
6. Render sin audio (`render.mjs`, unos 5 minutos).
7. `make_sound.py` → música y efectos.
8. `make_hook.py` y `make_final.py` → gancho y video final.

Si un script no existe o falla, lee el error, corrígelo y reintenta. Si sigue fallando dos veces, dile qué falla en una línea y propón la alternativa.

En las fotos fijas revisa:
- [ ] Nada flota encima de la cabeza de los personajes
- [ ] Los subtítulos no tapan caras ni el objeto principal
- [ ] No hay logos reales
- [ ] La imagen corresponde a lo que dice la voz en ese momento

## 5. Control de calidad
```
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height -of default=nw=1 "FINAL.mp4"
ffmpeg -hide_banner -i "FINAL.mp4" -vf "blackdetect=d=0.1,freezedetect=n=-50dB:d=1" -af ebur128=peak=true -f null -
ffmpeg -i "FINAL.mp4" -vf "fps=1,scale=216:-1,tile=6x4:padding=8:margin=8" qc_%02d.png
```
Todo debe cumplirse:
- [ ] 1080x1920, con audio
- [ ] Más de 60 y hasta 65 segundos
- [ ] Cerca de -15 LUFS
- [ ] Sin cuadros negros ni congelados
- [ ] Miraste las hojas `qc_`

Si algo falla, corrige y repite. Al pasar, pon `4-VIDEO LISTO` con duración y LUFS. Si no puedes oír el audio, díselo y pídele que lo escuche.

## 6. Miniatura y textos
1. Miniatura 1080x1920: 2 a 4 palabras grandes que **no repitan el título** y no tapen la cara.
2. `PUBLICAR.md`: título "¿Qué pasaría si…?", descripción, 3 a 5 hashtags (`#shorts #quepasariasi` + tema), texto de TikTok, fuentes y hora sugerida. Sin comentario fijado, salvo que lo pida.
3. Pon `5-LISTO PARA SUBIR`.
4. Entrega el video y la miniatura con: *"Listo: [título], [duración]. ¿Lo subo o cambio algo?"* **PARA.** Con su sí, usa `publicar-redes`.

## Al terminar cada paso
Actualiza el tablero y deja en `oficina/HOY.md` **un solo** siguiente paso. Mensaje para Luis:
```
Hecho: [una línea]
Te toca: [una sola cosa, o "nada"]
```

## Casos especiales
- **Dos shorts al día:** termina el paso de uno antes de pasar al otro. Si necesitas algo de Luis para los dos, júntalo en un solo mensaje.
- **Un video con pocas vistas:** no borres el viejo. Haz una versión mejorada con otro gancho y otra miniatura.
- **Créditos:** por defecto hay **cero** autorizados. Pregunta siempre.

## Correcciones que Luis ya hizo

| Dijo o pasó | Haz esto |
|---|---|
| "Quiero llevar un orden… si algo requiere de mí, que sea en orden" | Un paso y una pregunta a la vez; usa `HOY.md` |
| Se generó la voz antes de evaluar el guion | Evalúa primero, siempre |
| "Solo que busques una voz similar" | Si la voz de siempre no está, propón una gratis parecida |
| Cosas flotando sobre las cabezas | Revísalo en las fotos fijas |
| Un short se programó dos veces | Mira el tablero y los programados antes de subir |
| "Dame más simples tus indicaciones" | Máximo 3 pasos por mensaje |
| "Ya te había confirmado" | No pidas dos veces el mismo sí |
