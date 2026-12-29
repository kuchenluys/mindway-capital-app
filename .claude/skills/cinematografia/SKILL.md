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
| Diplomacia | `reja` `:2` (sede oficial genérica cuya reja se cierra) · `onu` `:2` (sala de consejo vacía, sin emblemas) |
| Investigación | `hangar` (dron sobre una mesa de taller) `:2` (dron de cerca) `:3` (etiqueta de precio $195: cambia el texto en `cine.js`) · `satelite` (antes y después con recuadros) `:2` `:3` · `celda` (reja que se cierra) `:2` (cazuela y cuchara) |
| Pruebas y diálogo | `fotos` `:2` (fotos borrosas con signo de interrogación y lupa) · `telefono` `:2` (rojo, descolgado) |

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

Varias pruebas en una sola hoja: `bash hoja.sh "hangar 3" "satelite:2 5"` crea `hoja.jpg`. Hazlo antes de calcular el video completo.

Prueba rápida de una imagen: `node cine-render.js foto explosion:2 2 6 x.jpg` (escena, segundo, duración).

## Sonido: grabaciones reales
A Luis el sonido sintético le pareció robótico. Usa grabaciones y `mezcla.py`, que las sincroniza con la imagen, agrega eco y baja el fondo cuando hay voz.

Con Higgsfield: `search_sound_effects` y `download_sound_effect`. No gastó créditos el 28 dic 2026, pero cada descarga cuenta en el límite del plan. **La licencia pide bajar cada sonido otra vez para cada video nuevo:** no guardes ni reutilices los de otro video. Revisa el saldo antes y después. Si Luis rechaza una descarga, no la repitas: esa escena queda solo con la tensión.

**Gratis y sin Higgsfield:** `python3 fx_gratis.py fx` baja y arma grabaciones reales de BigSoundBank (CC0, uso comercial) con los mismos nombres. Nunca entregues un video solo con voz.

Mezcla con la voz: `bash une.sh .36 .07 2.2 mez.wav` (usa `voz.wav` y `fondo.wav`) y `python3 compara.py`, que dice cuántos dB queda cada escena bajo la voz: explosiones de 2 a 4, aviones y drones de 5 a 7, ambiente de 10 a 16.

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
| tono.mp3 (telefono) | 86fbb1b5-4dcb-4c7c-9c97-5a52374e475a |
| foto.mp3 (fotos) | 8270b0db-25d7-4aa3-b6ce-fa576cd96190 |
| golpe.mp3 (acentos) | d106e784-e06e-4673-ae48-a36e145a715d |
| celda.mp3 | d98a53eb-dc71-4ca6-b057-69ea226ac947 |
| cuchara.mp3 | e64341e6-fc87-4db0-89ce-e6efb0f84f63 |
| taller.mp3 (hangar) | 3a418ced-e6bb-4a09-b25a-9afdd7b3b41d |
| escaner.mp3 (satelite) | 576f00e2-3419-402c-b9a1-f9ebc046072c |

Baja solo los que uses. `mezcla.py` corta `explosion.mp3` en sus cuatro estallidos; si cambias esa grabación, ajusta `GOLPES`.

## OpenMontage: úsalo en todos los trabajos (Luis, 28 dic 2026)
Proyecto abierto y gratis: https://github.com/calesthio/OpenMontage. En la nube pide lectura con `add_repo` y clónalo; no copies su código aquí (licencia AGPL), solo llámalo. `motor/openmontage.py` trae lo que sirve:
1. Entorno: `python3 -m venv om-venv && om-venv/bin/pip install faster-whisper "av<17" piper-tts pyyaml pydantic jsonschema python-dotenv pillow numpy requests` (sin `av<17` la transcripción falla).
2. **Voz principal: Jorge** (Luis, 28 dic 2026): `om-venv/bin/python openmontage.py jorge guion.txt voz-1.mp3`. Es `es-MX-JorgeNeural` con edge-tts (+4%, -2Hz); no gasta créditos y funciona en la nube. Agrega `edge-tts` al `pip install`. Es una vía no oficial de Microsoft y no hay permiso claro para videos con ganancias: antes de monetizar, avísale. Si falla, no cambies de voz: díselo. Decía "quiuba" en vez de "Cuba" en algunas frases: `motor/jorge.py` mide cada "Cuba/cubano/cubana" y vuelve a grabar la que salga mal. Escribe el guion normal.
   Piper queda de reserva hasta que Luis la escuche y la apruebe: `openmontage.py voz guion.txt voz-1.mp3 [voz]` (`es_MX-ald-medium` México, `es_ES-davefx-medium` España).
3. **Tiempo exacto de cada palabra:** `openmontage.py palabras voz-1.mp3` y luego `corto/palabras.py`. También comprueba que la voz diga todo el guion.
4. **Control de calidad:** `openmontage.py revisar video.mp4 1080 1920`; mira los cuadros de `qa/`.
Sus proveedores de paga (video, voz, música) piden clave y cobran: no los uses sin el sí de Luis.

## Short vertical (1080x1920)
1. Copia `motor/` a la carpeta de trabajo. Escribe `guion.txt` (60 s son unos 1,000 caracteres), graba `voz-1.mp3` y crea `palabras.json` con el paso de arriba.
2. `escenas.json`: `[["explosion",0,4.56],["podio",4.56,3.8,[1.1]]]` = escena, inicio, duración y golpes graves opcionales. Haz coincidir los cortes con las frases; de 2 a 4.5 segundos por toma.
3. Cambia la lista `T` de `corto/textos.js` (la que está es el ejemplo de Cuba): inicio, fin, titular, tamaño, etiqueta y fuente. Las zonas de botones de YouTube ya quedan libres.
4. `bash corto/corto.sh salida.mp4`, en segundo plano: unos 20 minutos por minuto de video. Conserva las tomas terminadas.
5. Encuadre de cada toma: tabla `ENC` en `cine.js` (apertura, derecha, arriba). Para fotos de prueba: `CINE_FORMATO=vertical node cine-render.js foto ...`.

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
