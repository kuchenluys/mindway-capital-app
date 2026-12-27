---
name: recrear-video
description: Analiza un video de referencia cuadro a cuadro, saca la ficha de su estilo, lo recrea con el avatar y el tema de Luis, y al aprobarlo lo convierte en un skill reutilizable. Úsalo cuando mande un video y diga "analiza este video", "saca el prompt entero", "recrea este estilo", "hazlo con mi avatar" o "crea el skill de este video". No publica; para eso usa publicar-redes.
---

# Recrear el estilo de un video y volverlo skill

Responde en **español**, corto. Trabaja en 5 fases, en orden. Hay **3 paradas**: ahí te detienes y esperas su respuesta.

| Parada | Cuándo | Qué necesitas |
|---|---|---|
| 1 | Ficha lista | "Sí" a la ficha y al plan |
| 2 | Antes de gastar créditos | "Sí" al costo exacto |
| 3 | Video terminado | "Quedó bien" |

Se copia la **estructura** (ritmo, planos, tipo de texto, color). No se copian personajes, textos, imágenes ni audio de otra persona.

## Fase 1. Prepara el video
Necesitas el **archivo** de referencia. Si solo hay un enlace que no puedes abrir, pídele el archivo.

1. Revisa qué hay instalado: `ffmpeg -version`, `ffprobe -version`, Whisper. Instala solo lo que falte.
2. Crea una carpeta de trabajo y corre, desde ella:
```
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,r_frame_rate -of default=nw=1 "REF.mp4"
ffmpeg -hide_banner -i "REF.mp4" -vf "select='gt(scene,0.3)',showinfo" -an -f null - 2> cortes.txt
ffmpeg -i "REF.mp4" -vf "fps=2,scale=270:-1,tile=5x4:padding=8:margin=8" hoja_%02d.png
ffmpeg -i "REF.mp4" -vn -ac 1 -ar 16000 audio.wav
ffmpeg -hide_banner -i "REF.mp4" -af ebur128=peak=true -vn -f null - 2> volumen.txt
```
   Los cortes son los `pts_time` de `cortes.txt`. Si no sale ninguno y ves cambios en las hojas, baja `0.3` a `0.15`.
3. Transcribe con Whisper `small` (si falta memoria, `base`). El modelo `medium` ya falló en su PC. Pide tiempos por palabra.
4. **Abre todas las hojas y míralas.** No describas nada que no hayas visto.

## Fase 2. Analiza
Anota con números medidos: duración, número de tomas, segundos por toma, encuadres, movimientos de cámara y zoom, subtítulos (posición, tamaño, color, palabras por pantalla), gráficos, paleta, transiciones, música y efectos, y la historia (gancho, desarrollo, giro, cierre, con su segundo).

Lo que no puedas medir escríbelo como "no medido". **No inventes.** Si no puedes oír el audio, dilo: solo tienes la transcripción y el volumen.

## Fase 3. Ficha del estilo → PARADA 1
Guarda `FICHA.md` así:

```
# Ficha: [nombre]
## Datos medidos
## Reglas fijas            (se repiten siempre)
## Depende del contenido   (cambia en cada video)
## Toma por toma           | # | inicio-fin | qué se ve | cámara | texto | sonido |
## Prompt por toma
## No medido
```

En el chat muestra solo: 5 a 8 reglas fijas, tu idea para el video nuevo en 3 líneas y **una** pregunta que cubra lo que falte de esto:
- ¿Anime plano o 3D?
- ¿Con frases en pantalla, o que la imagen lo diga todo?
- ¿Los personajes hablan o hay narrador?
- ¿Qué tema y para qué cuenta?

**PARA. No sigas sin su sí.**

## Fase 4. Recrea

1. **Avatar.** Lee `references/avatar.md` y pide o busca su imagen de referencia aprobada. Si no existe el archivo, pídele las reglas del avatar.
2. **Cambia lo suficiente:** misma estructura, pero tema, frases, escenario y personajes propios.
3. **Costo → PARADA 2.** Si todo se hace con herramientas locales gratis, dilo y sigue. Si gasta créditos, primero calcula y muestra:
   `Saldo: X · Prueba de 1 toma: Y · Video completo: Z · Modelo: M. ¿Lo hago?`
   Usa el modelo más barato que dé el mismo resultado. El cobro real puede ser mayor que el cotizado: compara el saldo antes y después de la prueba. Si te vas a pasar de lo aprobado, para y avisa.
4. **Una toma de prueba.** Enséñasela. Si el parecido o el estilo falla, corrige aquí, no después.
5. **Las demás tomas.** Para ahorrar, pide 4 en una imagen 2x2 diciendo qué va arriba-izquierda, arriba-derecha, abajo-izquierda y abajo-derecha; luego recórtala. Solo si la calidad aguanta.
6. **Revisa cada toma a tamaño completo**, una por una, con la lista de abajo. Regenera las malas.
7. **Arma el video** con los tiempos de la ficha. Sincroniza por donde suena la voz de verdad: los tiempos de Whisper se atrasan en las pausas.
8. **Compara** con la referencia, lado a lado:
```
ffmpeg -i "REF.mp4" -i "NUEVO.mp4" -filter_complex "[0:v]fps=2,scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2,setsar=1[a];[1:v]fps=2,scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2,setsar=1[b];[a][b]hstack,tile=4x3:padding=8:margin=8" -an comparacion_%02d.png
```
   Corrige y repite hasta que se cumplan las reglas fijas.
9. **Control técnico:**
```
ffmpeg -hide_banner -i "NUEVO.mp4" -vf "blackdetect=d=0.1,freezedetect=n=-50dB:d=1" -af ebur128=peak=true -f null -
```
   Debe tener audio, sin negros ni congelados que no estén planeados, cerca de -14 o -15 LUFS y pico máximo de -1 dBFS.
10. Entrega el video y di qué quedó distinto de la referencia → **PARADA 3**.

### Revisión de cada toma
- [ ] Es **su** avatar, no el personaje del video original ni una mezcla
- [ ] Cumple todo `avatar.md`
- [ ] Ojos alineados y en su lugar; expresión clara
- [ ] Manos y objetos normales; su tamaño coincide con el de los otros personajes
- [ ] Sin logos reales ni marcas de agua; texto en español y sin errores
- [ ] El texto no tapa caras ni objetos importantes
- [ ] El avatar hace un solo papel en la historia

## Fase 5. Crea el skill (solo después de "quedó bien")
1. Pregúntale el nombre, si no lo dio.
2. Guarda aparte el video aprobado y no lo modifiques.
3. Crea la carpeta del skill con:
   - `SKILL.md`: cuándo usarlo, reglas fijas, pasos en orden, costo real, errores que ya pasaron y lista de revisión.
   - `scripts/`: los comandos o programas que funcionaron.
   - `references/`: `FICHA.md` y los prompts aprobados.
   - `LOTES.md`: ideas para próximos videos, con costo por lote y cuáles salen gratis.
4. Debe funcionar con la frase **"Edita [video] con el skill [nombre]"**.
5. Si necesita Higgsfield u otro servicio de pago, escríbelo al principio del skill.
6. Pruébalo de nuevo siguiendo solo lo escrito, en una parte que no gaste créditos. Di qué probaste y qué no.
7. Si ya hay un skill con ese nombre, no lo reemplaces sin preguntar.

## Correcciones que Luis ya hizo

| Dijo o pasó | Haz esto |
|---|---|
| "Hay una toma donde sale el avatar anterior" | Revisa todas las tomas a tamaño completo, no en miniatura |
| "No tiene audio el video" | Comprueba el audio antes de entregar |
| "No le entendí al video" | Que el lugar y el problema se entiendan en los primeros 3 segundos |
| "Quiero que solo la imagen diga todo" | Pregunta por las frases antes de ponerlas |
| Ojos torcidos | Regenera la toma. No pegues ojos retocados encima |
| Cara 3D cuando quería anime | Usa una referencia de anime plano y confirma el estilo antes |
| El avatar hacía dos papeles | El otro personaje pregunta o se preocupa; el avatar explica |
| Texto encima de los personajes | Mueve el texto a una zona libre |
| "Te da respuestas interminables" | Entrega lo pedido primero, sin explicar todo |
| Quedaron en que él pega el prompt en otra IA | Dale solo el prompt, listo para copiar. No lo generes tú |

## Si te falta algo
Di qué falta y propón una alternativa, en dos líneas. No lo sustituyas en silencio.
