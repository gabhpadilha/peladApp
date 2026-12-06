"""Trilha orquestral do trailer de lançamento das insígnias (app/auth/marca/_videos/2026-12-lancamento-insignias.tsx).

Composta aqui, nota por nota, nos tempos dos cortes do vídeo (CUES, os mesmos de lá: mudou um, mude o outro), e tocada com
instrumentos gravados do banco gratuito FluidR3_GM (licença MIT): cordas, harpa, piano, flauta, celesta, vozes e trompa.
Só música de fundo, suave, sem efeitos sonoros (o dono do app, em 2026-12-06: "queria algo mais orquestra", "só uma
música de fundo" e "algo mais harmonioso").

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

# Canais e instrumentos (General MIDI): conjunto de câmara, suave.
STRINGS, CELLOS, BASSES, HARP, PIANO, FLUTE, HORNS, OOHS, CELESTA = range(9)
PROGRAMS = {STRINGS: 49, CELLOS: 42, BASSES: 43, HARP: 46, PIANO: 0, FLUTE: 73, HORNS: 60, OOHS: 53, CELESTA: 8}
CHANNEL = {name: name for name in PROGRAMS}  # 0 a 8: o canal 9 (bateria) fica de fora.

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
    "Em": ["E3", "G3", "B3", "E4"],
}
ROOT = {"Dm": "D2", "Bb": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "D": "D2", "G": "G1", "Bm": "B1", "Em": "E2"}

# Volume inicial de cada instrumento.
for instrument in PROGRAMS:
    events.append((0, -1, mido.Message("program_change", channel=CHANNEL[instrument], program=PROGRAMS[instrument])))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=7, value=110)))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=91, value=70)))  # reverb
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=11, value=127)))

# ---------- Arranjo: música de fundo suave e harmoniosa ----------
# Pedidos do dono (2026-12-06): "só uma música de fundo, uma orquestra" e, depois, "acho que você tentou fazer algo épico
# demais, dá pra fazer algo mais harmonioso". Conjunto de câmara (cordas lentas, harpa, piano, flauta), si menor indo para
# ré maior, dinâmica baixa; sem metais fortes, sem tímpano e sem coral alto. A música acompanha o vídeo sem marcar os cortes.

BEAT = CUT / 4


def pad(start, end, chord, velocity=62, cello=True):
    note(STRINGS, start, end - start + 0.15, CHORDS[chord], velocity)
    if cello:
        note(CELLOS, start, end - start + 0.1, ROOT[chord].replace("1", "2") if ROOT[chord].endswith("1") else ROOT[chord], velocity - 6)
        note(BASSES, start, end - start + 0.1, ROOT[chord], velocity - 14)


def arpeggio(start, end, chord, velocity=56):
    """Harpa em colcheias subindo e descendo pelo acorde: o pulso da música."""
    tones = CHORDS[chord][1:] + [CHORDS[chord][2].replace("3", "4").replace("2", "3")]
    shape = tones + tones[-2:0:-1]
    step = 0
    while start + step * EIGHTH < end - 0.02:
        pitch = shape[step % len(shape)]
        note(HARP, start + step * EIGHTH, EIGHTH * 2.2, pitch, velocity - (0 if step % 4 == 0 else 8))
        step += 1


def phrase(instrument, start, notes, velocity=66):
    """Melodia: (nota, batidas a partir do começo, duração em batidas)."""
    for pitch, beat, length in notes:
        note(instrument, start + beat * BEAT, length * BEAT, pitch, velocity)


# 1. Abertura (0–5): cordas lentas em si menor, crescendo de leve; celesta pontua.
expression(STRINGS, 0, 5.0, 40, 100)
pad(0.2, 5.0, "Bm", 58)
for at, pitch in ((1.2, "F#5"), (2.6, "D5"), (3.8, "B4")):
    note(CELESTA, at, 1.5, pitch, 44)

# 2. Revelação (5–10): sol maior e ré maior, a harpa começa.
pad(5.0, 7.85, "G", 66)
arpeggio(5.0, 7.85, "G", 52)
note(OOHS, 5.0, 5.0, ["B3", "D4"], 46)
pad(7.85, 10.0, "D", 66)
arpeggio(7.85, 10.0, "D", 54)
phrase(FLUTE, 6.3, [("D5", 0, 1.5), ("E5", 1.5, 0.5), ("F#5", 2, 2.6)], 60)

# 3. Como ganhar (10–29.95): vi–IV–I–V, harpa no pulso, o piano canta a melodia.
PROGRESSION = ["Bm", "G", "D", "A", "Bm", "G", "A"]
MELODY = [
    [("B4", 0, 2), ("D5", 2, 1), ("C#5", 3, 1)],
    [("B4", 0, 2), ("A4", 2, 1), ("G4", 3, 1)],
    [("F#4", 0, 2), ("A4", 2, 1), ("D5", 3, 1)],
    [("C#5", 0, 3), ("E5", 3, 1)],
    [("D5", 0, 2), ("C#5", 2, 1), ("B4", 3, 1)],
    [("B4", 0, 2), ("D5", 2, 1), ("G5", 3, 1)],
    [("E5", 0, 2), ("C#5", 2, 1), ("A4", 3, 1.6)],
]
for index, (start, chord) in enumerate(zip(CUES["how_to"], PROGRESSION)):
    end = CUES["how_to"][index + 1] if index + 1 < len(CUES["how_to"]) else CUES["breath"]
    pad(start, end, chord, 64)
    arpeggio(start, end, chord, 56)
    phrase(PIANO, start, MELODY[index], 62)

# 4. Campeão do Mês (30.35–36): ré maior aberto, flauta com o tema, vozes suaves e trompa de longe.
pad(CUES["champion"], 33.2, "D", 72)
arpeggio(CUES["champion"], 33.2, "D", 60)
note(OOHS, CUES["champion"], 5.6, ["D4", "F#4", "A4"], 58)
note(HORNS, CUES["champion"], 2.8, ["D3", "A3"], 50)
phrase(FLUTE, CUES["champion"], [("A5", 0, 1.5), ("F#5", 1.5, 0.5), ("D5", 2, 2)], 70)
pad(33.2, CUES["collections"], "G", 70)
arpeggio(33.2, CUES["collections"], "G", 58)
note(HORNS, 33.2, 2.8, ["G2", "D3"], 48)
phrase(FLUTE, 33.2, [("B5", 0, 1.5), ("A5", 1.5, 0.5), ("G5", 2, 2)], 68)

# 5. Coleções e carta (36–41.2): leve, a celesta brilha nas insígnias.
pad(CUES["collections"], CUES["card"], "D", 64)
arpeggio(CUES["collections"], CUES["card"], "D", 54)
for at, pitch in zip(CUES["collection_pops"], ["D6", "F#6", "A6"]):
    note(CELESTA, at, 1.0, pitch, 40)
pad(CUES["card"], 40.0, "Em", 62)
arpeggio(CUES["card"], 40.0, "Em", 52)
pad(40.0, CUES["end"], "A", 64)
arpeggio(40.0, CUES["end"], "A", 54)
phrase(PIANO, CUES["card"], [("G5", 0, 1), ("F#5", 1, 1), ("E5", 2, 1)], 58)
phrase(PIANO, 40.0, [("C#5", 0, 1.5), ("E5", 1.5, 0.5)], 58)

# 6. Fechamento (41.2–45): sol maior e o acorde final de ré, que se apaga.
pad(CUES["end"], CUES["end_mark"], "G", 66)
arpeggio(CUES["end"], CUES["end_mark"], "G", 54)
phrase(FLUTE, CUES["end"], [("B5", 0, 1), ("A5", 1, 1)], 62)
note(STRINGS, CUES["end_mark"], 2.2, ["D3", "A3", "D4", "F#4"], 68)
note(CELLOS, CUES["end_mark"], 2.2, "D2", 62)
note(BASSES, CUES["end_mark"], 2.2, "D1", 54)
note(OOHS, CUES["end_mark"], 2.2, ["F#4", "A4"], 52)
note(PIANO, CUES["end_mark"], 2.2, ["D4", "A4", "D5", "F#5"], 58)
note(HARP, CUES["end_mark"], 2.2, ["D3", "A3", "D4"], 56)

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

sos = butter(2, 28, btype="highpass", fs=RATE, output="sos")
mix = sosfilt(sos, mix, axis=0)
# Compressor suave: aproxima as partes calmas do clímax sem achatar os impactos.
level = np.sqrt(sosfilt(butter(1, 3, btype="lowpass", fs=RATE, output="sos"), np.mean(mix**2, axis=1)).clip(1e-12))
threshold = np.percentile(level, 60)
gain = np.where(level > threshold, (level / threshold) ** (1 / 3 - 1), 1.0)
mix *= gain[:, None]
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = int(RATE * 1.5)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
mix *= 10 ** (-3 / 20)  # música de fundo: um pouco abaixo do máximo

with wave.open(str(out), "wb") as file:
    file.setnchannels(2)
    file.setsampwidth(2)
    file.setframerate(RATE)
    file.writeframes((mix * 32767).astype("<i2").tobytes())
print(out)
