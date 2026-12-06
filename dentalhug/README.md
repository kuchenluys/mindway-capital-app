# Videos promo verticales (DentalHug)

Proyecto Remotion con la plantilla **PromoVertical**: videos verticales 1080×1920 (Reels/TikTok) y presentaciones horizontales 1920×1080.
Tipos de escena: ícono, número, precio, lista, tarjeta, WhatsApp, cierre, foto, viñetas, gráfica y comparación.

- `src/PromoVertical/` — el diseño (no cambia entre videos).
- `src/videos/` — un archivo por video con textos, colores, tiempos y audio.
- `public/audio/` — voces en off.
- `public/img/` — fotos para las escenas `image`.
- `scripts/analizar-referencia.sh` — saca audio, hoja de fotogramas y tiempos de un video de referencia.

```bash
npm install
npm run dev                                   # Remotion Studio
npx remotion render DentalHug-Abril out/DentalHug-Abril.mp4
```

Para crear un video nuevo con Claude Code, pídelo en el chat; usará el skill `promo-vertical`
(`.claude/skills/promo-vertical/SKILL.md`), o escribe `/promo-vertical`.
