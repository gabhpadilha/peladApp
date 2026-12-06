"""Trilha e efeitos do trailer de lançamento das insígnias (app/auth/marca/_videos/2026-12-lancamento-insignias.tsx).

Tudo sintetizado aqui (sem custo e sem direitos de terceiros): um drone de suspense em ré menor, batida no ritmo dos cortes
do "como ganhar", pancadas graves nos impactos, brilho metálico quando a insígnia aparece, "whoosh" quando ela voa até a
carta, e um acorde maior (dourado) no Campeão do Mês. Os tempos em CUES são os mesmos do vídeo: mudou lá, mude aqui.

Uso:
  python3 scripts/marca/audio/lancamento-insignias.py docs/marca/videos/2026-12-lancamento-insignias/trilha.wav
  ffmpeg -i <video>.mp4 -i trilha.wav -c:v copy -c:a aac -b:a 192k -shortest <video-com-som>.mp4
"""

import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

RATE = 48000
DURATION = 45.0

CUES = {
    "reveal": 5.0,
    "title": 6.6,
    "how_to": [10.0, 12.85, 15.7, 18.55, 21.4, 24.25, 27.1],
    "breath": 29.95,
    "champion": 30.35,
    "champion_title": 31.2,
    "collections": 36.0,
    "collection_pops": [36.1, 36.4, 36.7, 37.0],
    "card": 38.6,
    "fly": [38.95, 39.4, 39.85],
    "end": 41.2,
    "end_slam": 42.0,
    "end_mark": 42.8,
}
BEAT = (CUES["how_to"][1] - CUES["how_to"][0]) / 4  # 4 batidas por corte (~84 BPM)

rng = np.random.default_rng(1225)
mix = np.zeros((int(RATE * DURATION), 2))


def t_axis(seconds):
    return np.arange(int(RATE * seconds)) / RATE


def filt(signal, kind, freq, order=4):
    sos = butter(order, freq, btype=kind, fs=RATE, output="sos")
    return sosfilt(sos, signal)


def place(at, mono=None, stereo=None, gain=1.0, pan=0.0):
    """Soma um som no instante `at` (s). `pan` de -1 (esquerda) a 1 (direita)."""
    if stereo is None:
        left = mono * np.sqrt((1 - pan) / 2) * np.sqrt(2)
        right = mono * np.sqrt((1 + pan) / 2) * np.sqrt(2)
        stereo = np.stack([left, right], axis=1)
    start = int(at * RATE)
    if start >= len(mix):
        return
    end = min(len(mix), start + len(stereo))
    mix[start:end] += stereo[: end - start] * gain


def envelope(n, attack, release, total=None):
    length = n / RATE if total is None else total
    tt = np.arange(n) / RATE
    env = np.minimum(1, tt / max(attack, 1e-4))
    env *= np.clip((length - tt) / max(release, 1e-4), 0, 1)
    return env


def saw(freq, tt, harmonics=18):
    out = np.zeros_like(tt)
    for k in range(1, harmonics + 1):
        out += np.sin(2 * np.pi * freq * k * tt) / k
    return out


def reverb(stereo, seconds=2.4, wet=0.3):
    n = int(RATE * seconds)
    decay = np.exp(-np.arange(n) / RATE * 3.2)
    out = np.zeros_like(stereo)
    for ch in range(2):
        ir = rng.standard_normal(n) * decay
        ir = filt(ir, "lowpass", 5000, 2)
        ir /= np.sqrt(np.sum(ir**2))
        out[:, ch] = fftconvolve(stereo[:, ch], ir)[: len(stereo)]
    return stereo * (1 - wet) + out * wet * 1.6


# ---------- Instrumentos ----------


def drone(start, end, notes, level, cutoff, swell=2.0):
    tt = t_axis(end - start)
    out = np.zeros_like(tt)
    for note in notes:
        for detune in (-0.35, 0.0, 0.4):
            out += saw(note + detune, tt, 10)
    out = filt(out, "lowpass", cutoff, 2)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.18 * tt)
    out *= lfo * envelope(len(tt), swell, 1.2)
    out /= np.max(np.abs(out)) + 1e-9
    stereo = np.stack([out, np.roll(out, 900)], axis=1)
    place(start, stereo=stereo, gain=level)


def kick(at, level=0.9, low=45.0, length=0.45):
    tt = t_axis(length)
    freq = low + (130 - low) * np.exp(-tt * 28)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    body = np.sin(phase) * np.exp(-tt * 7)
    click = filt(rng.standard_normal(len(tt)), "highpass", 2500) * np.exp(-tt * 180) * 0.25
    place(at, (body + click), gain=level)


def snare(at, level=0.35):
    tt = t_axis(0.3)
    noise = filt(rng.standard_normal(len(tt)), "bandpass", [900, 6000], 2) * np.exp(-tt * 16)
    tone = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 25) * 0.5
    place(at, noise + tone, gain=level)


def hat(at, level=0.08, pan=0.3):
    tt = t_axis(0.08)
    noise = filt(rng.standard_normal(len(tt)), "highpass", 7000) * np.exp(-tt * 70)
    place(at, noise, gain=level, pan=pan)


def boom(at, level=1.0, length=2.6):
    tt = t_axis(length)
    freq = 32 + 70 * np.exp(-tt * 9)
    body = np.sin(2 * np.pi * np.cumsum(freq) / RATE) * np.exp(-tt * 1.6)
    rumble = filt(rng.standard_normal(len(tt)), "lowpass", 260) * np.exp(-tt * 2.2) * 0.9
    crack = filt(rng.standard_normal(len(tt)), "bandpass", [1500, 8000], 2) * np.exp(-tt * 30) * 0.5
    sig = body + rumble + crack
    sig /= np.max(np.abs(sig))
    place(at, sig, gain=level)


def riser(end, length, level=0.35):
    tt = t_axis(length)
    progress = tt / length
    noise = rng.standard_normal(len(tt))
    # Banda que sobe: mistura do ruído grave para o agudo conforme avança.
    low = filt(noise, "bandpass", [200, 900], 2)
    mid = filt(noise, "bandpass", [900, 3000], 2)
    high = filt(noise, "bandpass", [3000, 9000], 2)
    out = low * np.clip(1 - 2 * progress, 0, 1) + mid * (1 - np.abs(2 * progress - 1)) + high * np.clip(2 * progress - 1, 0, 1)
    tone = np.sin(2 * np.pi * np.cumsum(110 + 330 * progress**2) / RATE) * 0.25
    sig = (out * 0.8 + tone) * progress**2.2
    place(end - length, sig, gain=level)


def whoosh(at, level=0.4, pan=0.0):
    tt = t_axis(0.45)
    progress = tt / 0.45
    noise = filt(rng.standard_normal(len(tt)), "bandpass", [600, 5000], 2)
    sig = noise * np.sin(np.pi * progress) ** 2
    place(at - 0.25, sig, gain=level, pan=pan)


def shimmer(at, level=0.16, base=1800.0):
    tt = t_axis(1.6)
    ratios = [1.0, 1.51, 2.27, 2.93, 3.71, 4.6]
    left = np.zeros_like(tt)
    right = np.zeros_like(tt)
    for k, ratio in enumerate(ratios):
        decay = np.exp(-tt * (2.2 + k * 0.6))
        left += np.sin(2 * np.pi * base * ratio * tt) * decay / (k + 1)
        right += np.sin(2 * np.pi * base * ratio * 1.003 * tt + 0.7) * decay / (k + 1)
    attack = np.minimum(1, tt / 0.004)
    place(at, stereo=np.stack([left * attack, right * attack], axis=1), gain=level)


def lock(at, level=0.3):
    tt = t_axis(0.12)
    sig = np.sin(2 * np.pi * 1300 * tt) * np.exp(-tt * 60) + filt(rng.standard_normal(len(tt)), "highpass", 3000) * np.exp(-tt * 120) * 0.4
    place(at, sig, gain=level)


def heartbeat(at, level=0.7):
    kick(at, level=level, low=40, length=0.35)
    kick(at + 0.16, level=level * 0.6, low=38, length=0.3)


def pad(start, end, notes, level, cutoff=2400, attack=1.2):
    tt = t_axis(end - start)
    out = np.zeros_like(tt)
    for note in notes:
        for detune in (-0.6, 0.0, 0.7):
            out += saw(note + detune, tt, 12)
    out = filt(out, "lowpass", cutoff, 2)
    out *= envelope(len(tt), attack, 1.5)
    out /= np.max(np.abs(out)) + 1e-9
    place(start, stereo=np.stack([out, np.roll(out, 1400)], axis=1), gain=level)


# ---------- Arranjo ----------

D1, A1, D2, F2, A2, D3, FS3, A3, D4 = 36.71, 55.0, 73.42, 87.31, 110.0, 146.83, 185.0, 220.0, 293.66

# Suspense: drone grave em ré menor por quase todo o vídeo, mais aberto depois da revelação.
drone(0.0, 30.2, [D1, A1, D2, F2], level=0.22, cutoff=320, swell=3.0)
drone(5.0, 30.0, [D3, F2 * 2, A2 * 2], level=0.07, cutoff=1400, swell=1.0)
drone(30.35, 45.0, [D1, A1, D2], level=0.2, cutoff=380, swell=0.3)

# Teaser: coração acelerando e um riser até o clarão.
for at in (0.7, 1.7, 2.55, 3.25, 3.8, 4.25, 4.6):
    heartbeat(at, level=0.55)
riser(CUES["reveal"], 2.4, level=0.4)

# Revelação: pancada, brilho, título com impacto.
boom(CUES["reveal"], level=1.0)
shimmer(CUES["reveal"] + 0.05, level=0.2, base=1500)
boom(CUES["title"], level=0.75, length=1.8)
shimmer(CUES["title"], level=0.12, base=2100)
riser(CUES["how_to"][0], 1.6, level=0.25)

# Como ganhar: batida no ritmo dos cortes; cada corte tem pancada e brilho.
time = CUES["how_to"][0]
beat_index = 0
while time < CUES["breath"] - 0.05:
    kick(time, level=0.8)
    if beat_index % 2 == 1:
        snare(time, level=0.3)
    hat(time + BEAT / 2, level=0.07, pan=0.35 if beat_index % 2 else -0.35)
    # Baixo pulsando na tônica (e na quinta no fim de cada corte).
    tt = t_axis(BEAT * 0.9)
    note = A1 if beat_index % 4 == 3 else D2
    bass = filt(saw(note, tt, 8), "lowpass", 400, 2) * np.exp(-tt * 3.5)
    place(time, bass, gain=0.22)
    time += BEAT
    beat_index += 1
for index, at in enumerate(CUES["how_to"]):
    boom(at, level=0.55, length=1.2)
    shimmer(at + 0.02, level=0.14, base=1700 + index * 120)
    if index == 5:  # Bola Murcha: um "fom-fom" desanimado em vez do brilho.
        tt = t_axis(0.9)
        sad = np.sin(2 * np.pi * np.cumsum(220 - 90 * tt) / RATE) * np.exp(-tt * 3)
        place(at + 0.35, sad, gain=0.12)

# Respiro e clímax dourado.
riser(CUES["breath"], 1.8, level=0.45)
boom(CUES["champion"], level=1.0, length=3.0)
shimmer(CUES["champion"] + 0.05, level=0.24, base=1400)
pad(CUES["champion"], 36.4, [D3, FS3, A3, D4], level=0.16)
boom(CUES["champion_title"], level=0.7, length=1.8)
shimmer(CUES["champion_title"], level=0.16, base=2400)

# Batida volta, mais cheia, até o fim da carta.
time = CUES["champion"] + 2 * BEAT
beat_index = 0
while time < CUES["end"] - 0.05:
    kick(time, level=0.75)
    if beat_index % 2 == 1:
        snare(time, level=0.32)
    hat(time + BEAT / 2, level=0.08, pan=0.35 if beat_index % 2 else -0.35)
    hat(time + BEAT / 4, level=0.04)
    tt = t_axis(BEAT * 0.9)
    bass = filt(saw(D2, tt, 8), "lowpass", 420, 2) * np.exp(-tt * 3.5)
    place(time, bass, gain=0.22)
    time += BEAT
    beat_index += 1

# Coleções e carta.
for at in CUES["collection_pops"][1:]:
    shimmer(at, level=0.12, base=2000)
    kick(at, level=0.4, low=60, length=0.2)
for index, at in enumerate(CUES["fly"]):
    whoosh(at + 0.3, level=0.45, pan=(index - 1) * 0.5)
    lock(at + 0.3, level=0.32)
    shimmer(at + 0.3, level=0.1, base=2600)

# Fechamento: tensão, pancada no "Ganhe a sua", boom final e silêncio.
riser(CUES["end_slam"], 0.8, level=0.3)
boom(CUES["end_slam"], level=0.9, length=1.6)
boom(CUES["end_mark"], level=1.0, length=3.2)
shimmer(CUES["end_mark"], level=0.2, base=1600)

# ---------- Mixagem ----------
mix = reverb(mix, wet=0.22)
mix = filt(mix.T, "highpass", 25, 2).T
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.6) / np.tanh(1.6)
fade = int(RATE * 1.2)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix *= 10 ** (-1 / 20)

out = sys.argv[1] if len(sys.argv) > 1 else "trilha.wav"
with wave.open(out, "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(RATE)
    file.writeframes((mix * 32767).astype("<i2").tobytes())
print(out)
