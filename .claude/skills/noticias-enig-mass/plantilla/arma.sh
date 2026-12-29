# arma.sh CUADROS : render en 4 procesos (12 tramos), une y agrega final.wav -> video.mp4
N=$1;K=12;rm -f lista.txt
for i in $(seq 0 $((K-1)));do echo "file 'seg$i.mp4'">>lista.txt;echo "$((N*i/K)) $((N*(i+1)/K)) seg$i.mp4";done | xargs -P4 -L1 node render.js render || exit 1
ffmpeg -y -v error -f concat -safe 0 -i lista.txt -i final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart video.mp4
