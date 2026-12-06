"""Trilha orquestral do trailer de lançamento das insígnias (app/auth/marca/_videos/2026-12-lancamento-insignias.tsx).

Composta aqui, nota por nota, nos tempos dos cortes do vídeo (CUES, os mesmos de lá: mudou um, mude o outro), e tocada com
instrumentos de orquestra gravados do banco gratuito FluidR3_GM (licença MIT): cordas, contrabaixos, metais, trompas,
tímpanos e coral. Só música de fundo, sem efeitos sonoros, com as notas ligadas (legato) (o dono do app, em 2026-12-06: "queria algo mais orquestra",
"essa batida seca e aguda não está boa" e, depois, "só uma música de fundo, uma orquestra ficaria melhor").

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
EIGHTH = CUT / 8

# Canais e instrumentos (General MIDI).
STRINGS, BASSES, BRASS, HORNS, TIMPANI, CHOIR, TREMOLO, TAIKO, HARP, GLOCK, TROMBONE, CELLOS = range(12)
PROGRAMS = {STRINGS: 49, BASSES: 43, BRASS: 61, HORNS: 60, TIMPANI: 47, CHOIR: 52, TREMOLO: 44, TAIKO: 116, HARP: 46, GLOCK: 9, TROMBONE: 57, CELLOS: 42}
# O canal 9 é a bateria no GM: o canal CELLOS (11) não colide, e nenhum instrumento usa o 9.
CHANNEL = {name: (name if name < 9 else name + 1) for name in PROGRAMS}
LEGATO = {STRINGS, BRASS, HORNS, CHOIR, TREMOLO, CELLOS}
# Ataque mais leve nas notas longas (a força alta toca a amostra mais "atacada"); o volume volta pelo CC 7.
SOFT_ATTACK = 0.78

NOTE = {}
for octave in range(0, 8):
    for index, name in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]):
        NOTE[f"{name}{octave}"] = 12 * (octave + 1) + index
NOTE.update({k.replace("A#", "Bb").replace("D#", "Eb").replace("G#", "Ab"): v for k, v in list(NOTE.items())})

events = []  # (tempo em s, prioridade, mensagem)


notes = []  # (instrumento, início, duração, nota MIDI, força); viram eventos no fim, já ligados (legato)

# Instrumentos que seguram notas: ligam uma nota na outra (sem buraco nem ataque novo na mesma nota) e cada nota invade
# um pouco a seguinte, para os acordes se trocarem sem tranco (pedido do dono do app em 2026-12-06: "as transições entre
# notas estão muito bruscas").
LEGATO_OVERLAP = 0.8  # 2ª rodada de ajuste do dono ("ainda está muito brusca"): as notas se cruzam por quase 1 s


def note(instrument, at, length, pitches, velocity):
    for pitch in pitches if isinstance(pitches, (list, tuple)) else [pitches]:
        midi = NOTE[pitch] if isinstance(pitch, str) else pitch
        notes.append((instrument, at, length, midi, int(velocity)))


def flush_notes():
    """Liga as notas longas e gera os eventos MIDI."""
    by_voice = {}
    for instrument, at, length, midi, velocity in notes:
        by_voice.setdefault((instrument, midi), []).append([at, at + length, velocity])
    for (instrument, midi), voice in by_voice.items():
        voice.sort()
        sustained = instrument in LEGATO
        merged = []
        for start, end, velocity in voice:
            # A mesma nota tocada de novo logo em seguida (acorde que se repete, nota comum entre dois acordes) continua soando.
            if merged and sustained and start <= merged[-1][1] + 0.08:
                merged[-1][1] = max(merged[-1][1], end)
                continue
            merged.append([start, end, velocity])
        for index, (start, end, velocity) in enumerate(merged):
            if sustained:
                following = merged[index + 1][0] if index + 1 < len(merged) else None
                end = end + LEGATO_OVERLAP if following is None else min(end + LEGATO_OVERLAP, following - 0.02)
            channel = CHANNEL[instrument]
            if sustained:
                velocity = int(velocity * SOFT_ATTACK)
            events.append((start, 1, mido.Message("note_on", channel=channel, note=midi, velocity=velocity)))
            events.append((end, 0, mido.Message("note_off", channel=channel, note=midi, velocity=0)))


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


# Vozes próximas, com notas em comum entre um acorde e o seguinte, para a harmonia andar sem saltos.
CHORDS = {
    "Dm": ["D3", "F3", "A3", "D4"],
    "Bb": ["D3", "F3", "Bb3", "D4"],
    "F": ["C3", "F3", "A3", "C4"],
    "C": ["C3", "E3", "G3", "C4"],
    "Gm": ["D3", "G3", "Bb3", "D4"],
    "A": ["C#3", "E3", "A3", "C#4"],
    "D": ["D3", "F#3", "A3", "D4"],
    "G": ["D3", "G3", "B3", "D4"],
    "Bm": ["D3", "F#3", "B3", "D4"],
}
ROOT = {"Dm": "D2", "Bb": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "D": "D2", "G": "G1", "Bm": "B1"}

# Volume inicial de cada instrumento.
for instrument in PROGRAMS:
    events.append((0, -1, mido.Message("program_change", channel=CHANNEL[instrument], program=PROGRAMS[instrument])))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=7, value=127)))
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=91, value=100)))  # reverb
    events.append((0, -1, mido.Message("control_change", channel=CHANNEL[instrument], control=11, value=127)))

# ---------- Arranjo: uma peça só, sem efeitos marcando os cortes ----------
# Pedido do dono (2026-12-06): "só uma música de fundo, uma orquestra ficaria melhor". A música acompanha o arco do vídeo
# (suspense, revelação, "como ganhar", clímax em ré maior, fechamento), mas como música: harmonia, ostinato e melodia, sem
# taikos, sem trombone de zoeira, sem brilhos e sem grave de impacto.


def ostinato(start, end, chord, strong=80, weak=70):
    """O motor da música: celli seguram a nota (ligada de um acorde a outro) e os contrabaixos pulsam de leve em semínimas."""
    root = ROOT[chord]
    note(CELLOS, start, end - start, root.replace("1", "2") if root.endswith("1") else root, strong - 6)
    beat = CUT / 4
    step = 0
    while start + step * beat < end - 0.02:
        note(BASSES, start + step * beat, beat * 0.98, root, (strong if step % 2 == 0 else weak) - 16)
        step += 1


def bar(start, end, chord, strings=80, horn=None, horn_velocity=78, brass=None, choir=None):
    note(STRINGS, start, end - start, CHORDS[chord], strings)
    if horn:
        note(HORNS, start, end - start, horn, horn_velocity)
    if brass:
        note(BRASS, start, end - start, CHORDS[chord][:3], brass)
    if choir:
        note(CHOIR, start, end - start, choir, 78)


# 1. Abertura (0–5): cordas graves em trêmulo, crescendo.
expression(TREMOLO, 0, 4.9, 25, 115)
note(TREMOLO, 0.2, 4.85, ["D2", "A2", "D3"], 88)
expression(BASSES, 0, 4.9, 40, 105)
note(BASSES, 0.2, 4.85, "D1", 96)

# 2. Revelação (5–10): ré menor e Bb, as trompas cantam o tema.
bar(5.0, 7.85, "Dm", 96, "A3", 92)
note(HORNS, 6.4, 1.4, "D4", 96)
bar(7.85, 10.0, "Bb", 96, "F4", 92, choir=["D4", "F4", "Bb4"])
ostinato(7.85, 10.0, "Bb", 70, 54)

# 3. Como ganhar (10–29.95): o ostinato puxa, um acorde por corte, o tema nas trompas.
PROGRESSION = ["Dm", "Bb", "F", "C", "Dm", "Gm", "A"]
MELODY = ["D4", "F4", "A4", "G4", "F4", "Bb3", "C#4"]
for index, (start, chord) in enumerate(zip(CUES["how_to"], PROGRESSION)):
    end = CUES["how_to"][index + 1] if index + 1 < len(CUES["how_to"]) else CUES["breath"]
    bar(start, end, chord, 84, MELODY[index], 82, brass=72 if index >= 5 else None)
    ostinato(start, end, chord)
# Os metais entram crescendo, sem ataque seco.
expression(BRASS, CUES["how_to"][5], CUES["how_to"][5] + 1.4, 45, 127)
expression(STRINGS, CUES["how_to"][-1], CUES["breath"] + 0.3, 100, 127)
roll(28.9, CUES["champion"], "A1", 30, 85)

# 4. Campeão do Mês (30.35–36): ré MAIOR, coral e metais sustentados.
bar(CUES["champion"], 33.2, "D", 104, "A4", 98, brass=92, choir=["D4", "F#4", "A4", "D5"])
note(HORNS, 31.6, 1.6, "D5", 98)
bar(33.2, CUES["collections"], "G", 98, "B4", 92, brass=84, choir=["D4", "G4", "B4"])
ostinato(33.2, CUES["collections"], "G", 84, 64)

# 5. Coleções e carta (36–41.2): a música continua em maior, mais leve.
bar(CUES["collections"], CUES["card"], "D", 88, "F#4", 84)
ostinato(CUES["collections"], CUES["card"], "D", 78, 58)
bar(CUES["card"], 40.0, "Bm", 86, "D4", 82)
ostinato(CUES["card"], 40.0, "Bm", 78, 58)
bar(40.0, CUES["end"], "A", 92, "C#4", 86)
ostinato(40.0, CUES["end"], "A", 82, 60)

# 6. Fechamento (41.2–45): a dominante segura e resolve no acorde final de ré.
bar(CUES["end"], CUES["end_mark"], "A", 100, "E4", 92, brass=84)
roll(41.9, CUES["end_mark"], "A1", 30, 80)
note(STRINGS, CUES["end_mark"], 2.2, ["D2", "A2", "D3", "F3", "A3", "D4"], 104)
note(BRASS, CUES["end_mark"], 2.2, ["D3", "A3", "D4"], 96)
note(CHOIR, CUES["end_mark"], 2.2, ["D4", "A4", "D5"], 92)
note(HORNS, CUES["end_mark"], 2.2, "F4", 92)
note(BASSES, CUES["end_mark"], 2.2, "D1", 104)
note(TIMPANI, CUES["end_mark"], 1.5, "D2", 80)

# ---------- MIDI → áudio ----------
flush_notes()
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
        ["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(RATE), "-o", "synth.reverb.room-size=0.92", "-o", "synth.reverb.damp=0.3", "-o", "synth.reverb.width=1.0", "-o", "synth.reverb.level=0.85", "-F", str(raw_path), SOUNDFONT, str(mid_path)],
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
