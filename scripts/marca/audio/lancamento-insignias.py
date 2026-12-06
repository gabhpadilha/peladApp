"""Trilha orquestral do trailer de lançamento das insígnias (app/auth/marca/_videos/2026-12-lancamento-insignias.tsx).

Composta aqui, nota por nota, nos tempos dos cortes do vídeo (CUES, os mesmos de lá: mudou um, mude o outro), e tocada com
instrumentos de orquestra gravados do banco gratuito FluidR3_GM (licença MIT): cordas, contrabaixos, metais, trompas,
tímpanos, taikos, coral, harpa e glockenspiel. Sem bateria eletrônica e sem efeitos agudos (o dono do app, em 2026-12-06:
"queria algo mais orquestra", "essa batida seca e aguda não está boa"). Por baixo dos três impactos principais, só um grave
redondo, sem estalo.

Precisa de: fluidsynth e o banco (`apt-get install fluidsynth fluid-soundfont-gm`), `pip install mido`, numpy e scipy.

Uso:
  python3 scripts/marca/audio/lancamento-insignias.py docs/marca/videos/2026-12-lancamento-insignias/trilha.wav
  ffmpeg -i <video>.mp4 -i trilha.wav -c:v copy -c:a aac -b:a 192k -shortest <video-com-som>.mp4
"""

import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import mido
import numpy as np
from scipy.signal import butter, sosfilt

SOUNDFONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
RATE = 48000
DURATION = 45.0
TICKS = 480  # a 60 BPM, 1 segundo = 480 ticks: os tempos ficam em segundos.

CUES = {
    "reveal": 5.0,
    "title": 6.6,
    "how_to": [10.0, 12.85, 15.7, 18.55, 21.4, 24.25, 27.1],
    "breath": 29.95,
    "champion": 30.35,
    "champion_title": 31.2,
    "collections": 36.0,
    "collection_pops": [36.4, 36.7, 37.0],
    "card": 38.6,
    "land": [39.25, 39.7, 40.15],
    "end": 41.2,
    "end_slam": 42.0,
    "end_mark": 42.8,
}
CUT = CUES["how_to"][1] - CUES["how_to"][0]
EIGHTH = CUT / 8  # ostinato em colcheias: 8 por corte

# Canais e instrumentos (General MIDI).
STRINGS, BASSES, BRASS, HORNS, TIMPANI, CHOIR, TREMOLO, TAIKO, HARP, GLOCK, TROMBONE, CELLOS = range(12)
PROGRAMS = {STRINGS: 48, BASSES: 43, BRASS: 61, HORNS: 60, TIMPANI: 47, CHOIR: 52, TREMOLO: 44, TAIKO: 116, HARP: 46, GLOCK: 9, TROMBONE: 57, CELLOS: 42}
# O canal 9 é a bateria no GM: o canal CELLOS (11) não colide, e nenhum instrumento usa o 9.
CHANNEL = {name: (name if name < 9 else name + 1) for name in PROGRAMS}

NOTE = {}
for octave in range(0, 8):
    for index, name in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]):
        NOTE[f"{name}{octave}"] = 12 * (octave + 1) + index
NOTE.update({k.replace("A#", "Bb").replace("D#", "Eb").replace("G#", "Ab"): v for k, v in list(NOTE.items())})

events = []  # (tempo em s, prioridade, mensagem)


def note(instrument, at, length, pitches, velocity):
    for pitch in pitches if isinstance(pitches, (list, tuple)) else [pitches]:
        midi = NOTE[pitch] if isinstance(pitch, str) else pitch
        events.append((at, 1, mido.Message("note_on", channel=CHANNEL[instrument], note=midi, velocity=int(velocity))))
        events.append((at + length, 0, mido.Message("note_off", channel=CHANNEL[instrument], note=midi, velocity=0)))


def expression(instrument, start, end, low, high, steps=24):
    """Crescendo (ou diminuendo) pela expressão (CC 11)."""
    for step in range(steps + 1):
        at = start + (end - start) * step / steps
        value = low + (high - low) * step / steps
        events.append((at, 0, mido.Message("control_change", channel=CHANNEL[instrument], control=11, value=int(value))))


def roll(at, end, pitch, low, high):
    """Rufo de tímpano crescendo."""
    count = int((end - at) / 0.075)
    for step in range(count):
        note(TIMPANI, at + step * 0.075, 0.1, pitch, low + (high - low) * step / max(count - 1, 1))


def hit(at, velocity=118, timpani="D2"):
    """Impacto de orquestra: taikos e tímpano juntos."""
    note(TAIKO, at, 1.5, ["C2", "G2"], velocity)
    note(TIMPANI, at, 1.6, timpani, velocity)


CHORDS = {
    "Dm": ["D3", "F3", "A3", "D4"],
    "Bb": ["Bb2", "D3", "F3", "Bb3"],
    "F": ["F2", "C3", "F3", "A3"],
    "C": ["C3", "E3", "G3", "C4"],
    "Gm": ["G2", "D3", "G3", "Bb3"],
    "A": ["A2", "E3", "A3", "C#4"],
    "D": ["D3", "F#3", "A3", "D4"],
    "G": ["G2", "D3", "G3", "B3"],
    "Bm": ["B2", "F#3", "B3", "D4"],
}
ROOT = {"Dm": "D2", "Bb": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "D": "D2", "G": "G1", "Bm": "B1"}

# Volume inicial de cada instrumento.
for instrument in PROGRAMS:
    events.append((0, -1, mido.Message("program_change", channel=CHANNEL[instrument], program=PROGRAMS[instrument])))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=7, value=110)))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=91, value=70)))  # reverb
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=11, value=127)))

# ---------- 1. Teaser (0–5): cordas em trêmulo no grave, coração nos taikos, rufo até o clarão ----------
expression(TREMOLO, 0, 4.9, 25, 120)
note(TREMOLO, 0.2, 4.8, ["D2", "A2", "D3"], 90)
expression(BASSES, 0, 4.9, 40, 115)
note(BASSES, 0.2, 4.8, "D1", 100)
for at in (0.7, 1.7, 2.55, 3.25, 3.8, 4.25):
    note(TAIKO, at, 0.6, "C2", 62)
    note(TAIKO, at + 0.17, 0.5, "C2", 44)
roll(3.6, CUES["reveal"], "A1", 30, 110)

# ---------- 2. Revelação (5–10): impacto, metais em ré menor, título no Bb, dominante até o "como ganhar" ----------
hit(CUES["reveal"], 125)
note(BRASS, CUES["reveal"], 1.4, ["D3", "A3", "D4"], 120)
note(STRINGS, CUES["reveal"], 1.6, CHORDS["Dm"], 100)
note(BASSES, CUES["reveal"], 1.6, "D2", 110)
note(HORNS, CUES["reveal"] + 0.4, 1.2, "A3", 95)
hit(CUES["title"], 122, "Bb1")
note(BRASS, CUES["title"], 1.6, ["Bb2", "F3", "Bb3", "D4"], 122)
note(STRINGS, CUES["title"], 1.8, CHORDS["Bb"], 105)
note(BASSES, CUES["title"], 1.8, "Bb1", 112)
note(HORNS, CUES["title"], 1.6, "D4", 110)
note(CHOIR, CUES["title"], 3.3, ["D4", "F4", "Bb4"], 70)
note(STRINGS, 8.4, 1.6, CHORDS["A"], 95)
note(HORNS, 8.4, 1.6, "C#4", 100)
note(BASSES, 8.4, 1.6, "A1", 105)
roll(8.9, CUES["how_to"][0], "A1", 40, 115)

# ---------- 3. Como ganhar (10–29.95): ostinato de cordas graves, um acorde por corte, acento em cada corte ----------
PROGRESSION = ["Dm", "Bb", "F", "C", "Dm", "Gm", "A"]
MELODY = ["D4", "F4", "A4", "G4", "F4", "Bb3", "C#4"]
for index, (start, chord) in enumerate(zip(CUES["how_to"], PROGRESSION)):
    end = CUES["how_to"][index + 1] if index + 1 < len(CUES["how_to"]) else CUES["breath"]
    length = end - start
    # Acento do corte: taiko + tímpano + metais curtos.
    hit(start, 108, ROOT[chord])
    note(BRASS, start, 0.55, CHORDS[chord][1:], 104)
    # Cama de cordas e trompas.
    note(STRINGS, start, length, CHORDS[chord], 88)
    note(HORNS, start + 0.1, length - 0.15, MELODY[index], 84)
    # Ostinato: celli e contrabaixos em colcheias, acento a cada 2.
    for step in range(8):
        at = start + step * EIGHTH
        if at >= end - 0.02:
            break
        accent = 100 if step % 2 == 0 else 78
        note(CELLOS, at, EIGHTH * 0.8, [ROOT[chord].replace("1", "2") if ROOT[chord].endswith("1") else ROOT[chord]], accent)
        note(BASSES, at, EIGHTH * 0.8, ROOT[chord], accent - 8)
    # Taiko leve no meio do corte, para manter o pulso sem estalo.
    note(TAIKO, start + 4 * EIGHTH, 0.6, "C2", 70)
    if PROGRESSION[index] == "Gm":
        # Bola Murcha: o trombone triste, discreto.
        for step, pitch in enumerate(["A3", "Ab3", "G3", "F#3"]):
            note(TROMBONE, start + 0.5 + step * 0.32, 0.3 if step < 3 else 0.9, pitch, 74)
expression(STRINGS, CUES["how_to"][-1], CUES["breath"], 110, 127)
roll(28.4, CUES["breath"], "A1", 35, 120)

# ---------- 4. Respiro e Campeão do Mês (30.35–36): ré MAIOR, coral, metais em fanfarra ----------
hit(CUES["champion"], 127)
note(BRASS, CUES["champion"], 1.6, ["D3", "A3", "D4", "F#4"], 124)
note(CHOIR, CUES["champion"], 5.6, ["D4", "F#4", "A4", "D5"], 100)
note(STRINGS, CUES["champion"], 2.2, ["D3", "F#3", "A3", "D4", "F#4"], 110)
note(BASSES, CUES["champion"], 2.4, "D1", 115)
note(HORNS, CUES["champion"] + 0.3, 0.6, "A3", 110)
note(HORNS, CUES["champion"] + 0.9, 1.0, "D4", 112)
hit(CUES["champion_title"], 120, "G1")
note(BRASS, CUES["champion_title"], 1.0, ["G2", "D3", "G3", "B3"], 120)
note(HORNS, CUES["champion_title"], 1.0, "B3", 112)
note(BRASS, CUES["champion_title"] + 1.0, 1.6, ["D3", "A3", "D4", "F#4"], 118)
note(HORNS, CUES["champion_title"] + 1.0, 1.6, "A4", 112)
note(STRINGS, CUES["champion_title"], 4.6, ["D3", "A3", "D4", "F#4", "A4"], 100)
note(HARP, CUES["champion"] + 0.2, 0.2, "D5", 70)
for step, pitch in enumerate(["D4", "F#4", "A4", "D5", "F#5", "A5", "D6"]):
    note(HARP, CUES["champion"] + 0.25 + step * 0.06, 1.5, pitch, 72)
# Ostinato volta, em ré maior, até a carta.
for step in range(int((CUES["end"] - 33.2) / EIGHTH)):
    at = 33.2 + step * EIGHTH
    chord = "D" if at < CUES["collections"] else ("G" if at < CUES["card"] else ("Bm" if at < 40.0 else "A"))
    note(CELLOS, at, EIGHTH * 0.8, ROOT[chord].replace("1", "2"), 96 if step % 2 == 0 else 74)
    note(BASSES, at, EIGHTH * 0.8, ROOT[chord], 88 if step % 2 == 0 else 68)

# ---------- 5. Coleções e carta (36–41.2): glockenspiel e harpa, suaves ----------
note(STRINGS, CUES["collections"], 2.6, CHORDS["G"] + ["D4"], 92)
note(HORNS, CUES["collections"], 2.6, "B3", 88)
for at, pitch in zip(CUES["collection_pops"], ["D5", "F#5", "A5"]):
    note(GLOCK, at, 1.2, pitch, 58)
    note(HARP, at, 1.2, pitch.replace("5", "4"), 66)
note(TAIKO, CUES["collections"], 1.0, "C2", 90)
note(TIMPANI, CUES["collections"], 1.0, "G1", 90)
note(STRINGS, CUES["card"], 1.4, CHORDS["Bm"], 92)
note(STRINGS, 40.0, 1.2, CHORDS["A"], 96)
note(HORNS, CUES["card"], 2.6, "F#4", 90)
for at, top in zip(CUES["land"], ["A5", "D6", "F#6"]):
    for step, pitch in enumerate(["D5", "F#5", top]):
        note(HARP, at - 0.12 + step * 0.05, 1.0, pitch, 62)
    note(GLOCK, at, 1.0, top, 48)

# ---------- 6. Fechamento (41.2–45): tensão na dominante, impacto no "Ganhe a sua", acorde final ----------
expression(TREMOLO, CUES["end"], CUES["end_slam"], 50, 127, 12)
note(TREMOLO, CUES["end"], 0.8, ["A2", "E3", "A3", "C#4"], 100)
roll(CUES["end"], CUES["end_slam"], "A1", 40, 120)
hit(CUES["end_slam"], 124)
note(BRASS, CUES["end_slam"], 0.8, ["D3", "A3", "D4", "F4"], 122)
note(STRINGS, CUES["end_slam"], 0.8, CHORDS["Dm"], 110)
hit(CUES["end_mark"], 127)
note(TAIKO, CUES["end_mark"] + 0.25, 1.5, "C2", 100)
note(BRASS, CUES["end_mark"], 2.2, ["D2", "A2", "D3", "A3", "D4"], 124)
note(STRINGS, CUES["end_mark"], 2.2, ["D2", "A2", "D3", "F3", "A3", "D4"], 112)
note(CHOIR, CUES["end_mark"], 2.2, ["D4", "A4", "D5"], 100)
note(BASSES, CUES["end_mark"], 2.2, "D1", 120)

# ---------- MIDI → áudio ----------
events.sort(key=lambda item: (item[0], item[1]))
midi = mido.MidiFile(ticks_per_beat=TICKS)
track = mido.MidiTrack()
midi.tracks.append(track)
track.append(mido.MetaMessage("set_tempo", tempo=1_000_000))  # 60 BPM
cursor = 0
for at, _, message in events:
    tick = int(round(max(at, 0) * TICKS))
    track.append(message.copy(time=tick - cursor))
    cursor = tick

out = Path(sys.argv[1] if len(sys.argv) > 1 else "trilha.wav")
with tempfile.TemporaryDirectory() as folder:
    mid_path = Path(folder) / "trilha.mid"
    raw_path = Path(folder) / "orquestra.wav"
    midi.save(mid_path)
    subprocess.run(
        ["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(RATE), "-o", "synth.reverb.room-size=0.8", "-o", "synth.reverb.level=0.6", "-F", str(raw_path), SOUNDFONT, str(mid_path)],
        check=True,
    )
    with wave.open(str(raw_path)) as file:
        frames = np.frombuffer(file.readframes(file.getnframes()), dtype="<i2").reshape(-1, file.getnchannels()).astype(np.float64) / 32768

total = int(RATE * DURATION)
mix = np.zeros((total, 2))
mix[: min(total, len(frames))] = frames[:total]

# Grave redondo (sem estalo) por baixo dos três impactos principais.
for at, level in ((CUES["reveal"], 0.5), (CUES["champion"], 0.55), (CUES["end_mark"], 0.6)):
    tt = np.arange(int(RATE * 2.5)) / RATE
    freq = 30 + 40 * np.exp(-tt * 6)
    sub = np.sin(2 * np.pi * np.cumsum(freq) / RATE) * np.exp(-tt * 1.8) * np.minimum(1, tt / 0.01)
    start = int(at * RATE)
    mix[start : start + len(sub)] += (sub * level)[: total - start, None]

sos = butter(2, 28, btype="highpass", fs=RATE, output="sos")
mix = sosfilt(sos, mix, axis=0)
# Compressor suave: aproxima as partes calmas do clímax sem achatar os impactos.
level = np.sqrt(sosfilt(butter(1, 3, btype="lowpass", fs=RATE, output="sos"), np.mean(mix**2, axis=1)).clip(1e-12))
threshold = np.percentile(level, 60)
gain = np.where(level > threshold, (level / threshold) ** (1 / 3 - 1), 1.0)
mix *= gain[:, None]
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
fade = int(RATE * 1.5)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
mix *= 10 ** (-1 / 20)

with wave.open(str(out), "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(RATE)
    file.writeframes((mix * 32767).astype("<i2").tobytes())
print(out)
