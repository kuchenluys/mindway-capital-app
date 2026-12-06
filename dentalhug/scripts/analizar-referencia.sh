#!/usr/bin/env bash
# Analiza un video de referencia para hacer uno nuevo con la plantilla PromoVertical.
# Uso: scripts/analizar-referencia.sh <video> <nombre>
#   - Copia el audio a public/audio/<nombre>.m4a
#   - Crea out/analisis/<nombre>/hoja.png (un fotograma cada 2 s) para leer los textos
#   - Imprime los segundos donde cambia la escena (los "cuts")
set -euo pipefail
SRC="$1"; NAME="$2"
cd "$(dirname "$0")/.."
OUT="out/analisis/$NAME"; mkdir -p "$OUT/frames" public/audio
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
echo "Duración: ${DUR}s"
if ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$SRC" | grep -q audio; then
  ffmpeg -v error -y -i "$SRC" -vn -c:a aac -b:a 128k "public/audio/$NAME.m4a"
  echo "Audio: public/audio/$NAME.m4a"
else
  echo "Audio: el video no tiene audio"
fi
ffmpeg -v error -y -i "$SRC" -vf "fps=1/2,scale=270:-1,tile=7x4" -frames:v 1 "$OUT/hoja.png"
echo "Hoja de fotogramas: $OUT/hoja.png"
ffmpeg -v error -y -i "$SRC" -vf "fps=4,scale=64:-1,format=gray" "$OUT/frames/f%04d.pgm"
python3 -I - "$OUT/frames" "$DUR" <<'PY'
import sys, glob
fs = sorted(glob.glob(sys.argv[1] + "/f*.pgm"))
cuts, prev = [0.0], None
for i, f in enumerate(fs):
    b = open(f, "rb").read()[-3000:]
    if prev is not None and sum(abs(x - y) for x, y in zip(b, prev)) / len(b) > 4:
        cuts.append(round(i / 4, 2))
    prev = b
cuts.append(round(float(sys.argv[2]), 2))
print("cuts:", cuts)
PY
rm -rf "$OUT/frames"
