"""Música original de «Días soleados»: 3/4, 72 BPM, 42 s.
Ukulele + clarinete/fagot graves + toy piano + glockenspiel; el tema completo una sola vez al final en flauta dulce + caja de música + arpa.
Re menor mientras la tele manda; Fa mayor cuando amanece. Silencio total de 29.0 a 31.5 (la tele se apaga).
Run (desde la raíz de la biblioteca): .venv/bin/python <proyecto>/music/score.py
"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add, bp, lp

S.seed(5)
DUR = 42.0; N = int(DUR * SR)
B = 60 / 72; BAR = 3 * B          # compás = 2.5 s
rng = np.random.default_rng(3)
stems = {k: np.zeros((N, 2), np.float32) for k in ['uke', 'low', 'toy', 'glock', 'recorder', 'mbox', 'harp']}
m = S.midi

def samp(st, inst, t, p, dur, vel=.6, pan=0., gain=1., attack=0., release=None):
    add(stems[st], S.note(inst, p, dur, vel, release=release, attack=attack), t, gain, pan)
def mbox(t, p, vel=.6, pan=.1, gain=1.):
    add(stems['mbox'], P.pluck('music_box', m(p) if isinstance(p, str) else p, None, vel), t, gain, pan)
def toy(t, p, vel=.6, pan=-.1, gain=1.):
    f0 = 440 * 2 ** ((m(p) - 69) / 12) * 2 ** (rng.uniform(-8, 8) / 1200)
    d = 1.4; tt = np.arange(int(d * SR)) / SR; y = np.zeros_like(tt)
    for r, a, t60 in [(1, 1.0, 1.0), (2.92, .4, .35), (5.84, .18, .16), (1.004, .3, .9)]:
        y += a * np.sin(2 * np.pi * f0 * r * tt + rng.random() * 6) * np.exp(-6.9 * tt / t60)
    y = lp(y, 7000); y[:48] *= np.linspace(0, 1, 48); y[-480:] *= np.linspace(1, 0, 480)
    add(stems['toy'], (y * .1 * vel).astype(np.float32), t, gain, pan)

# arpegio de ukulele en 3/4: raíz – tercera – quinta – tercera (corcheas en los tiempos 2 y 3)
def uke_bar(t0, chord, vel=.5, pan=-.2, gain=1.):
    r, a, b = chord
    for tt, p, v in [(0, r, vel), (B, a, vel * .8), (1.5 * B, b, vel * .7), (2 * B, a, vel * .8), (2.5 * B, b, vel * .65)]:
        samp('uke', 'ukulele', t0 + tt, p, 1.2, v, pan, gain, release=.4)

Dm, Bb, Gm, F, C, A7 = ('D4', 'F4', 'A4'), ('Bb3', 'D4', 'F4'), ('G3', 'Bb3', 'D4'), ('F4', 'A4', 'C5'), ('C4', 'E4', 'G4'), ('A3', 'C#4', 'E4')
key = {}

# ===== A 0–5: la página se dibuja. Ukulele solo, una cuna en re menor; toy piano cuenta lo que aparece =====
uke_bar(0.0, Dm, .5); uke_bar(2.5, Bb, .48)
for t, p in [(1.1, 'A5'), (1.9, 'F5'), (3.0, 'D5'), (3.8, 'E5')]: toy(t, p, .55, .3)

# ===== B 5–9: la tele. El ukulele calla; fagot grave + clarinete en segunda menor (tensión) =====
samp('low', 'bassoon', 5.0, 'D2', 4.0, .45, -.1, .9, attack=.3, release=.5)
samp('low', 'clarinet', 5.6, 'A3', 1.6, .3, .2, .6, attack=.25, release=.4)
samp('low', 'clarinet', 7.2, 'Bb3', 1.6, .34, .2, .65, attack=.1, release=.4)     # el grito detrás de la puerta

# ===== C 9–13: los niños. Ukulele vuelve, más bajito =====
uke_bar(9.0, Dm, .42); uke_bar(11.5, Gm, .36)
samp('low', 'bassoon', 9.0, 'D2', 2.4, .3, -.1, .6, attack=.3, release=.4)

# ===== D 13–28.8: el pleito. Acompañamiento escaso bajo los subtítulos =====
prog = [(13.0, Dm, 'D2'), (15.5, Gm, 'G2'), (18.0, Bb, 'Bb1'), (20.5, F, 'F2'), (23.0, C, 'C2'), (25.5, A7, 'A1')]
for t0, ch, bass in prog:
    bright = t0 >= 20.5 and t0 < 25.5
    samp('uke', 'ukulele', t0, ch[0], 1.4, .45 if bright else .38, -.2, 1., release=.5)
    samp('uke', 'ukulele', t0 + B, ch[1], 1.0, .3, -.15, 1., release=.4)
    samp('uke', 'ukulele', t0 + 2 * B, ch[2], 1.0, .28, -.1, 1., release=.4)
    samp('low', 'bassoon', t0, bass, 2.3, .32, -.1, .7, attack=.15, release=.4)
# la nube de Lupe: clarinete que baja
for t, p in [(14.6, 'F4'), (15.4, 'E4'), (16.2, 'D4')]: samp('low', 'clarinet', t, p, .9, .32, .25, .7, attack=.08, release=.3)
# el sol de Tomás: glockenspiel que sube
for k, p in enumerate(['F5', 'A5', 'C6', 'F6']): add(stems['glock'], S.note('glockenspiel', p, 1.6, .4), 20.6 + k * .28, .7, .3 + k * .1)
# Tomás señala la tele: dos golpes secos
for t in (24.6, 25.1): samp('low', 'clarinet_stac', t, 'A3', .3, .55, .2, .9)
samp('low', 'clarinet', 25.5, 'G#3', 2.6, .35, .2, .7, attack=.05, release=.25)
key['silence'] = [29.0, 31.5]

# ===== F 32–42: amanece. El tema completo, una sola vez (Fa mayor) =====
F0 = 32.0
THEME = [
    [('A4', 0, 1), ('C5', 1, .5), ('F5', 1.5, 1), ('E5', 2.5, .5)],      # F
    [('D5', 0, 1.5), ('C5', 1.5, .5), ('Bb4', 2, 1)],                    # Bb
    [('G4', 0, .5), ('A4', .5, .5), ('Bb4', 1, 1), ('E5', 2, 1)],        # C
    [('F5', 0, 3)],                                                      # F
]
for bar, notes in enumerate(THEME):
    t0 = F0 + bar * BAR
    for p, b, d in notes:
        samp('recorder', 'recorder', t0 + b * B, p, d * B + .2, .5, .1, 1., attack=.05, release=.4)
        mbox(t0 + b * B, m(p) + 12, .42, -.2, .55)
for bar, p in enumerate(['F2', 'Bb1', 'C2', 'F2']):
    t0 = F0 + bar * BAR
    add(stems['harp'], S.note('harp', p, 2.4, .5), t0, .85, -.05)
    add(stems['harp'], S.note('harp', m(p) + 7, 1.6, .32), t0 + B, .6, .05)
    add(stems['harp'], S.note('harp', m(p) + 12, 1.6, .28), t0 + 2 * B, .55, .1)
# ukulele vuelve en mayor bajo el tema
for bar, ch in enumerate([F, Bb, C, F]): uke_bar(F0 + bar * BAR, ch, .3, -.35, .8)
# el dibujo escondido aparece: un destello de glockenspiel por cada trazo
ev = json.load(open(os.path.join(HERE, '..', 'events.json')))['ev']
for e in [e for e in ev if e['type'] == 'glint']:
    add(stems['glock'], S.note('glockenspiel', str(rng.choice(['C7', 'A6', 'F6', 'G6', 'D7'])), 1.4, .3), e['t'], .55, e.get('pan', 0))
# cierre: acorde de caja de música
for k, p in enumerate(['F4', 'A4', 'C5', 'F5']): mbox(39.6 + k * .09, p, .45, -.2 + k * .15, .7)

# ---------- mezcla ----------
gains = {'uke': .9, 'low': .75, 'toy': .6, 'glock': .65, 'recorder': .85, 'mbox': .8, 'harp': .75}
mix = sum(stems[k] * gains[k] for k in stems)
mix = S.room(mix, size=.4, mix=.18, damp=.45)
tt = np.arange(N) / SR
env = np.ones(N, np.float32)
a, b = int(28.8 * SR), int(29.0 * SR); env[a:b] = np.linspace(1, 0, b - a); env[b:int(31.5 * SR)] = 0   # silencio (la tele se apaga)
env *= np.clip((41.95 - tt) / 1.5, 0, 1).astype(np.float32)
mix *= env[:, None]
pk = np.abs(mix).max()
if pk > .9: mix *= .9 / pk
sf.write(os.path.join(HERE, 'score.wav'), mix.astype(np.float32), SR)
def rms(a, b): x = mix[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('dur', len(mix) / SR, 'peak', round(float(np.abs(mix).max()), 3))
for nm, a, b in [('A', 0, 5), ('B', 5, 9), ('C', 9, 13), ('D', 13, 28.8), ('silence', 29.0, 31.5), ('F', 32, 42)]:
    print(f'{nm:8s} {a:5.1f}-{b:5.1f}  rms {rms(a, b):7.1f} dB')
