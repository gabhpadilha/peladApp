// Som do Cancha Arcade, todo sintetizado no navegador (Web Audio): sem arquivos para baixar, sem licença, funciona offline.
// Estádio à noite: torcida de fundo (rumor + vozes soltas), reações (gol, uuuh, defesa, pra fora), apito do árbitro,
// chute, trave, luva, barreira, rede e placas. Tudo passa por um reverb de estádio e um compressor no fim.

// formantes (Hz) das vogais: a torcida "fala" filtrando ruído e vozes por elas
const VOWELS = { a: [730, 1090, 2440], e: [530, 1840, 2480], i: [300, 2200, 2900], o: [570, 840, 2410], u: [320, 800, 2240] };
const VOWEL_KEYS = Object.keys(VOWELS);
const BED = 0.2; // volume da torcida de fundo
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/**
 * Cria o som do jogo. `context` serve para os testes (OfflineAudioContext); no jogo o AudioContext nasce no primeiro toque
 * (`unlock`), porque o celular só deixa tocar som depois de um gesto.
 */
export function createSound({ context = null, storage = globalThis.localStorage } = {}) {
  let ac = null, master, conv, echo, white, pink, claps = null, bed = null, muted = false;
  try { muted = storage?.getItem('arcade-som') === '0'; } catch { /* sem armazenamento */ }

  function build(ctx) {
    ac = ctx;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.9;
    master.connect(comp).connect(ac.destination);
    conv = ac.createConvolver(); conv.buffer = impulse(2.3); conv.connect(master);
    // eco do estádio (repetições que vão sumindo e escurecendo), para o que precisa "ecoar", como a trave
    echo = ac.createDelay(1); echo.delayTime.value = 0.16;
    const fb = ac.createGain(), dark = filter('lowpass', 1800, 0.7), echoOut = ac.createGain(), echoWet = ac.createGain();
    fb.gain.value = 0.45; echoOut.gain.value = 0.75; echoWet.gain.value = 0.6;
    echo.connect(dark).connect(fb).connect(echo); dark.connect(echoOut).connect(master); echoOut.connect(echoWet).connect(conv);
    white = noiseBuffer(2, false); pink = noiseBuffer(4, true);
  }

  // ---------- peças ----------
  function noiseBuffer(dur, isPink) {
    const n = ac.sampleRate * dur | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (!isPink) { d[i] = w; continue; }
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    return b;
  }
  // reverb de estádio: reflexos cedo (arquibancada, cobertura) e uma cauda que escurece
  function impulse(dur) {
    const n = ac.sampleRate * dur | 0, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / ac.sampleRate, k = 0.35 + 0.6 * (1 - t / dur); // quanto mais tarde, mais abafado
        lp += k * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * Math.pow(10, -3 * t / dur) * 0.5;
      }
      for (let r = 0; r < 7; r++) { const i = (rnd(0.015, 0.11) * ac.sampleRate) | 0; d[i] += rnd(-0.5, 0.5); }
    }
    return b;
  }
  const at = delay => ac.currentTime + 0.005 + (delay || 0);
  function filter(type, f, q = 1) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function gainEnv(t, peak, attack, dur) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    return g;
  }
  // manda para a saída: parte seca e parte no reverb (send)
  function out(node, send = 0.3, pan = 0, echoSend = 0) {
    let n = node;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); n.connect(p); n = p; }
    n.connect(master);
    if (send > 0) { const s = ac.createGain(); s.gain.value = send; n.connect(s).connect(conv); }
    if (echoSend > 0) { const e = ac.createGain(); e.gain.value = echoSend; n.connect(e).connect(echo); }
  }
  function noise(t, dur, type, f, q, vol, { attack = 0.004, send = 0.3, pan = 0, buf = white } = {}) {
    const s = ac.createBufferSource(); s.buffer = buf;
    const g = gainEnv(t, vol, attack, dur);
    s.connect(filter(type, f, q)).connect(g); out(g, send, pan);
    s.start(t, rnd(0, Math.max(0, buf.duration - dur - 0.01))); s.stop(t + dur + 0.05);
  }
  function tone(t, f0, f1, dur, vol, { type = 'sine', attack = 0.003, send = 0.2, pan = 0, echo: echoSend = 0, glide = dur } = {}) {
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + glide);
    const g = gainEnv(t, vol, attack, dur);
    o.connect(g); out(g, send, pan, echoSend); o.start(t); o.stop(t + dur + 0.05);
  }

  // ---------- torcida ----------
  // Um coro: muitas vozes (dente de serra com afinações diferentes) passando pelos formantes de uma vogal.
  // pitch: [[segundos, multiplicador], ...] da altura do coro ao longo do grito.
  function chorus({ delay = 0, dur, from, to = from, f0 = 190, pitch = [[0, 1]], vol, attack = 0.2, voices = 16 }) {
    const t = at(delay), end = t + dur;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setTargetAtTime(0.0001, t + attack + (dur - attack) * 0.35, (dur - attack) * 0.25);
    for (const pan of [-0.5, 0.5]) { // metade das vozes de cada lado da arquibancada
      const mix = ac.createGain(); mix.gain.value = 1 / voices;
      let side = g;
      if (ac.createStereoPanner) { side = ac.createStereoPanner(); side.pan.value = pan; side.connect(g); }
      VOWELS[from].forEach((f, i) => {
        const b = filter('bandpass', f, [5, 7, 9][i]);
        b.frequency.setValueAtTime(f * rnd(0.96, 1.04), t); b.frequency.linearRampToValueAtTime(VOWELS[to][i], t + dur * 0.7);
        const fg = ac.createGain(); fg.gain.value = [1.6, 1, 0.45][i];
        mix.connect(b).connect(fg).connect(side);
      });
      for (let v = 0; v < voices / 2; v++) {
        const o = ac.createOscillator(); o.type = 'sawtooth';
        const base = f0 * rnd(0.72, 1.4), vg = ac.createGain(), st = t + rnd(0, attack * 0.6);
        vg.gain.value = rnd(0.5, 1);
        o.frequency.setValueAtTime(base * pitch[0][1], t);
        for (const [s, m] of pitch.slice(1)) o.frequency.linearRampToValueAtTime(base * m * rnd(0.97, 1.03), t + s);
        o.detune.value = rnd(-35, 35);
        o.connect(vg).connect(mix); o.start(st); o.stop(end + 0.1);
      }
    }
    out(g, 0.7);
    // o ar das vozes (sopro) junto do coro
    noise(t, dur * 0.9, 'bandpass', VOWELS[from][0] * 1.2, 0.6, vol * 0.55, { attack, send: 0.7, buf: pink });
  }
  // aplauso: muitas palmas curtas espalhadas, mais densas no começo
  // As palmas são escritas uma vez numa gravação de 5 s (cada palma, um estalo de ruído filtrado em lugar e lado
  // sorteados) e depois só tocadas: assim um aplauso é uma peça de áudio, não 160 (o iPhone engasgava).
  function clapBuffer() {
    const sr = ac.sampleRate, dur = 5, n = sr * dur, b = ac.createBuffer(2, n, sr), L = b.getChannelData(0), Rc = b.getChannelData(1);
    for (let k = 0; k < 60 * dur; k++) {
      const start = (Math.random() * (n - sr * 0.05)) | 0, len = (rnd(0.012, 0.035) * sr) | 0, f = rnd(900, 2600), pan = rnd(-0.9, 0.9);
      const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * rnd(0.8, 1.6)), a0 = 1 + al; // passa-faixa (biquad)
      const b0 = al / a0, b2 = -al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, g = rnd(0.4, 1);
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < len; i++) {
        const x = Math.random() * 2 - 1, y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        const e = g * Math.exp(-5 * i / len) * Math.min(1, i / (0.0015 * sr));
        L[start + i] += y * e * (1 - pan) * 0.9; Rc[start + i] += y * e * (1 + pan) * 0.9;
      }
    }
    return b;
  }
  function applause({ delay = 0, dur, rate, vol }) {
    claps = claps || clapBuffer();
    const t = at(delay), s = ac.createBufferSource(), g = ac.createGain(), dens = clamp(rate / 45, 0.2, 1.2);
    s.buffer = claps;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 1.5 * dens, t + 0.08);
    g.gain.setTargetAtTime(0.0001, t + dur * 0.35, dur * 0.3);
    s.connect(g); out(g, 0.6);
    s.start(t, rnd(0, Math.max(0, claps.duration - dur - 0.1))); s.stop(t + dur + 0.1);
  }
  // vozes soltas da arquibancada (cada uma, um pedacinho de ruído numa vogal)
  function babble(delay = 0) {
    if (!bed) return;
    const n = Math.random() < 0.5 ? 1 : 2;
    for (let k = 0; k < n; k++) {
      const t = at(delay + rnd(0, 0.09)), dur = rnd(0.12, 0.5), [f1, f2] = VOWELS[VOWEL_KEYS[(Math.random() * 5) | 0]], pan = rnd(-0.95, 0.95);
      const s = ac.createBufferSource(); s.buffer = white;
      const g = gainEnv(t, bed.level * rnd(0.12, 0.35), dur * 0.3, dur);
      const a = filter('bandpass', f1 * rnd(0.9, 1.15), 7), b = filter('bandpass', f2 * rnd(0.9, 1.15), 9), bg = ac.createGain();
      bg.gain.value = 0.6; s.connect(a).connect(g); s.connect(b).connect(bg).connect(g);
      out(g, 0.8, pan); s.start(t, rnd(0, 1.4)); s.stop(t + dur + 0.05);
    }
    if (Math.random() < 0.015) applause({ delay, dur: rnd(0.5, 1.2), rate: 14, vol: bed.level * 0.35 }); // um grupo bate palma
  }
  function startBed() {
    if (bed || !ac) return;
    const t = ac.currentTime, g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(BED, t + 2.5);
    // rumor grave do estádio cheio
    const s = ac.createBufferSource(); s.buffer = pink; s.loop = true;
    const rg = ac.createGain(); rg.gain.value = 0.9;
    s.connect(filter('highpass', 110, 0.5)).connect(filter('lowpass', 850, 0.5)).connect(rg).connect(g);
    // "aaa" distante de milhares de pessoas conversando
    const s2 = ac.createBufferSource(); s2.buffer = pink; s2.loop = true;
    for (const [f, q, v] of [[700, 2, 0.5], [1150, 3, 0.3]]) { const fg = ac.createGain(); fg.gain.value = v; s2.connect(filter('bandpass', f, q)).connect(fg).connect(g); }
    // a torcida cresce e baixa devagar
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = BED * 0.25;
    lfo.connect(lg).connect(g.gain);
    out(g, 0.5);
    s.start(t); s2.start(t, 1.7); lfo.start(t);
    bed = { g, level: BED, timer: setInterval(() => { if (ac.state === 'running') babble(); }, 110) };
  }
  function bedTo(level, tc = 0.6, delay = 0) {
    if (!bed) return;
    const t = at(delay);
    bed.level = level; bed.g.gain.cancelScheduledValues(t); bed.g.gain.setTargetAtTime(level, t, tc);
  }

  // ---------- apito do árbitro ----------
  // apito com bolinha: tom de ~3 kHz com o trinado da bolinha (~30 Hz) mexendo na altura e no volume, mais o sopro
  function blast(t, len, vol) {
    const f = rnd(2850, 3050), o = ac.createOscillator(), am = ac.createGain();
    o.frequency.setValueAtTime(f * 0.93, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
    const trill = ac.createOscillator(), fm = ac.createGain(), amd = ac.createGain();
    trill.frequency.value = rnd(26, 34); fm.gain.value = 130; amd.gain.value = 0.35;
    trill.connect(fm).connect(o.frequency); trill.connect(amd).connect(am.gain); am.gain.value = 0.65;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.018);
    g.gain.setValueAtTime(vol, t + len - 0.04); g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(am).connect(g); out(g, 0.55);
    o.start(t); trill.start(t); o.stop(t + len + 0.05); trill.stop(t + len + 0.05);
    noise(t, len, 'bandpass', f, 9, vol * 0.35, { attack: 0.015, send: 0.5 });
  }

  // ---------- o que o jogo chama ----------
  const api = {
    get muted() { return muted; },
    get ready() { return !!ac; },
    /** Liga o áudio no primeiro toque (o celular exige um gesto). Devolve true se acabou de ligar. */
    unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return false; }
      try { build(new (globalThis.AudioContext || globalThis.webkitAudioContext)()); } catch { ac = null; return false; }
      if (ac.state === 'suspended') ac.resume();
      startBed();
      document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
      return true;
    },
    setMuted(m) {
      muted = !!m;
      try { storage?.setItem('arcade-som', muted ? '0' : '1'); } catch { /* sem armazenamento */ }
      if (ac) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05);
    },
    /** Fase da cobrança: na mira a torcida baixa (tensão); com a bola no ar volta. */
    phase(name) {
      if (!ac) return;
      if (name === 'aim') bedTo(BED * 0.6, 1.2, 0.6);
      else if (name === 'flight') bedTo(BED * 1.15, 0.15);
    },
    /** Apito: 'curto' antes da cobrança, 'fim' no fim da run (três apitos, o último longo). */
    whistle(kind = 'curto', delay = 0) {
      if (!ac) return;
      const t = at(delay);
      if (kind === 'fim') { blast(t, 0.28, 0.12); blast(t + 0.45, 0.28, 0.12); blast(t + 0.9, 0.95, 0.13); }
      else blast(t, 0.34, 0.12);
    },
    kick(p = 0.6, grade = null) {
      if (!ac) return;
      const t = at(), k = 0.55 + p * 0.55;
      tone(t, 135, 42, 0.17, 0.75 * k, { send: 0.2 });                        // o pé na bola: baque grave
      noise(t, 0.035, 'bandpass', 1700, 1.1, 0.5 * k, { attack: 0.001, send: 0.25 }); // couro estalando
      if (grade === 'perfeito') noise(t, 0.025, 'highpass', 3800, 0.7, 0.35, { attack: 0.0008, send: 0.5 }); // estalo seco
    },
    // trave: bola de borracha cheia batendo numa barra de ferro oca. Na batida, o "poing" da bola e um "tum" grave do
    // tubo oco; depois o tubo continua soando (com a leve ondulação do tubo oval) e o som ecoa no estádio, sumindo aos poucos.
    // tune: metal = quanto o ferro aparece (0 a 1), ring = quanto tempo o tubo soa (s), eco = quanto vai para o eco (0 a 1).
    post(v = 20, { metal = 0.8, ring = 1.8, eco = 0.6 } = {}) {
      if (!ac) return;
      const t = at(), k = clamp(v / 22, 0.45, 1.25), p0 = rnd(340, 400);
      // bola: "poing" descendo de altura, baque grave e o ar de dentro da bola
      tone(t, p0, p0 * 0.42, 0.11, 0.4 * k, { type: 'triangle', attack: 0.001, send: 0.3, echo: eco * 0.3 });
      tone(t, p0 * 0.5, p0 * 0.24, 0.16, 0.5 * k, { attack: 0.002, send: 0.25 });
      noise(t, 0.045, 'lowpass', 1400, 0.8, 0.3 * k, { attack: 0.0008, send: 0.2 });
      // "tum" do tubo oco: grave, com duas frequências próximas (tubo oval) que fazem o som ondular enquanto some
      const h = rnd(165, 195);
      for (const [df, gg, pan] of [[0, 1, -0.2], [3.2, 0.8, 0.2]]) {
        tone(t, (h + df) * 1.04, h + df, ring, 0.3 * gg * k, { attack: 0.005, send: 0.7, pan, echo: eco, glide: 0.1 });
      }
      // ferro: o mesmo de antes (a versão B escolhida), soando mais e indo para o eco
      const f = rnd(620, 700);
      [[1, 1, 0.16], [2.756, 0.55, 0.05], [5.404, 0.3, 0.015]].forEach(([r, d, g]) => {
        tone(t + 0.003, f * r * 1.01, f * r, ring * d, g * metal * 2 * k, { attack: 0.002, send: 0.6, pan: rnd(-0.2, 0.2), echo: eco * 0.8, glide: 0.08 });
      });
    },
    // luva: tapa de couro; um instante depois, o goleiro caindo na grama
    glove(v = 20) {
      if (!ac) return;
      const t = at(), k = clamp(v / 22, 0.4, 1.2);
      noise(t, 0.06, 'bandpass', 1500, 0.9, 0.5 * k, { attack: 0.0015, send: 0.3 });
      tone(t, 150, 70, 0.1, 0.3 * k);
      noise(t + 0.34, 0.2, 'lowpass', 260, 0.7, 0.35, { attack: 0.01, send: 0.15 });
      tone(t + 0.34, 75, 40, 0.16, 0.3);
    },
    // bola quicando na grama
    thud(v = 10) {
      if (!ac) return;
      const t = at();
      noise(t, 0.07, 'lowpass', 300, 0.8, Math.min(0.32, v / 18), { send: 0.1 });
      tone(t, 85, 50, 0.09, Math.min(0.25, v / 25), { send: 0.1 });
    },
    // rede: o "tchk" da bola na malha, o baque abafado da rede estufando (o ar empurrado), o "swish" que desce de agudo
    // para grave enquanto a malha estica e, por fim, os fios e ganchos chacoalhando até assentar
    net(v = 20) {
      if (!ac) return;
      const t = at(), k = clamp(v / 26, 0.4, 1.25);
      noise(t, 0.04, 'bandpass', 2800, 1, 0.35 * k, { attack: 0.0015, send: 0.25 });
      tone(t + 0.01, 120, 52, 0.3, 0.6 * k, { attack: 0.01, send: 0.2 });
      noise(t + 0.01, 0.32, 'lowpass', 420, 0.7, 0.45 * k, { attack: 0.02, send: 0.2, buf: pink });
      // swish: ruído com o filtro descendo
      const s1 = ac.createBufferSource(); s1.buffer = white;
      const sw = filter('bandpass', 3400, 1.1); sw.frequency.setValueAtTime(3400, t); sw.frequency.exponentialRampToValueAtTime(700, t + 0.55);
      const sg = gainEnv(t, 0.5 * k, 0.03, 0.6);
      s1.connect(sw).connect(sg); out(sg, 0.35); s1.start(t, rnd(0, 1)); s1.stop(t + 0.7);
      // fios chacoalhando: estalinhos cada vez mais espaçados e fracos
      for (let i = 0, n = Math.round(10 + 14 * k); i < n; i++) {
        const u = Math.pow(i / n, 1.7);
        noise(t + 0.05 + u * 0.9, rnd(0.006, 0.014), 'highpass', rnd(3000, 5500), 0.8, 0.12 * k * (1 - u * 0.8), { attack: 0.0005, send: 0.3, pan: rnd(-0.5, 0.5) });
      }
      noise(t + 0.2, 1.1, 'bandpass', 1600, 0.8, 0.08 * k, { attack: 0.1, send: 0.4 }); // a rede assentando
    },
    // barreira: bola no corpo e um gemido curto
    barrier(v = 18) {
      if (!ac) return;
      const t = at(), k = clamp(v / 22, 0.4, 1.1);
      tone(t, 190, 85, 0.13, 0.45 * k, { send: 0.25 });
      noise(t, 0.08, 'bandpass', 500, 0.9, 0.35 * k, { attack: 0.002, send: 0.25 });
      chorus({ delay: 0.03, dur: 0.3, from: 'u', f0: 130, pitch: [[0, 1.1], [0.3, 0.85]], vol: 0.12, attack: 0.03, voices: 2 });
    },
    // placa de LED atrás do gol
    board(v = 15) {
      if (!ac) return;
      const t = at(), k = clamp(v / 20, 0.3, 1);
      noise(t, 0.12, 'bandpass', 900, 1.4, 0.6 * k, { attack: 0.001, send: 0.55 });
      tone(t, 230, 175, 0.28, 0.24 * k, { type: 'triangle', send: 0.55 });
    },
    /** Reação da torcida: 'gol', 'quase' (trave), 'defesa', 'fora', 'barreira'. true = gol, false = quase (nomes antigos). */
    crowd(kind) {
      if (!ac) return;
      if (kind === true) kind = 'gol'; else if (kind === false) kind = 'quase';
      if (kind === 'gol') {
        bedTo(BED * 2.2, 0.25); bedTo(BED, 1.6, 3.2);
        chorus({ dur: 3.8, from: 'a', to: 'o', f0: 205, pitch: [[0, 0.9], [0.5, 1.18], [3.8, 1.05]], vol: 0.8, attack: 0.35, voices: 20 });
        noise(at(0.05), 3, 'bandpass', 560, 0.4, 0.6, { attack: 0.3, send: 0.6, buf: pink });
        noise(at(0.1), 2.4, 'bandpass', 1400, 0.6, 0.3, { attack: 0.35, send: 0.6, buf: pink });
        applause({ delay: 0.6, dur: 3.2, rate: 45, vol: 0.22 });
      } else if (kind === 'quase') {
        chorus({ dur: 1.7, from: 'u', to: 'o', f0: 215, pitch: [[0, 1], [0.35, 1.25], [1.7, 0.75]], vol: 0.6, attack: 0.1 });
        applause({ delay: 1.2, dur: 1.4, rate: 16, vol: 0.12 });
      } else if (kind === 'defesa') {
        chorus({ dur: 1.5, from: 'o', to: 'a', f0: 200, pitch: [[0, 1.12], [1.5, 0.85]], vol: 0.5, attack: 0.08 });
        applause({ delay: 0.35, dur: 2.2, rate: 32, vol: 0.17 });
      } else if (kind === 'fora') {
        chorus({ dur: 1.3, from: 'a', to: 'u', f0: 170, pitch: [[0, 1], [1.3, 0.8]], vol: 0.45, attack: 0.12 });
      } else if (kind === 'barreira') {
        chorus({ dur: 1.0, from: 'o', f0: 185, pitch: [[0, 1.05], [1, 0.88]], vol: 0.4, attack: 0.08 });
      }
    },
    /** Só para o render offline (testes e demonstração): a torcida de fundo já agendada por `dur` segundos. */
    ambience(dur) {
      if (!ac) return;
      startBed(); clearInterval(bed.timer);
      for (let t = 0; t < dur; t += 0.09) babble(t);
    },
    /** Fim da run: apito final e, se teve gol, aplauso. */
    end(goals = 0) {
      if (!ac) return;
      api.whistle('fim', 0.2);
      if (goals > 0) applause({ delay: 1.2, dur: 3, rate: 30 + Math.min(goals, 10) * 3, vol: 0.2 });
    },
  };
  if (context) { build(context); }
  return api;
}
