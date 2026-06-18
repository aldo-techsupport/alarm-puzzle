import numpy as np
import wave, struct, os

SR = 44100
OUT = "/app/frontend/assets/sounds"
os.makedirs(OUT, exist_ok=True)

def write_wav(name, samples):
    samples = np.clip(samples, -1, 1)
    data = (samples * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("wrote", name, len(samples)/SR, "s")

def tone(freq, dur, vol=0.6):
    t = np.linspace(0, dur, int(SR*dur), False)
    return np.sin(2*np.pi*freq*t) * vol

def env(sig, a=0.005, r=0.02):
    n = len(sig)
    e = np.ones(n)
    ai = int(a*SR); ri = int(r*SR)
    if ai > 0: e[:ai] = np.linspace(0,1,ai)
    if ri > 0: e[-ri:] = np.linspace(1,0,ri)
    return sig*e

def silence(dur):
    return np.zeros(int(SR*dur))

# 1. Beep Klasik - classic double beep loop ~3s
seg = []
for _ in range(3):
    seg.append(env(tone(880, 0.18)))
    seg.append(silence(0.10))
    seg.append(env(tone(880, 0.18)))
    seg.append(silence(0.45))
write_wav("beep-klasik.wav", np.concatenate(seg))

# 2. Digital - rapid urgent beeps
seg = []
for _ in range(10):
    seg.append(env(tone(1200, 0.08, 0.5)))
    seg.append(silence(0.06))
seg.append(silence(0.4))
write_wav("digital.wav", np.concatenate(seg))

# 3. Lonceng - gentle chime arpeggio (C E G C)
notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25]
seg = []
for f in notes:
    n = env(tone(f, 0.35, 0.5) + tone(f*2, 0.35, 0.12), a=0.01, r=0.25)
    seg.append(n)
seg.append(silence(0.5))
write_wav("lonceng.wav", np.concatenate(seg))

# 4. Sirine - rising and falling siren ~3s
dur = 3.0
t = np.linspace(0, dur, int(SR*dur), False)
f = 600 + 400*np.sin(2*np.pi*0.8*t)
phase = 2*np.pi*np.cumsum(f)/SR
sig = np.sin(phase)*0.5
write_wav("sirine.wav", env(sig, a=0.05, r=0.05))

# 5. Lembut (gentle) - soft marimba-like for easy waking
notes = [392.0, 523.25, 659.25, 587.33]
seg = []
for f in notes:
    n = env(tone(f, 0.5, 0.4) + tone(f*3, 0.5, 0.05), a=0.02, r=0.4)
    seg.append(n)
    seg.append(silence(0.15))
seg.append(silence(0.6))
write_wav("lembut.wav", np.concatenate(seg))

print("done")
