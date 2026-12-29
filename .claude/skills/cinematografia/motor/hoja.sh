# hoja.sh "escena seg" ... : fotos de prueba en paralelo (4 a la vez) y hoja de contacto
i=0;I="";F="";L="";for x in "$@";do set -- $x;f=t-${1/:/-}-$2.jpg;node cine-render.js foto $1 $2 6 $f >/dev/null &
I="$I -i $f";F="$F[$i]scale=960:-1[a$i];";L="$L|$((i%2*960))_$((i/2*540))";i=$((i+1));[ $((i%4)) = 0 ]&&wait;done;wait
ffmpeg -v error -y $I -filter_complex "$F$(for((j=0;j<i;j++));do echo -n "[a$j]";done)xstack=inputs=$i:layout=${L:1}" hoja.jpg
