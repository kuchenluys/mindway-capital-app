# Mezcla: música (music/score.wav) + foley del material (crayón, pincel húmedo) + la tele + gritos apagados tras la puerta → mix.wav
# Uso (desde la raíz de la biblioteca): .venv/bin/python <proyecto>/mix.py
import sys, os, json, numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, add, bp, lp, hp

E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR)
rng = np.random.default_rng(12)
def nz(d): return rng.standard_normal(int(round(d * SR)))
def T(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.01, b=.03):
    n = len(x); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ib: x[-ib:] *= np.linspace(1, 0, ib)
    return x
def envelope(d, pts): k = np.array(pts, float); return np.interp(T(d), k[:, 0] * d, k[:, 1])

def crayon(d, speed=1.0, v=1.0):   # fricción stick-slip del crayón sobre el papel
    n = nz(d); rate = int(SR / (70 + 90 * speed))
    grain = uniform_filter1d((rng.random(len(n) // rate + 2) ** 3).repeat(rate)[:len(n)], rate // 3 + 1)
    x = bp(n, 1400 + 600 * speed, 6500, 2) * (0.35 + grain * 1.6) + bp(n, 300, 900, 1) * 0.15
    return fade(x * envelope(d, [(0, 0), (.08, 1), (.85, .9), (1, 0)]) * v * 0.22, .01, .04)
def scribble(d, rate=6.5, v=1.0):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.08:
        L = 1 / rate * (0.8 + 0.4 * rng.random()); s = crayon(min(L, d - t), 1.3, v * (0.7 + 0.3 * rng.random()))
        i = int(t * SR); out[i:i + len(s)] += s[:len(out) - i]; t += L
    return out
def write(d, v=1.0):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.1:
        L = 0.07 + 0.1 * rng.random(); s = crayon(L, 0.8, v); i = int(t * SR); out[i:i + len(s)] += s[:len(out) - i]; t += L + 0.03 * rng.random()
    return out
def paper(d=0.8, v=1.0):
    n = nz(d); cr = (rng.random(len(n)) < 0.004) * rng.standard_normal(len(n)) * 3
    return fade((hp(n, 900) * 0.25 + bp(cr, 1500, 8000)) * envelope(d, [(0, 0), (.2, 1), (1, 0)]) * v * 0.25)
def swish(d=0.4, v=1.0):
    n = nz(d); e = np.sin(np.linspace(0, np.pi, len(n))) ** 2; return lp(bp(n, 250, 2500), 2200) * e * 0.35 * v
def brush(d, v=1.0):
    n = nz(d); wet = lp(n, 1800) * 0.5 + bp(n, 1800, 5000) * 0.18
    grain = uniform_filter1d(np.abs(rng.standard_normal(len(n))), 400) * 0.6 + 0.7
    return fade(wet * grain * envelope(d, [(0, 0), (.06, .9), (.3, 1), (.8, .85), (1, 0)]) * 0.22 * v, .03, .1)
def plip(v=1.0):
    t = T(0.25); x = np.sin(2 * np.pi * np.cumsum(900 + 1400 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.05)
    return fade(x * 0.25 * v + bp(nz(0.25), 2000, 7000) * np.exp(-t / 0.02) * 0.08 * v)
def click(v=1.0):   # botón del control remoto + el "pop" del cinescopio al apagarse
    t = T(0.35)
    k = bp(nz(0.35), 1800, 6000) * np.exp(-t / 0.004) * 0.6
    pop = np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t / 0.08) + 40) / SR) * np.exp(-t / 0.09) * 0.35
    return fade((k + pop) * v, .0005, .05)
def tv(d):   # estática: ruido brillante + zumbido de 60 Hz con armónicos, ligeramente modulado
    t = T(d); n = nz(d)
    hiss = bp(n, 2500, 9000) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t))
    hum = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (1, 2, 3, 5)) * 0.05
    whine = np.sin(2 * np.pi * 15734 * t) * 0.006
    return fade(hiss * 0.05 + hum * 0.4 + whine, .05, .02)
def shout(d, v=1.0):   # voces adultas detrás de la puerta: sílabas sin palabras, muy filtradas
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.15:
        L = 0.14 + 0.18 * rng.random(); tt = T(L); f0 = 150 + 90 * rng.random()
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.15 * np.sin(2 * np.pi * 3 * tt))) / SR
        saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
        syl = (bp(saw, 400, 900) + 0.6 * bp(saw, 900, 1500)) * np.sin(np.pi * tt / L) ** 0.7
        i = int(t * SR); out[i:i + len(syl)] += syl[:len(out) - i] * (0.6 + 0.4 * rng.random()); t += L + 0.04 * rng.random()
    return lp(out, 700) * 0.5 * v
def thud(v=1.0):
    t = T(0.3); return fade((np.sin(2 * np.pi * 62 * t) * np.exp(-t / 0.07) + lp(nz(0.3), 300) * np.exp(-t / 0.03) * 0.5) * 0.5 * v)
def tick(v=1.0):
    t = T(0.04); return fade(bp(nz(0.04), 2500, 7000) * np.exp(-t / 0.006) * 0.08 * v, .0005, .01)

buf = np.zeros((N, 2)); amb = np.zeros((N, 2))
def put(x, at, g=1.0, pan=0.0, b=None): add(buf if b is None else b, x.astype(np.float64), at, g, pan)

for e in EV:
    t, ty, pan = e['t'], e['type'], e.get('pan', 0.0)
    if ty == 'scratch': put(crayon(e['dur'], 1.1), t, 1.0, pan)
    elif ty == 'scribble': put(scribble(e['dur']), t, 0.75, pan)
    elif ty == 'write': put(write(e['dur']), t, 0.9, pan)
    elif ty == 'paper': put(paper(), t, 0.8)
    elif ty == 'swish': put(swish(0.35, 0.8), t, 1.0, pan)
    elif ty == 'dip': put(plip(), t, 0.9, 0.3)
    elif ty == 'brush':
        d = e['dur'] + 0.25; x = brush(d); L = len(x); s = int(t * SR); pn = np.linspace(-0.2, 0.85, L)
        l, r = np.cos((pn + 1) * np.pi / 4) * 1.414, np.sin((pn + 1) * np.pi / 4) * 1.414
        e2 = min(N, s + L); buf[s:e2, 0] += (x * l)[:e2 - s]; buf[s:e2, 1] += (x * r)[:e2 - s]
    elif ty == 'click': put(click(), t, 1.0, 0.4)
    elif ty == 'shout': put(shout(e['dur']), t, 1.0, -0.7)
    elif ty == 'thud': put(thud(), t, 1.0, -0.7)
    elif ty == 'tv':
        x = tv(e['dur']); tt = t + np.arange(len(x)) / SR
        g = np.where((tt >= 5) & (tt < 9), 1.0, 0.35)          # fuerte en el acercamiento, de fondo después
        g = uniform_filter1d(g, int(0.15 * SR))
        put(x * g, t, 1.0, 0.45)

# ambiente: tono de sala + reloj lejano (calla en el silencio de 29–31.5? no: el reloj es lo único que queda)
room = lp(nz(DUR), 400) * 0.004
amb[:, 0] += room; amb[:, 1] += room
for k in range(int(DUR)):
    tk = k + 0.2
    if tk < DUR - 0.5: put(tick(0.7 if 29 <= tk <= 31.5 else 0.45), tk, 1.0, -0.5, amb)

mus, sr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
assert sr == SR
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
out = mus * 1.0 + buf * 0.28 + amb * 0.6
pk = np.abs(out).max()
if pk > 0.95: out *= 0.95 / pk
sf.write(os.path.join(HERE, 'mix.wav'), out.astype(np.float32), SR)
print('mix.wav', round(len(out) / SR, 2), 's · peak', round(float(np.abs(out).max()), 3))
