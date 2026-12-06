---
name: promo-vertical
description: Genera videos promocionales y presentaciones animadas con el estilo DentalHug, en vertical (Reels/TikTok 1080x1920) u horizontal (presentación/YouTube 1920x1080) — titular serif en dos colores, ilustración, foto, viñetas, gráfica o comparación por escena, barra de progreso y voz en off sincronizada. Úsalo cuando el usuario pida "otro video como el de DentalHug", "un promo vertical", "una presentación en video", o comparta video/flyers/textos/datos para convertirlos en video animado.
---

# Videos promo y presentaciones (plantilla PromoVertical)

Responde y reporta siempre en **español**.

El proyecto vive en `dentalhug/` (Remotion). El diseño está fijo en
`dentalhug/src/PromoVertical/`; **un video nuevo es solo un archivo de datos** en
`dentalhug/src/videos/`. No toques la plantilla salvo que el usuario pida un cambio de estilo
que deba aplicarse a todos los videos.

## Pasos

1. **Preparar** (una vez por sesión): `cd dentalhug && npm install`.

2. **Reunir la información.** Fuentes posibles:
   - **Video de referencia** subido por el usuario:
     `scripts/analizar-referencia.sh "<ruta del video>" <nombre-en-minusculas>`.
     Copia el audio a `public/audio/<nombre>.m4a`, crea `out/analisis/<nombre>/hoja.png`
     (un fotograma cada 2 s) e imprime los `cuts`. Abre la hoja con Read para leer los textos.
     Los cuts detectan *cualquier* cambio de imagen: fusiona los que estén a menos de ~1 s o que
     solo cambien una foto de fondo sin cambiar el titular.
   - **Textos sueltos / flyers**: extrae titulares, precios, teléfonos, dirección, lista de servicios.
   - **Sin audio**: reparte ~3.5–4.5 s por escena (más para listas largas) y omite `audio`.

3. **Escribir el archivo de datos** `src/videos/<nombre>.ts` (copia `dentalhug-abril.ts` como modelo):
   - `id`: letras, números y guiones (es el nombre para renderizar).
   - `brand`: reutiliza `DENTALHUG` si es la misma marca; para otra marca crea un `Brand` nuevo con
     sus colores (`background`, `primary`, `secondary`, `accent`, `ink`, `muted`).
   - `cuts`: inicio de cada escena en segundos **más el final** → `cuts.length === scenes.length + 1`.
   - `scenes`: `eyebrow` (etiqueta pequeña), `line1` (línea oscura), `line2` (línea de color),
     y `art`. Mantén cada línea corta (≤ 18 caracteres) en MAYÚSCULAS, como el original.

   Tipos de `art` disponibles (ver `src/PromoVertical/types.ts`):

   | type | Para qué | Campos |
   |---|---|---|
   | `icon` | Ilustración simple | `icon`: tooth, shield, card, pin, heart, star, check · `sparkles?` · `pill?` |
   | `count` | Porcentaje o número que sube | `value`, `prefix?`, `suffix?`, `caption?` |
   | `price` | Precio destacado | `amount`, `above?`, `label?` (p. ej. "desde") |
   | `chips` | Lista de servicios/tratamientos | `items` (hasta ~16) |
   | `card` | Pagos / mensualidades | `label` |
   | `whatsapp` | Botón de contacto | `phone`, `label?` |
   | `endcard` | Cierre con logo | `icon?`, `phone?` (usa `brand.tagline`) |
   | `image` | Foto | `src` (archivo en `public/`, p. ej. `img/doctora.jpg`, o URL https) · `background?: true` = foto a pantalla completa detrás del titular · `fit?` cover/contain · `caption?` |
   | `bullets` | 2–6 puntos uno por uno | `items` · `numbered?` (1, 2, 3 en vez de ✓) |
   | `chart` | Gráfica de barras o línea | `kind`: bar/line · `data`: [{label, value}] (2–8) · `prefix?` · `suffix?` · `caption?` |
   | `compare` | Antes/después, plan A vs plan B | `left`/`right`: {title, items} · `winner?` (por defecto right) |

   **Formato** (`format` en el archivo del video):
   - `"vertical"` (por defecto) → 1080×1920 para Reels/TikTok/Stories.
   - `"horizontal"` → 1920×1080 para presentaciones, YouTube o pantallas: titular a la izquierda,
     ilustración a la derecha.
   - Si el usuario quiere ambos, exporta dos `PromoData` con las mismas `scenes` y `cuts` y
     distinto `format` (ver `src/videos/ejemplo-presentacion.ts`).

   **Fotos**: cópialas a `public/img/`. Para `background: true` usa fotos sin texto encima y
   de al menos 1920 px de ancho; si no, se ven pixeladas.

   **Convertir información larga en presentación**: un tema por escena; resume cada idea en un
   titular de 2 líneas cortas y pon el detalle en `bullets` (máx. 6, frases de ≤ 35 caracteres),
   las cifras en `chart` o `count`, y las comparaciones en `compare`. Calcula ~4–5 s por escena
   (6 s si tiene bullets o gráfica).

4. **Registrar** el video en `src/videos/index.ts` (añádelo al array `VIDEOS`).

5. **Verificar**: `npx tsc --noEmit`, luego fotogramas sueltos para revisar que ningún titular
   se corte:
   `npx remotion still <id> out/prueba.png --frame=<n> --scale=0.25 --browser-executable=/opt/pw-browsers/chromium`
   (en local sin Chromium preinstalado, quita `--browser-executable`).

6. **Renderizar**:
   `npx remotion render <id> out/<id>.mp4 --browser-executable=/opt/pw-browsers/chromium`
   y entrega el MP4 al usuario (SendUserFile). `out/` no se sube a git.

7. **Reportar en español**: qué escenas tiene, qué datos asumiste o inventaste (señálalos), y
   ofrece ajustes. Haz commit de `src/videos/*` y `public/audio/*` nuevos.

## Reglas

- No inventes precios, teléfonos, direcciones ni descuentos: usa solo los que dio el usuario.
  Si falta un dato clave, pregunta o deja la escena sin ese dato.
- Si el usuario quiere fotos (doctora, producto), pide las imágenes **sin texto encima**;
  para usarlas habría que añadir un tipo `image` a la plantilla.
- Revisa siempre que las líneas del titular quepan (la plantilla las reduce, pero > 22
  caracteres quedan muy pequeñas: mejor reescribir más corto).
