# une.sh VOL UMBRAL RATIO SALIDA.wav
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 voz.wav)
F="[1]volume=$1[f];[0]aresample=48000,aformat=channel_layouts=stereo,apad=pad_dur=1,asplit[v][k];[f][k]sidechaincompress=threshold=$2:ratio=$3:attack=15:release=350[g]"
ffmpeg -y -v error -i voz.wav -i fondo.wav -filter_complex "$F;[g]anull[o];[v]anullsink" -map "[o]" -t $(echo "$T+1"|bc) solo-$4
ffmpeg -y -v error -i voz.wav -i fondo.wav -filter_complex "$F;[v][g]amix=inputs=2:normalize=0,alimiter=limit=.84:level=false[o]" -map "[o]" -t $(echo "$T+1"|bc) $4
