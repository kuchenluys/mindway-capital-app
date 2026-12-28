#!/bin/bash
# Short vertical 1080x1920. Uso, desde la carpeta de trabajo: bash corto/corto.sh salida.mp4
# Necesita: escenas.json [["explosion",0,4.56,[golpes]],...], voz-1.mp3, palabras.json, fx/ y los titulares T de corto/textos.js
set -e; export CINE_FORMATO=vertical; A=$(cd "$(dirname "$0")" && pwd); M=$(dirname "$A"); mkdir -p tomas; : > l.txt
D=$(python3 -c "import json;e=json.load(open('escenas.json'))[-1];print(round(e[1]+e[2],2))"); N=$(python3 -c "print(round($D*25))")
while read i n d; do o=tomas/$(printf %02d $i).mp4; [ -f $o ] || node "$M/cine-render.js" video $n $d $o 4 </dev/null; echo "file '$PWD/$o'" >> l.txt; done < <(python3 -c "
import json
for i,e in enumerate(json.load(open('escenas.json'))):print(i,e[0],e[2])")
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -c copy base.mp4
python3 "$M/mezcla.py" escenas.json fx fondo.wav; : > lc.txt; P=()
for k in 0 1 2 3; do node "$A/textos.js" video $((N*k/4)) $((N*(k+1)/4)) cap$k.mov & P+=($!); echo "file '$PWD/cap$k.mov'" >> lc.txt; done; for p in ${P[@]}; do wait $p; done
F=$(python3 -c "print($D-0.5)")
ffmpeg -y -loglevel error -i fondo.wav -i voz-1.mp3 -filter_complex "[1]aresample=48000,apad=whole_dur=$D,asplit[a1][a2];[0]volume=.8[f];[f][a1]sidechaincompress=threshold=.04:ratio=5:attack=20:release=350[s];[s][a2]amix=inputs=2:normalize=0,loudnorm=I=-14.5:TP=-1.5:LRA=11,afade=t=out:st=$F:d=0.5[a]" -map "[a]" -t $D -ar 48000 mezcla.wav
ffmpeg -y -loglevel error -i base.mp4 -f concat -safe 0 -i lc.txt -i mezcla.wav -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset medium -crf 18 -r 25 -c:a aac -b:a 192k -t $D -movflags +faststart "$1"; echo LISTO "$1"
