import { clamp } from "../math";

export type SoundName = "kick" | "net" | "post" | "glove" | "bounce" | "whistle" | "goal" | "miss";

/**
 * Sons gravados entram aqui (ex.: `kick: "/arcade-assets/chute.mp3"`) e tomam o lugar do som sintetizado.
 * Só use áudio próprio ou de licença livre.
 */
const SOUND_FILES: Partial<Record<SoundName, string>> = {};

const AMBIENCE_VOLUME = 0.05;

/** Som do estádio, todo sintetizado com Web Audio. O navegador só libera som depois do primeiro toque (`unlock`). */
export class StadiumAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private crowd: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private readonly samples = new Map<SoundName, AudioBuffer>();
  private isEnabled = true;

  unlock(): void {
    if (this.context) {
      if (this.context.state === "suspended" && this.isEnabled) void this.context.resume();
      return;
    }
    if (typeof AudioContext === "undefined") return;
    const context = new AudioContext();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = this.isEnabled ? 0.9 : 0;
    const limiter = context.createDynamicsCompressor();
    this.master.connect(limiter).connect(context.destination);
    this.noiseBuffer = createNoise(context, 3);
    this.startCrowd(context);
    for (const [name, url] of Object.entries(SOUND_FILES)) void this.load(name as SoundName, url);
  }

  setEnabled(isEnabled: boolean): void {
    this.isEnabled = isEnabled;
    if (this.master && this.context) this.master.gain.setTargetAtTime(isEnabled ? 0.9 : 0, this.context.currentTime, 0.05);
  }

  play(name: SoundName, strength = 1): void {
    const power = clamp(strength, 0, 1);
    const { context, master } = this;
    if (!context || !master || !this.isEnabled) return;
    const sample = this.samples.get(name);
    if (sample) {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = sample;
      gain.gain.value = 0.3 + 0.7 * power;
      source.connect(gain).connect(master);
      source.start();
      return;
    }
    switch (name) {
      case "kick":
        this.tone(170, 42, 0.17, 0.5 + power * 0.45);
        this.noise(0.045, 2600, 0.8, 0.22 + power * 0.25);
        this.noise(0.12, 420, 0.7, 0.3 * power);
        break;
      case "net": // chicotada: estalo curto e depois o chiado da malha voltando
        this.noise(0.09, 2400, 0.7, 0.35 * power + 0.1);
        this.noise(0.5, 1100, 0.5, 0.32 * power + 0.06, 0.02, 480);
        this.noise(0.35, 700, 0.6, 0.12 * power, 0.28);
        break;
      case "post": // trave de metal: parciais que não são harmônicas
        for (const [frequency, volume, length] of [[523, 0.2, 1.1], [1187, 0.16, 0.9], [2093, 0.09, 0.6], [3310, 0.05, 0.35]]) {
          this.tone(frequency, frequency * 0.995, length, volume * (0.4 + 0.6 * power), "sine");
        }
        this.noise(0.04, 3200, 1, 0.3 * power);
        break;
      case "glove":
        this.tone(130, 62, 0.11, 0.5 * power + 0.1);
        this.noise(0.09, 800, 0.8, 0.45 * power + 0.1);
        break;
      case "bounce":
        this.tone(95, 48, 0.09, 0.28 * power);
        this.noise(0.06, 500, 0.7, 0.12 * power);
        break;
      case "whistle":
        this.whistle(0.28);
        break;
      case "goal":
        this.swell(0.62, 0.18, 3.2);
        this.noise(2.4, 900, 0.5, 0.2, 0.25);
        break;
      case "miss":
        this.swell(0.2, 0.12, 1.1);
        this.noise(0.9, 420, 0.8, 0.16, 0.12, 260);
        break;
    }
  }

  dispose(): void {
    void this.context?.close();
    this.context = null;
    this.master = null;
    this.crowd = null;
    this.samples.clear();
  }

  private async load(name: SoundName, url: string): Promise<void> {
    try {
      const response = await fetch(url);
      if (!response.ok || !this.context) return;
      this.samples.set(name, await this.context.decodeAudioData(await response.arrayBuffer()));
    } catch (error) {
      console.error("stadium-audio", name, error);
    }
  }

  private startCrowd(context: AudioContext): void {
    if (!this.master) return;
    this.crowd = context.createGain();
    this.crowd.gain.value = AMBIENCE_VOLUME;
    this.crowd.connect(this.master);
    for (const [frequency, quality, volume] of [[380, 0.5, 1], [950, 0.7, 0.45]]) {
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = this.noiseBuffer;
      source.loop = true;
      source.loopStart = Math.random();
      filter.type = "bandpass";
      filter.frequency.value = frequency;
      filter.Q.value = quality;
      gain.gain.value = volume;
      source.connect(filter).connect(gain).connect(this.crowd);
      source.start();
    }
  }

  /** Torcida cresce e volta ao murmúrio. */
  private swell(volume: number, rise: number, hold: number): void {
    if (!this.context || !this.crowd) return;
    const now = this.context.currentTime;
    this.crowd.gain.cancelScheduledValues(now);
    this.crowd.gain.setTargetAtTime(volume, now, rise);
    this.crowd.gain.setTargetAtTime(AMBIENCE_VOLUME, now + hold * 0.6, hold * 0.35);
  }

  private noise(length: number, frequency: number, quality: number, volume: number, attack = 0.004, endFrequency = frequency): void {
    const { context, master, noiseBuffer } = this;
    if (!context || !master || !noiseBuffer || volume <= 0) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = "bandpass";
    filter.Q.value = quality;
    filter.frequency.setValueAtTime(frequency, now);
    filter.frequency.exponentialRampToValueAtTime(endFrequency, now + length);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + attack + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(now, Math.random());
    source.stop(now + attack + length + 0.05);
  }

  private tone(from: number, to: number, length: number, volume: number, type: OscillatorType = "sine"): void {
    const { context, master } = this;
    if (!context || !master || volume <= 0) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + length + 0.02);
  }

  private whistle(length: number): void {
    const { context, master } = this;
    if (!context || !master) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const trill = context.createOscillator();
    const depth = context.createGain();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = 2850;
    trill.frequency.value = 32;
    depth.gain.value = 160;
    trill.connect(depth).connect(oscillator.frequency);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.02);
    gain.gain.setValueAtTime(0.07, now + length - 0.05);
    gain.gain.linearRampToValueAtTime(0.0001, now + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    trill.start(now);
    oscillator.stop(now + length);
    trill.stop(now + length);
  }
}

function createNoise(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
