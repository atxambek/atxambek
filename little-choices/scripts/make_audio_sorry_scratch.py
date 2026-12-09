#!/usr/bin/env python3
"""
SORRY — animatic scratch track built only from the six ElevenLabs signature effects
(public/audio/sorry_el): ping-pong hits sliced from rally_1 and synced to the on-screen ball,
brick thunks, the wall's crumble, the car in the rain, the birthday party and the spring garden.
Phase 4 replaces this with the full mix (synthesised palette + music).
Timing: shot starts from src/sorry/timeline.ts + the frame numbers used in src/sorry/*.tsx.
Output: out/sorry/scratch_el.wav (48 kHz stereo).
"""
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio_lib import SR, db, fft_filter, read_timeline, soft_lp, write_wav  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EL = os.path.join(ROOT, 'public', 'audio', 'sorry_el')
shots, T, TOTAL = read_timeline(os.path.join(ROOT, 'src', 'sorry', 'timeline.ts'))
N = int(round(TOTAL * SR))
mix = np.zeros((N, 2))
rng = np.random.default_rng(5)


def at(sid, fr):
    return T[sid][0] + fr / 30.0


def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(EL, name), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def cut(x, t0, t1, fi=0.005, fo=0.08):
    y = x[int(t0 * SR):int(t1 * SR)].copy()
    a, b = int(fi * SR), int(fo * SR)
    if a:
        y[:a] *= np.linspace(0, 1, a)
    if b:
        y[-b:] *= np.linspace(1, 0, b)
    return y


def peak1(x):
    m = np.abs(x).max()
    return x / m if m > 0 else x


def rms1(x):
    r = np.sqrt(np.mean(x ** 2))
    return x / r if r > 0 else x


def place(sig, t, gain_db=0.0, pan=0.0):
    p = max(-1.0, min(1.0, pan))
    l, r = np.cos((p + 1) * np.pi / 4) * np.sqrt(2), np.sin((p + 1) * np.pi / 4) * np.sqrt(2)
    i = int(round(t * SR))
    if i >= N:
        return
    s = sig[: N - i] * db(gain_db)
    mix[i:i + len(s), 0] += s * l
    mix[i:i + len(s), 1] += s * r


def bed(sig, t0, t1, rms_db, fade_in=0.8, fade_out=0.8):
    n = int((t1 - t0) * SR)
    reps = int(np.ceil(n / len(sig)))
    y = np.tile(sig, reps)[:n] if reps > 1 else sig[:n].copy()
    e = np.ones(n)
    a, b = int(fade_in * SR), int(fade_out * SR)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    place(rms1(y) * e, t0, rms_db)


def px(x):
    return (x - 960) / 1250


# ------------------------------------------------------------------ ping-pong hits sliced from rally_1
rally_src = load('rally_1.mp3')
hp = fft_filter(rally_src, 900, None)
hop = int(0.004 * SR)
env = np.array([np.abs(hp[i:i + hop]).max() for i in range(0, len(hp) - hop, hop)])
thr = env.max() * db(-20)
onsets, last = [], -1.0
for i in range(1, len(env)):
    if env[i] >= thr > env[i - 1] and i * hop / SR - last > 0.12:
        j = i + int(np.argmax(env[i:i + 6]))
        onsets.append(max(0.0, j * hop / SR - 0.006))
        last = i * hop / SR
TOCKS = [peak1(cut(rally_src, t, t + 0.17, 0.002, 0.09)) for t in onsets if t + 0.17 < len(rally_src) / SR]
print(f'rally_1: {len(TOCKS)} hits sliced')
_k = [0]


def tock(kind='hit'):
    s = TOCKS[_k[0] % len(TOCKS)] * db(3)
    _k[0] += 1
    if kind == 'bounce':
        return peak1(soft_lp(s, 3800, 2)) * db(-2.5)
    if kind == 'board':
        return peak1(soft_lp(s, 1700, 2))
    if kind == 'slap':
        return peak1(soft_lp(s, 1400, 2))
    if kind == 'edge':
        return peak1(fft_filter(s, 2200, None)) * db(-5)
    return s


def rally_events(sid, f0, P, c, xs0, xe0, fa, fb, gain=-14.0):
    """Paddle hits at integer t and table bounces at k = 0.66 (see anim.ts rally); t = (f - f0) / P + c."""
    n = int(np.floor((fa - f0) / P + c)) - 1
    while True:
        f_hit = f0 + P * (n - c)
        if f_hit >= fb:
            break
        toB = n % 2 == 0
        xs, xe = (xs0, xe0) if toB else (xe0, xs0)
        if fa <= f_hit < fb:
            place(tock('hit'), at(sid, f_hit), gain + rng.uniform(-1.5, 1), px(xs))
        f_b = f0 + P * (n + 0.66 - c)
        if fa <= f_b < fb:
            place(tock('bounce'), at(sid, f_b), gain + rng.uniform(-1.5, 1), px(xs + 0.66 * (xe - xs)))
        n += 1


HIT_A, HIT_B = 734, 1346

# ------------------------------------------------------------------ bricks and the crumble
BRICKS = [peak1(cut(load(f'brick_{i}.mp3'), 0, 0.85, 0.002, 0.35)) for i in range(1, 5)]
crumble4 = peak1(load('crumble_4.mp3'))
crumble3 = peak1(load('crumble_3.mp3'))


def brick(t, gain=-6.0, pan=0.0, i=0):
    place(BRICKS[i % 4], t, gain, pan)


# ================================================================== ACT 1
# S1 — the birthday party bed
party1 = load('party_1.mp3')
bed(party1, T['S1'][0], T['S1'][1], -32, fade_in=1.2, fade_out=0.25)
# S2 — the first serve; S3 — the rally in close-ups; S4 — the smash and the edge clip
rally_events('S2', 250, 26, 0.0, HIT_B, HIT_A, 250, 300)
rally_events('S3', 0, 30, 0.4, HIT_A, HIT_B, 0, 270)
rally_events('S4', 0, 24, 0.0, HIT_B, HIT_A, 0, 50)
place(tock('hit'), at('S4', 55), -8, px(HIT_A))
place(tock('edge'), at('S4', 66), -10, px(1270))
# S5 — the paddle slapped down, then the first brick rises out of the net
place(tock('slap'), at('S5', 176), -6, px(1190))
brick(at('S5', 318), -4, px(990), 0)
# S6 — Leo's car backs out into the rain and drives away
car = load('car_1.mp3')
c = cut(car, 4.0, 14.0, 0.05, 2.6)
place(c * np.linspace(1, 0.55, len(c)), at('S6', 18), -9, 0.1)

# ================================================================== ACT 2
brick(at('A2-Oct20', 148), -5, 0.0, 1)
# Nov 21 — the wall slams down between them, several bricks at once
for k, (df, g) in enumerate([(0, -3), (1.5, -6), (3.5, -8)]):
    brick(at('A2-Nov21', 192 + df), g, 0.0, 2 + k)
place(cut(crumble3, 0.0, 1.8, 0.002, 0.8), at('A2-Nov21', 193), -12, 0.0)
brick(at('A2-NYE', 60), -12, 0.0, 3)
# Feb 7 — Ben alone against the folded table half: paddle, bounce, board, bounce (period 40 from frame 10)
for m in range(8):
    base = 10 + 40 * m
    for df, kind, x in [(0, 'hit', 606), (14, 'bounce', 720), (22, 'board', 862), (32, 'bounce', 760)]:
        f = base + df
        if f < 300:
            place(tock(kind), at('A2-Feb7', f), -16 + rng.uniform(-1, 0.5), px(x * 0.5 + 240))
brick(at('A2-Feb7', 56), -12, 0.0, 0)

# ================================================================== ACT 3
# S7 — Max and Theo on the dining table with a row of books as the net; the smash; the thrown paddle
rally_events('S7', 0, 24, 0.0, 380, 820, 0, 97, gain=-16)
place(tock('hit'), at('S7', 104), -10, px(380))
place(tock('edge'), at('S7', 112), -12, px(760))
place(tock('slap'), at('S7', 290), -9, px(800))
place(tock('bounce'), at('S7', 296), -14, px(820))
brick(at('S7', 262), -12, 0.0, 1)

# ================================================================== ACT 4
brick(at('S12', 70), -12, 0.0, 2)
# S13 — Ben bounces the ball on his paddle while he waits; later the wall comes down
for f in range(60, 150, 18):
    place(tock('hit'), at('S13', f), -17 + rng.uniform(-1, 1), px(772))
brick(at('S13', 812), -6, px(1000), 0)
place(cut(crumble4, 0.0, 6.5, 0.002, 2.0), at('S13', 815), -5, px(1000))
# S14 — the rally is back (faster); S15 — it keeps going behind the boys in the doorway
rally_events('S14', 276, 20, 0.0, HIT_A, HIT_B, 276, 360, gain=-12)
rally_events('S15', 0, 20, 0.5, HIT_A, HIT_B, 0, 210, gain=-17)

# ================================================================== ACT 5
garden = load('garden_2.mp3')
bed(garden, T['S16'][0], T['S18'][1], -33, fade_in=1.5, fade_out=2.5)
# S16 — building Mom's barbecue from the old bricks
for m in range(10):
    brick(at('S16', 30 * m + 28), -15 + rng.uniform(-1.5, 1), px(1320), m)
for f in (78, 228):
    brick(at('S16', f), -10, px(1150), 2)
# S17 — the party at the long table; the boys' rally in the back; the wild shot
party2 = load('party_2.mp3')
bed(party2, T['S17'][0], T['S18'][1], -39, fade_in=1.0, fade_out=2.5)
for f in list(range(0, 196, 22)) + list(range(300, 360, 22)):
    k = (f if f < 196 else f - 300) // 22
    place(tock('hit'), at('S17', f), -19 + rng.uniform(-1, 1), px(1080 if k % 2 == 0 else 1460))
place(tock('hit'), at('S17', 196), -11, px(1080))
# S18 — the rally keeps its rhythm as we pull back
for f in range(18, 240, 22):
    place(tock('hit'), at('S18', f), -22 - 4 * (f / 240), px(1100))

out = os.path.join(ROOT, 'out', 'sorry')
os.makedirs(out, exist_ok=True)
pk = np.abs(mix).max()
mix *= db(-3) / pk
write_wav(os.path.join(out, 'scratch_el.wav'), mix)
print(f'wrote out/sorry/scratch_el.wav ({TOTAL:.1f} s, peak normalised to -3 dBFS)')
