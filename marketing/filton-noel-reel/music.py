# Original warm Christmas music bed for the Filton reel (pure stdlib, no samples).
# Fingerpicked guitar (Karplus-Strong), glockenspiel melody, soft strings, light sleigh bells.
# Writes assets/music-dry.wav; build adds reverb. 90 BPM, D major, ~18.5 s.
import math, random, struct, wave, os
random.seed(3)
SR = 44100
BPM = 90; BEAT = 60 / BPM; BAR = 4 * BEAT
DUR = 18.6
N = int(SR * DUR)
L = [0.0] * N; R = [0.0] * N

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def put(i0, buf, g, pan):
    gl = g * math.cos((pan + 1) * math.pi / 4); gr = g * math.sin((pan + 1) * math.pi / 4)
    for k, v in enumerate(buf):
        i = i0 + k
        if i >= N: break
        L[i] += v * gl; R[i] += v * gr

def pluck(m, length=2.2, bright=0.5):
    f = hz(m); p = max(2, int(SR / f)); n = int(SR * length)
    ring = [random.uniform(-1, 1) for _ in range(p)]
    # soften the attack: low-pass the initial noise
    for _ in range(2 if bright < 0.6 else 1):
        ring = [(ring[i] + ring[i - 1]) * 0.5 for i in range(p)]
    out = []; prev = 0.0; decay = 0.996
    for k in range(n):
        v = ring[k % p]
        nv = decay * (bright * v + (1 - bright) * prev) if False else decay * 0.5 * (v + ring[(k + 1) % p])
        ring[k % p] = nv; prev = v
        out.append(v)
    return out

def glock(m, length=1.8):
    f = hz(m); n = int(SR * length); out = []
    for k in range(n):
        t = k / SR
        out.append((math.sin(2*math.pi*f*t) + 0.35*math.sin(2*math.pi*f*2.76*t)*math.exp(-t*6)
                    + 0.12*math.sin(2*math.pi*f*5.4*t)*math.exp(-t*12)) * math.exp(-t*2.6) * min(1, t*400))
    return out

def pad(ms, length):
    n = int(SR * length); out = [0.0] * n
    for m in ms:
        for det in (-0.12, 0.12):
            f = hz(m) * 2 ** (det / 12); ph = random.random() * 6.28
            for k in range(n):
                t = k / SR
                # warm string-ish: fundamental + soft 2nd/3rd harmonics
                out[k] += (math.sin(2*math.pi*f*t+ph) + 0.3*math.sin(4*math.pi*f*t+ph) + 0.12*math.sin(6*math.pi*f*t+ph))
    att, rel = 0.9, 1.0
    for k in range(n):
        t = k / SR
        env = min(1, t / att) * min(1, (length - t) / rel)
        out[k] *= env * 0.05
    return out

def jingle(length=0.18):
    n = int(SR * length); out = []; y1 = y2 = 0.0
    for k in range(n):
        t = k / SR; x = random.uniform(-1, 1)
        y = x - 1.6 * y1 - 0.81 * y2  # crude high-pass/resonance
        y2, y1 = y1, y
        out.append(y * 0.08 * math.exp(-t * 22) * (1 + 0.6 * math.sin(2*math.pi*38*t)))
    return out

# D – Bm – G – A | D – Bm – G – A – D   (MIDI)
chords = [
    (50, [62, 66, 69, 74]),  # D
    (47, [62, 66, 71, 74]),  # Bm
    (43, [62, 67, 71, 74]),  # G
    (45, [61, 64, 69, 73]),  # A
    (50, [62, 66, 69, 74]),
    (47, [62, 66, 71, 74]),
    (43, [62, 67, 71, 74]),
    (45, [61, 64, 69, 76]),  # A (lift)
]
pick = [0, 2, 1, 3, 2, 1, 3, 2]  # eighth-note pattern over the upper voices
for b, (bass, up) in enumerate(chords):
    t0 = b * BAR
    put(int(t0 * SR), pluck(bass, 3.0), 0.55, -0.1)
    put(int((t0 + 2 * BEAT) * SR), pluck(bass + 7, 2.0), 0.3, -0.1)
    for e, idx in enumerate(pick):
        tt = t0 + e * BEAT / 2 + random.uniform(-0.008, 0.008)
        put(int(tt * SR), pluck(up[idx], 1.8), 0.22 + 0.04 * (e % 2 == 0), 0.15)
    # strings enter on bar 3
    if b >= 2:
        put(int(t0 * SR), pad([bass + 12] + up[:3], BAR + 0.6), 1.0, 0.0)
    # sleigh bells, soft, on 2 and 4 from bar 3
    if b >= 2:
        for q in (1, 3):
            put(int((t0 + q * BEAT) * SR), jingle(), 1.0, 0.45)
# final resolving D chord
tf = 8 * BAR
put(int(tf * SR), pluck(38, 3.5), 0.5, -0.1)
for k, m in enumerate([50, 57, 62, 66, 69]):
    put(int((tf + k * 0.045) * SR), pluck(m, 3.0), 0.2, 0.1)
put(int(tf * SR), pad([50, 62, 66, 69], 3.0), 1.0, 0.0)

# glockenspiel melody (beats from start)
mel = [(1.0, 78), (2.0, 81), (3.0, 78), (5.0, 78), (6.0, 76), (7.0, 74),
       (9.0, 74), (10.0, 76), (11.0, 79), (13.0, 76), (14.0, 74), (15.0, 73),
       (17.0, 78), (18.0, 81), (19.0, 83), (21.0, 81), (22.0, 78), (23.0, 74),
       (25.0, 79), (26.0, 78), (27.0, 76), (29.0, 76), (30.0, 78), (31.0, 81), (32.0, 86)]
for beat, m in mel:
    put(int(beat * BEAT * SR), glock(m, 2.2 if beat == 32.0 else 1.6), 0.16, 0.3)

peak = max(max(abs(v) for v in L), max(abs(v) for v in R))
g = 0.85 / peak
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'music-dry.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<hh', int(L[i] * g * 32767), int(R[i] * g * 32767)) for i in range(N)))
print(out, DUR)
