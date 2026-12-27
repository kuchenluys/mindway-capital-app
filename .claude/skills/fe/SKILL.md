---
name: fe
description: Crea un video vertical corto (Reels/TikTok/Shorts, 18 s) que cuenta una historia personal o testimonio en estilo anime con pantalla partida — un lado oscuro y otro con luz, separados por una línea brillante, una sombra que se vuelve ceniza, un abrazo y un final sereno, sin frases, con música y efectos. Úsalo cuando el usuario diga "edita este video con el skill FE", "otro video como el de mi historia", "un antes y después de mi año" o quiera contar una pérdida, un cambio o su fe en este estilo.
---

# FE (antes | después)

Responde siempre en **español**, corto y paso a paso. Suele tratar temas delicados: con calidez, sin dramatizar de más.

**El repositorio es público.** Nunca guardes aquí fotos, retratos, música, guiones ni datos personales de una historia. Todo eso va en el scratchpad y se entrega al usuario en un ZIP.

## Estructura (18,27 s, 1080x1920, 30 fps, 548 fotogramas)

| Tiempo (s) | Plano | Movimiento |
|---|---|---|
| 0 – 1,2 | Primer plano: el protagonista en el lado oscuro | Golpe en 0,53 y barrido hacia la sombra |
| 1,2 – 2,7 | Se descubren los dos mundos | Zoom hacia afuera de ~3x en 0,4 s, golpe en 1,70, luego quieto. Rótulos en 1,83 |
| 2,7 – 4,2 | La mano cruza la línea de luz | Acercamiento lento, contacto en 3,18, impacto en 3,63 |
| 4,2 – 5,7 | Plano general: llegan más sombras y no cruzan | Pulsos en 4,55 / 4,95 / 5,35 |
| 5,7 – 7,2 | Onda circular desde la línea; la sombra se hace ceniza | Onda en 6,25 |
| 7,2 – 10,2 | El abrazo, plano medio | Acercamiento lento, respiración |
| 10,2 – 18,27 | Plano general final; el ser querido aparece en el cielo | Aparece entre 10,7 y 12,2, rótulos fuera en 13,6, fundido a negro desde 17,3 |

Reglas de estilo:
- Cortes secos, sin fundidos entre planos. Línea de luz siempre en el centro (x = 540).
- Solo dos rótulos cortos (por ejemplo, dos años), Inter Black Italic 96 px, blanco. **Sin frases** salvo que las pidan: la imagen lo dice todo.
- Oscuro: negro, rojo y lluvia. Luz: durazno, dorado y azul claro. Partículas en ambos lados.
- Sonido: tensión grave y lluvia → golpe → piano solo que empieza en el abrazo (7,2) → cuerdas cuando aparece el ser querido (10,5) → final suave. Unos -14,5 LUFS.

## Pasos

1. **Historia.** Pregunta qué vivió, quién aparece y qué significa cada símbolo. Escribe el guion con los tiempos de la tabla y espera su aprobación.
2. **Imágenes.** Hacen falta: escena partida 1, abrazo, escena partida final sin el ser querido, y su retrato. Mismo trazo anime en todas.
   - Usa el avatar o las fotos que dé el usuario. **Pide permiso antes de subir una cara a un servicio nuevo**, diciendo cuál y cuánto cuesta.
   - Para el retrato de un ser querido: muestra 2 opciones junto a la foto, conserva edad y rasgos, y no sigas hasta que diga que es esa persona.
3. **Animar.** Elige según lo que pida:
   - **Con código (gratis):** los scripts de abajo. Movimiento sutil sobre imágenes fijas.
   - **Con Higgsfield (más movimiento):** ver la sección siguiente.
4. **Música y efectos.** `efectos.py` crea los efectos. La música, con ElevenLabs Music (19 s, instrumental) u otra que tenga el usuario. Avisa de que los planes gratis suelen limitar el uso comercial.
5. **Revisar.** Hoja de fotogramas, 548 fotogramas, volumen y silencios. No puedes escuchar: dilo y pide que lo escuche.
6. **Entregar** el video y un ZIP con el material.
7. **Publicar** solo si lo autoriza, con el texto y la hora aprobados. Hashtags: siempre `#Mindset` y `#Espiritualidad`, máximo 5 en total. Activa la etiqueta de IA.

## Dónde hace falta Higgsfield

Solo para que los personajes **se muevan de verdad** (caer de rodillas, extender el brazo, abrazar, caminar). Zoom, rótulos, partículas, onda, retrato en el cielo, montaje y sonido se hacen con código, sin créditos.

- Usa el modelo más barato que dé el mismo resultado. Consulta el precio con `estimate_video_cost` antes de generar y pide permiso con la cifra; los precios cambian.
- Referencia medida en diciembre de 2026 para 15 s a 720p: `seedance_2_6_flash` 22,5 créditos, `seedance_2_0_mini` 15.
- Genera el cielo final **vacío** y pon encima el retrato aprobado con código, para que su cara no cambie.
- Los rótulos también se ponen después: pide el video sin texto.

## Scripts (`scripts/`)

Python con `numpy`, `opencv-python-headless` y `pillow`, más `ffmpeg` y las fuentes Inter en `/usr/share/fonts/opentype/inter/`. Copia los scripts al scratchpad y ejecútalos **desde la carpeta que contiene las imágenes**.

| Script | Entrada | Salida |
|---|---|---|
| `integrar-retrato.py` | `retrato.png` (720x1280), `final-fondo.npy` | `retrato.npy`, `retrato-mascara.npy`, `retrato-prueba.jpg` |
| `animar.py t 0.5 2 8` | `escena-1.jpg` y `abrazo.png` (9:16), más los `.npy` | `sheet.jpg` de prueba |
| `animar.py 0 137` | igual | `part000.mp4` (fotogramas 0 a 136) |
| `efectos.py` | – | `fx.wav` |
| `mezclar.py` | `fx.wav`, `musica-a.mp3`, `musica-b.mp3` | `mezcla-1.wav`, `mezcla-2.wav` |

- `final-fondo.npy` es la escena final a 1080x1920 como arreglo BGR `uint8`.
- **Las coordenadas están ajustadas a las imágenes del primer video** (ojos de la sombra, mano, cabezas, retrato). Con imágenes nuevas hay que volver a ubicarlas en `animar.py` e `integrar-retrato.py`, y los cortes de la música en `mezclar.py`.
- Renderiza en 4 tramos en paralelo, uno por carpeta o con rangos distintos, y únelos con `ffmpeg -f concat -c copy`.
