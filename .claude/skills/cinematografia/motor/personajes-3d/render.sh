N=1560; for p in 0 1 2 3; do node foto.js tramo L.json $((p*N/4)) $(((p+1)*N/4)) cuad > r$p.log 2>&1 & done; wait
