# Personajes 3D para Curioso Animado (three.js, sin GPU ni créditos)
Primer uso: short "1 centavo al día a tu ex" (62 s, 22 escenas, unos 17 minutos de render con 4 núcleos).

- `lib.js`: `mani()` = la mascota (casco, bigote, cejas, 7 bocas, ojos ^^) y, con opciones, otros personajes (pelo, gorra, lentes, traje, sudadera); `gato()`, `moneda()`, `telefono()`, `freidora()`, `candado()`, luces y cámara.
- `post.js`: sombra de contacto, desenfoque, resplandor, color y grano.
- `escenas.js`: las 22 escenas de ejemplo. Escribe unas nuevas para cada historia.
- `capa.js`: subtítulos de 1 palabra, gancho y etiquetas en capa transparente. `mezcla2.py`: voz, música y efectos sincronizados.

Pasos: copia la carpeta a un lugar de trabajo junto con `../tierra.json`; `npm i three@0.170 @fontsource/lilita-one @fontsource/poppins`; pon `voz.wav`, `palabras.json` (`[[palabra, inicio, fin]]`) y `fx/` (sonidos bajados para ese video); define cortes en `L.json`.
1. `K=.5 bash hojas.sh a` saca 3 fotos por escena. Corrige y repite.
2. `mkdir cuad capa`, `bash render.sh`, `node capa.js 0 1560`, `python3 mezcla2.py`, loudnorm a -15 LUFS (`audio.wav`) y `bash une.sh`.

Aprendido: en vertical solo se ven unos 2 metros de ancho, junta todo al centro; aleja la cámara antes que cortar; ningún celular tapando la cara; mesas con frente para no ver piernas flotando; efectos al menos 4 dB por debajo de la voz.
