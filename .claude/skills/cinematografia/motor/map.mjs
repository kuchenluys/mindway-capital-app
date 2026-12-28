import fs from 'fs';import {geoMercator,geoNaturalEarth1,geoPath} from 'd3-geo';import {feature} from 'topojson-client';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json')),l=JSON.parse(fs.readFileSync('node_modules/world-atlas/land-110m.json'));
const p=geoMercator().center([-81,23.6]).scale(5600).translate([960,540]).clipExtent([[-300,-300],[2220,1380]]);const g=geoPath(p).digits(1);
const F=feature(w,w.objects.countries).features;const o={cuba:'',usa:'',other:''};
for(const f of F){const d=g(f);if(!d)continue;const n=f.properties.name;o[n==='Cuba'?'cuba':n==='United States of America'?'usa':'other']+=d}
o.hav=p([-82.35,23.14]);o.mia=p([-80.19,25.77]);
o.world=geoPath(geoNaturalEarth1().scale(330).translate([960,560])).digits(0)(feature(l,l.objects.land));
fs.writeFileSync('../lo-confirmado/map.json',JSON.stringify(o));console.log(o.hav,o.mia,o.cuba.length,o.usa.length,o.world.length)
