---
name: cinematografia
description: Crea videos con estilo de cine usando escenas 3D hechas con código (explosiones, jets, drones, ciudades, barcos, mapas, planeta y más) y sonido con grabaciones reales. Úsala cuando Luis pida "hazlo cinematográfico", "skill cinematografía", imágenes de cine, tomas o fondos para un video, o representar una noticia, historia o idea con imágenes hechas con código.
---

# Cinematografía

Responde a Luis en español, corto y paso a paso. Las imágenes no gastan créditos: se calculan con código.

## Regla principal: llévalo siempre lo más lejos posible
Luis lo pidió para todos los trabajos, sin que tenga que repetirlo:
- No entregues la primera versión. Haz al menos dos rondas de crítica y arreglo: imagen, movimiento, sonido, ritmo y textos. Sigue mientras encuentres un defecto que se note.
- En cada ronda pregúntate qué lo haría verse más de cine y hazlo: mejor luz, otra cámara, más detalle, una escena nueva hecha para esa historia en vez de repetir siempre las mismas.
- Compáralo con el último trabajo entregado: tiene que quedar igual o mejor.
- Si una mejora sirve para otros videos, guárdala en `motor/` y en esta skill.
- Llegar lejos es calidad, no gasto: usa solo los créditos autorizados, no inventes datos y respeta los límites de abajo.
- Al entregar, dile en pocas líneas qué mejoraste y qué no pudiste comprobar.

## Escenas (motor/cine.js)
`:2` y `:3` son otras cámaras de la misma escena.

| Tema | Escenas |
|---|---|
| Acción | `explosion` `:2` · `jets` `:2` `:3` · `drones` `:2` `:3` · `radar` `:2` |
| Lugares | `calle` `:2` (La Habana con lluvia) · `capitolio` `:2` · `refineria` `:2` · `barco` `:2` · `apagon` (ciudad que se queda sin luz) |
| Mapas | `mapa` `:2` (Cuba) · `planeta` `:2` (satélite) |
| Política | `banderas` `:2` (EE. UU. y Cuba) · `podio` `:2` (micrófonos, sin personas) |

## Pasos
1. Copia `motor/` a una carpeta de trabajo y ahí corre `npm i three@0.170`. Necesita Playwright con Chromium, ffmpeg y python3 con numpy.
2. Escribe `guion.json`. Cambia de escena o cámara cada 3 a 7 segundos; máximo 9.
   ```json
   {"marca":"Mi canal","fx":"fx","voz":"voz.mp3","escenas":[
     {"escena":"planeta","dur":5,"titulo":"La noticia que el mundo mira"},
     {"escena":"jets:2","dur":3.5,"titulo":"¿Quién dio la orden?"}]}
   ```
   `marca`, `voz` y `titulo` son opcionales. El aviso "Ilustración hecha por computadora" sale solo; no lo quites en noticias ni en temas reales.
3. Baja los sonidos (abajo) a `fx/`.
4. `node pelicula.js guion.json video.mp4`, en segundo plano. Tarda unos 15 minutos por minuto de video. Si se corta, repítelo: conserva las tomas terminadas. Para rehacer una, borra su archivo en `tomas/`.
5. **Critícalo tú solo y arréglalo antes de entregar** (así lo pidió Luis): mira cuadros de cada toma, busca texturas repetidas, objetos flotando, luces quemadas, bordes cortados y textos ilegibles en un celular. Mide el sonido con ffmpeg y di que no lo puedes oír.

Prueba rápida de una imagen: `node cine-render.js foto explosion:2 2 6 x.jpg` (escena, segundo, duración).

## Sonido: grabaciones reales
A Luis el sonido sintético le pareció robótico. Usa grabaciones y `mezcla.py`, que las sincroniza con la imagen, agrega eco y baja el fondo cuando hay voz.

Con Higgsfield: `search_sound_effects` y `download_sound_effect`. No gastó créditos el 28 dic 2026, pero cada descarga cuenta en el límite del plan. **La licencia pide bajar cada sonido otra vez para cada video nuevo:** no guardes ni reutilices los de otro video. Revisa el saldo antes y después. Si Luis rechaza una descarga, no la repitas: esa escena queda solo con la tensión.

| Archivo en `fx/` | ID (después de `epidemic_sound:`) |
|---|---|
| explosion.mp3 | 9dc3f412-3ea0-47cb-981e-a66a0b6a7b98 |
| explosion2.mp3 | ee2f951a-6297-4a2a-be63-b602e4a35966 |
| jet.mp3 | b2d19eba-fb3e-40cf-8b76-85d5b5f6b304 |
| dron.mp3 | 02a8d6fa-2b34-4ed9-9457-da1ed48f6b84 |
| lluvia.mp3 | 72590f00-cb4e-4f07-a023-cc4522de008b |
| mar.mp3 | 8fadc016-ee11-4214-98d0-e47461a05fcf |
| sirena.mp3 | 463af07a-e0b5-41be-9019-008d70e379e2 |
| gas.mp3 | d64c5cbc-fc52-4932-be49-dff1f5b6e73c |
| apagon.mp3 | 3cdba942-a444-4633-af84-1a30edc648e0 |
| prensa.mp3 | d9fc7b7b-bd7f-4e68-983b-20cbebdceaa1 |
| radar.mp3 | 5a7bdd15-359e-429d-b935-9677d49aadfa |
| tension.mp3 | 9aa5c7ef-f4c1-4a01-951a-0c95b180af8c |

Baja solo los que uses. `mezcla.py` corta `explosion.mp3` en sus cuatro estallidos; si cambias esa grabación, ajusta `GOLPES`.

## Escena nueva
Agrega una función a `E` en `cine.js` con el mismo estilo: devuelve `{s,cam,k,pinta(t,d,v)}`, sin `Math.random()` (usa `rnd(i)`), y suma su sonido en `mezcla.py`. Qué la hace ver de cine:
- Una luz principal fuerte y una de relleno de otro color (cálida contra azul); noche o atardecer.
- Humo o neblina para dar profundidad, y reflejos en agua o piso mojado.
- Cámara lenta, con un solo movimiento por toma.
- Desgaste con ruido 3D (`usa()`), para que nada se vea plano ni repetido.
- Destellos suaves, nunca pantalla blanca completa: cuida a personas sensibles a la luz.

`map.mjs` rehace `map.json` para otro país.

## Límites
- No imites fotos o videos reales de un ataque ni a personas reales. Dibujar algo no lo confirma: si solo se afirma, dilo en pantalla.
- No compres créditos ni publiques sin que Luis lo haya autorizado para ese canal.
