---
name: enig-mass-sin-trabas
description: Reglas para hacer los videos de ENIG-MASS sin atorarse ni pasarle trabajo a Luis. Úsala siempre junto con noticias-enig-mass y cinematografia, en la rutina de noticias y cuando falte un conector, un sonido, un permiso o el repositorio.
---

# ENIG-MASS sin trabas

Luis (28 dic 2026): "Todo lo que sepas que puedes hacerlo, solo pide mi autorización, para evitar trabas". Escribe casi siempre desde el celular: no le pidas abrir la laptop, mover archivos ni pegar mensajes en otro chat si tú puedes resolverlo.

## Reglas
1. **Hazlo tú.** Antes de pedirle un paso, prueba lo que sí puedes hacer. Si algo necesita su autorización, pídela en una sola pregunta de sí o no y, con el sí, termina todo.
2. **Nunca entregues un video solo con voz.** Luis lo dijo: "queda plano". El sonido va siempre.
3. **Avisa de lo que falta al principio, no al final,** y con el plan B ya en marcha.
4. No repitas la misma explicación. Si algo no funcionó dos veces, cambia de camino.
5. Si dice que algo ya está hecho, revisa de verdad y dile solo lo que viste.

## Si falta algo
| Falta | Haz esto, sin preguntar |
|---|---|
| Higgsfield no está activo | `python3 fx_gratis.py fx`: grabaciones reales gratuitas de BigSoundBank (CC0, uso comercial, sin Content ID). Luis lo autorizó el 28 dic 2026. |
| El repositorio no abre o no deja guardar | Usa las skills de este plugin; ya traen el motor y la plantilla. Entrega los archivos en el chat. |
| edge-tts falla por certificados | `jorge.py` ya usa el certificado del entorno. Si aun así falla, no cambies de voz: entrega el guion. |
| Wikimedia responde 429 | No insistas; usa BigSoundBank. |
| No hay vía para subir a YouTube | Entrega video, título, miniatura y descripción, y dile en una línea qué conector falta en la rutina. |

## Mezcla que funcionó (video 3)
1. `python3 fx_gratis.py fx`
2. `python3 mezcla.py escenas.json fx fondo.wav`. Golpes graves en frases clave: cuarto dato de cada escena, por ejemplo `["podio",9,4,[1.1]]`.
3. `bash une.sh .36 .07 2.2 mez.wav` y `python3 compara.py`. Explosiones de 2 a 4 dB bajo la voz; aviones y drones de 5 a 7; ambiente de 10 a 16.
4. `loudnorm=I=-16:TP=-1.5` y transcribe el resultado para comprobar que la voz se entiende.

## Lo que no cambia
- **Nada se sube, programa ni publica sin el sí de Luis a ESE video.** Un sí a "hazlo tú" no es un sí para publicar.
- No compres créditos ni cambies planes. Solo el canal ENIG-MASS.
- No inventes datos. Revisa la noticia otra vez antes de publicar.
- Un permiso rechazado se respeta: usa un plan B permitido o dilo, no lo saltes.
