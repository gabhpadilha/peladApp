"use client";

import type { CSSProperties, ReactNode } from "react";
import { CardWithBadges } from "@/components/badge-arc";
import { BadgeTile } from "@/components/badge-tile";
import { BrandMark } from "@/components/brand-logo";
import { CanchaCard } from "@/components/cancha-card";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import { cn } from "@/lib/utils";
import type { CardThemeKey } from "@/lib/card-themes";
import type { AwardKind, CardBadge } from "@/types/award";
import type { Player } from "@/types/player";
import { Shot, Tween, VideoStage } from "../_components/video-kit";

/*
 * Lançamento das insígnias (trailer de 45 s, 9:16). Design aprovado pelo dono do app em 2026-12-06
 * (`docs/superpowers/specs/2026-12-06-video-lancamento-insignias-design.md`).
 *
 * 2ª versão do visual (pedido do dono: "faz algo bonito, com ar de premium, que não fique com ar de um monte de imagem
 * recortada e colada"; a bola branca da abertura "não parece uma bola de luz" e os raios do Campeão tinham espaçamento torto):
 * tudo é luz e atmosfera em camadas, sem 3D renderizado. Esfera de energia com brilho em camadas e reflexo de lente, névoa
 * viva (ruído fractal do SVG), poeira desfocada em profundidade, cone de luz com névoa dentro, poça de luz e reflexo no chão,
 * flutuação 3D sutil e brilho passando nas insígnias, raios desenhados um a um (espaçamento igual), fusões suaves entre os
 * planos, títulos revelados por máscara, granulação de filme e vinheta. Sem clarão branco, sem tremida.
 *
 * Som: a música entra no próprio Instagram (decisão de 2026-12-06); este vídeo sai sem som.
 */

export const LANCAMENTO_INSIGNIAS_DURATION = 45;

/** Tempos dos momentos (segundos). */
export const CUES = {
  reveal: 5,
  title: 6.6,
  howTo: [10, 12.85, 15.7, 18.55, 21.4, 24.25, 27.1],
  breath: 29.95,
  champion: 30.35,
  championTitle: 31.2,
  collections: 36,
  card: 38.6,
  fly: [38.95, 39.4, 39.85],
  end: 41.2,
  endSlam: 42,
  endMark: 42.8,
} as const;

const LIME = "198,242,90";
const GOLD = "255,200,95";

const badge = (kind: AwardKind, theme: CardThemeKey = "natal", id: string = kind): CardBadge => ({ id, kind, theme, round: 14, date: "2026-12-10" });

// Jogador inventado: OVR 82 = média de Ataque 84 e Criação 80 (a Defesa, 73, é a mais fraca e sai).
const PLAYER = {
  ...SAMPLE_PLAYER,
  id: "trailer-tavinho",
  nickname: "Tavinho",
  fullName: "Tavinho",
  position: "ALA",
  ovr: 82,
  level: 12,
  attributes: { vel: 86, chu: 82, pas: 81, dri: 79, def: 72, fis: 74 },
} as unknown as Player;

const ARC: CardBadge[] = [badge("atacante"), badge("craque"), badge("goleador")];

const HOW_TO: readonly { badges: AwardKind[]; title: string; rule: string }[] = [
  { badges: ["craque"], title: "Melhor Jogador", rule: "A maior nota da rodada." },
  { badges: ["atacante", "criativo", "defensor"], title: "Os destaques", rule: "A maior média de Ataque, Criação e Defesa." },
  { badges: ["goleiro"], title: "Melhor Goleiro", rule: "A maior nota no gol." },
  { badges: ["gol"], title: "Gol da Rodada", rule: "O golaço, votado pela pelada." },
  { badges: ["goleador"], title: "Goleador", rule: "Mais gols confirmados na rodada." },
  { badges: ["bola_murcha"], title: "Bola Murcha", rule: "A menor nota da rodada. Vale a zoeira." },
  { badges: ["jogador_do_mes"], title: "Time do Mês", rule: "Os 5 primeiros do ranking do mês." },
];

const COLLECTIONS: readonly { theme: CardThemeKey; label: string }[] = [
  { theme: "halloween", label: "Halloween" },
  { theme: "temporal", label: "Toró" },
  { theme: "natal", label: "Natal" },
];

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Sorteio com semente: o mesmo vídeo a cada exportação. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/* ======================================================================================================================
 * Atmosfera: névoa, poeira, granulação e vinheta
 * ==================================================================================================================== */

/** Névoa viva: ruído fractal do SVG colorido e com transparência, derivando devagar. */
function Fog({ seed, rgb, strength = 0.5, frequency = 0.0022, drift = [-160, -60], dur = 30, className, style }: { seed: number; rgb: string; strength?: number; frequency?: number; drift?: [number, number]; dur?: number; className?: string; style?: CSSProperties }) {
  const [r, g, b] = rgb.split(",").map((value) => Number(value) / 255);
  const id = `fog-${seed}`;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={style}>
      <Tween at={-dur / 2} dur={dur} iterations={Infinity} easing="linear" keyframes={[{ transform: "translate(0, 0)" }, { transform: `translate(${drift[0]}px, ${drift[1]}px)` }]} className="absolute -top-[300px] -left-[300px]">
        <svg width={1700} height={2600} className="block">
          <filter id={id} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={5} seed={seed} />
            <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${2.2 * strength} 0 0 0 ${-0.62 * strength}`} />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${id})`} />
        </svg>
      </Tween>
    </div>
  );
}

/** Poeira de luz desfocada (bokeh) em três profundidades: as perto são grandes, borradas e passam mais rápido. */
function Bokeh({ seed, rgb, count = 34, className }: { seed: number; rgb: string; count?: number; className?: string }) {
  const random = seeded(seed);
  const motes = Array.from({ length: count }, (_, index) => {
    const depth = random();
    return {
      id: index,
      left: random() * 1080,
      top: 200 + random() * 1700,
      size: 4 + depth * depth * 46,
      blur: depth * depth * 14,
      opacity: 0.18 + (1 - depth) * 0.45,
      rise: 9 + (1 - depth) * 12,
      phase: random(),
      drift: (random() - 0.5) * 90,
    };
  });
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {motes.map((mote) => (
        <Tween
          key={mote.id}
          at={-mote.phase * mote.rise}
          dur={mote.rise}
          iterations={Infinity}
          easing="linear"
          keyframes={[
            { transform: "translate(0, 120px)", opacity: 0 },
            { opacity: 1, offset: 0.25 },
            { opacity: 1, offset: 0.75 },
            { transform: `translate(${mote.drift}px, -420px)`, opacity: 0 },
          ]}
          className="absolute top-0 left-0"
        >
          <span
            className="block rounded-full"
            style={{
              marginLeft: mote.left,
              marginTop: mote.top,
              width: mote.size,
              height: mote.size,
              opacity: mote.opacity,
              filter: `blur(${mote.blur}px)`,
              background: `radial-gradient(circle, rgba(${rgb},1) 0%, rgba(${rgb},0.5) 45%, rgba(${rgb},0) 72%)`,
            }}
          />
        </Tween>
      ))}
    </div>
  );
}

/** Granulação de filme e vinheta: por cima de tudo, o tempo todo. */
function FilmFinish() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_48%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.75)_100%)]" />
      <Tween at={0} dur={1} iterations={Infinity} easing="steps(12, end)" keyframes={[{ transform: "translate(0, 0)" }, { transform: "translate(-240px, -170px)" }]} className="absolute -top-[60px] -left-[60px] opacity-[0.07] mix-blend-overlay">
        <svg width={1500} height={2300} className="block">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={4} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </Tween>
    </div>
  );
}

/** Brilho redondo e macio. */
function Glow({ rgb, alpha = 0.5, className }: { rgb: string; alpha?: number; className?: string }) {
  return <div aria-hidden className={cn("pointer-events-none absolute rounded-full", className)} style={{ background: `radial-gradient(circle, rgba(${rgb},${alpha}) 0%, rgba(${rgb},${alpha * 0.35}) 35%, rgba(${rgb},0) 70%)` }} />;
}

/** Explosão de luz macia (no lugar do clarão branco): cresce e se desfaz. */
function Bloom({ at, rgb, dur = 1.1, peak = 0.85, className }: { at: number; rgb: string; dur?: number; peak?: number; className?: string }) {
  return (
    <Tween
      at={at}
      dur={dur}
      easing="cubic-bezier(0.2, 0.7, 0.3, 1)"
      keyframes={[
        { opacity: 0, transform: "translate(-50%, -50%) scale(0.4)" },
        { opacity: peak, transform: "translate(-50%, -50%) scale(1)", offset: 0.18 },
        { opacity: 0, transform: "translate(-50%, -50%) scale(1.6)" },
      ]}
      className={cn("pointer-events-none absolute left-1/2 z-40 size-[1700px] opacity-0", className)}
    >
      <div className="size-full rounded-full" style={{ background: `radial-gradient(circle, rgba(255,255,240,0.95) 0%, rgba(${rgb},0.55) 22%, rgba(${rgb},0.12) 45%, rgba(${rgb},0) 68%)` }} />
    </Tween>
  );
}

/** Cone de luz de cima, com névoa acesa dentro dele. `top` é onde a luz bate (px do palco). */
function Spotlight({ at, rgb, focus, width = 760, className }: { at: number; rgb: string; focus: number; width?: number; className?: string }) {
  const cone = `polygon(${50 - 6}% 0, ${50 + 6}% 0, 100% 100%, 0 100%)`;
  return (
    <Tween
      at={at}
      dur={1.6}
      easing={EASE_OUT}
      keyframes={[{ opacity: 0 }, { opacity: 0.35, offset: 0.12 }, { opacity: 0.2, offset: 0.22 }, { opacity: 1 }]}
      className={cn("pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 opacity-0", className)}
    >
      <div className="relative [mask-image:linear-gradient(180deg,transparent_0%,black_30%,black_75%,transparent_100%)]" style={{ width: width + 200, height: focus + 160 }}>
        <div className="absolute inset-0 blur-[30px]">
          <div className="absolute inset-[0_100px]" style={{ clipPath: cone, background: `linear-gradient(180deg, rgba(${rgb},0.04) 0%, rgba(${rgb},0.22) 65%, rgba(${rgb},0.1) 100%)` }}>
            <Fog seed={31} rgb={rgb} strength={0.7} frequency={0.004} drift={[-60, -220]} dur={18} />
          </div>
        </div>
      </div>
    </Tween>
  );
}

/** Poça de luz no chão, embaixo do que está iluminado. */
function LightPool({ rgb, top, width = 760, className }: { rgb: string; top: number; width?: number; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] blur-[6px]", className)}
      style={{ top, width, height: width * 0.2, background: `radial-gradient(ellipse at center, rgba(${rgb},0.5) 0%, rgba(${rgb},0.16) 40%, rgba(${rgb},0) 70%)` }}
    />
  );
}

/* ======================================================================================================================
 * A insígnia no palco
 * ==================================================================================================================== */

/**
 * Insígnia "viva": flutua e gira um pouco em 3D, um brilho atravessa a peça de tempos em tempos e ela se reflete no chão.
 * `glint` são os instantes (relativos ao plano) em que o brilho passa.
 */
function StageBadge({ item, width, glint = [], reflection = true, floatSeed = 0 }: { item: CardBadge; width: number; glint?: number[]; reflection?: boolean; floatSeed?: number }) {
  return (
    <div className="relative [perspective:1600px]" style={{ width }}>
      <Tween
        at={-floatSeed}
        dur={6.4}
        iterations={Infinity}
        easing="ease-in-out"
        keyframes={[
          { transform: "translateY(0) rotateY(-7deg) rotateX(2deg)" },
          { transform: "translateY(-16px) rotateY(6deg) rotateX(-2deg)", offset: 0.5 },
          { transform: "translateY(0) rotateY(-7deg) rotateX(2deg)" },
        ]}
        className="relative [transform-style:preserve-3d]"
      >
        <div className="relative">
          <BadgeTile badge={item} className="w-full" />
          {/* Brilho passando: a peça acende e volta (sem camada por cima, que vira retângulo no fundo escuro). */}
          {glint.map((time) => (
            <Tween key={time} at={time} dur={1.1} easing={EASE_IN_OUT} keyframes={[{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }]} className="pointer-events-none absolute inset-0 opacity-0 brightness-[1.7] saturate-[1.2]">
              <BadgeTile badge={item} className="w-full" />
            </Tween>
          ))}
        </div>
      </Tween>
      {reflection && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[96%] -scale-y-100 opacity-30 blur-[3px] [mask-image:linear-gradient(to_top,black_0%,transparent_45%)]">
          <BadgeTile badge={item} className="w-full" />
        </div>
      )}
    </div>
  );
}

/** Entrada de uma peça "acendendo": vem da luz (desfocada e estourada) e assenta. */
function LightIn({ at, dur = 1.2, from = 1.25, children, className }: { at: number; dur?: number; from?: number; children: ReactNode; className?: string }) {
  return (
    <Tween
      at={at}
      dur={dur}
      easing={EASE_OUT}
      keyframes={[
        { opacity: 0, transform: `scale(${from})`, filter: "blur(26px) brightness(2.6)" },
        { opacity: 1, filter: "blur(4px) brightness(1.5)", offset: 0.45 },
        { opacity: 1, transform: "scale(1)", filter: "blur(0) brightness(1)" },
      ]}
      className={cn("opacity-0", className)}
    >
      {children}
    </Tween>
  );
}

/* ======================================================================================================================
 * Tipografia
 * ==================================================================================================================== */

const DISPLAY = "font-display font-extrabold uppercase leading-[0.92] tracking-[0.01em] text-balance";

/** Título revelado da esquerda para a direita por uma máscara de borda macia, assentando de leve (só transform: mexer no espaçamento das letras fazia o título quebrar em duas linhas e depois voltar a uma). */
function Wipe({ at, dur = 0.9, children, className, style }: { at: number; dur?: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <Tween
      at={at}
      dur={dur}
      easing={EASE_OUT}
      keyframes={[
        { maskPosition: "100% 0", WebkitMaskPosition: "100% 0", transform: "translateY(18px) scale(1.04)" },
        { maskPosition: "0% 0", WebkitMaskPosition: "0% 0", transform: "none" },
      ]}
      className={cn("[mask-image:linear-gradient(90deg,black_40%,transparent_60%)] [mask-size:250%_100%] [-webkit-mask-image:linear-gradient(90deg,black_40%,transparent_60%)] [-webkit-mask-size:250%_100%]", className)}
    >
      <div style={style}>{children}</div>
    </Tween>
  );
}

/** Texto que surge do desfoque. */
function Soft({ at, dur = 0.8, children, className }: { at: number; dur?: number; children: ReactNode; className?: string }) {
  return (
    <Tween at={at} dur={dur} easing={EASE_OUT} keyframes={[{ opacity: 0, filter: "blur(10px)", transform: "translateY(10px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }]} className={cn("opacity-0", className)}>
      {children}
    </Tween>
  );
}

/** Texto metálico: gradiente preso nas letras, com um brilho que corre. */
function metal(rgb: string): CSSProperties {
  return {
    backgroundImage: `linear-gradient(100deg, rgba(${rgb},1) 0%, #fbffe9 22%, rgba(${rgb},1) 40%, rgba(${rgb},0.85) 70%, #fbffe9 88%, rgba(${rgb},1) 100%)`,
    backgroundSize: "220% 100%",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    filter: `drop-shadow(0 0 28px rgba(${rgb},0.45))`,
  };
}

function MetalText({ rgb, at, children, className }: { rgb: string; at: number; children: ReactNode; className?: string }) {
  return (
    <Tween at={at} dur={4} easing="linear" keyframes={[{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }]} className={className}>
      <span style={metal(rgb)}>{children}</span>
    </Tween>
  );
}

/* ======================================================================================================================
 * Planos
 * ==================================================================================================================== */

/** Fundo comum: escuro com névoa e poeira. */
function Atmosphere({ rgb, seed, fog = 0.45 }: { rgb: string; seed: number; fog?: number }) {
  return (
    <>
      <Fog seed={seed} rgb={rgb} strength={fog * 0.6} />
      <Fog seed={seed + 7} rgb="210,225,215" strength={fog * 0.25} frequency={0.0035} drift={[140, -90]} dur={26} />
      <Bokeh seed={seed} rgb={rgb} />
    </>
  );
}

/** Abertura: uma esfera de energia nasce no escuro, a névoa em volta acende com ela, e tudo vira luz no corte. */
function Teaser() {
  const orbTop = 1180;
  return (
    <Shot at={0} dur={CUES.reveal + 0.3} fadeIn={0.6} fadeOut={0.3}>
      {/* Névoa que só aparece perto da esfera (iluminada por ela). */}
      <Tween at={0.6} dur={4.4} easing="ease-in" keyframes={[{ opacity: 0 }, { opacity: 1 }]} className="absolute inset-0 opacity-0">
        <Fog seed={11} rgb={LIME} strength={0.95} frequency={0.003} drift={[-120, -160]} dur={14} style={{ maskImage: `radial-gradient(circle 520px at 50% ${orbTop}px, black 0%, transparent 100%)` }} />
      </Tween>
      <Bokeh seed={5} rgb={LIME} count={18} className="opacity-60" />
      {/* A esfera: núcleo, halo em camadas e reflexo de lente horizontal; pulsa e cresce até o corte. */}
      <Tween
        at={0.3}
        dur={4.7}
        easing="cubic-bezier(0.5, 0, 0.9, 0.5)"
        keyframes={[
          { opacity: 0, transform: "translate(-50%, -50%) scale(0.15)" },
          { opacity: 1, transform: "translate(-50%, -50%) scale(0.45)", offset: 0.25 },
          { opacity: 0.85, transform: "translate(-50%, -50%) scale(0.5)", offset: 0.4 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(0.75)", offset: 0.7 },
          { opacity: 1, transform: "translate(-50%, -50%) scale(2.6)" },
        ]}
        className="absolute top-[1180px] left-1/2 opacity-0"
      >
        <div className="relative size-[700px]">
          <Tween at={0} dur={0.9} iterations={Infinity} easing="ease-in-out" keyframes={[{ opacity: 0.85, transform: "scale(0.96)" }, { opacity: 1, transform: "scale(1.04)" }, { opacity: 0.85, transform: "scale(0.96)" }]} className="absolute inset-0">
            <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle, rgba(${LIME},0.55) 0%, rgba(${LIME},0.18) 30%, rgba(${LIME},0) 62%)` }} />
          </Tween>
          <div className="absolute inset-[38%] rounded-full blur-[18px]" style={{ background: `radial-gradient(circle, rgba(255,255,235,1) 0%, rgba(${LIME},0.9) 45%, rgba(${LIME},0) 75%)` }} />
          <div className="absolute inset-[46%] rounded-full bg-white blur-[3px] shadow-[0_0_30px_10px_rgba(255,255,240,0.9)]" />
          {/* Reflexo de lente: risco fino e um borrão largo, na horizontal. */}
          <div className="absolute top-1/2 left-1/2 h-[4px] w-[1500px] -translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(90deg,rgba(198,242,90,0)_0%,rgba(198,242,90,0.55)_35%,rgba(255,255,240,0.95)_50%,rgba(198,242,90,0.55)_65%,rgba(198,242,90,0)_100%)] blur-[1px]" />
          <div className="absolute top-1/2 left-1/2 h-[70px] w-[1100px] -translate-x-1/2 -translate-y-1/2 bg-[linear-gradient(90deg,rgba(198,242,90,0)_0%,rgba(198,242,90,0.18)_50%,rgba(198,242,90,0)_100%)] blur-[18px]" />
        </div>
      </Tween>
      <div className="absolute inset-x-[60px] top-[640px] flex flex-col items-center gap-[30px] text-center">
        <Soft at={1.1} dur={1.4} className="font-display text-[60px] font-bold tracking-[0.42em] text-[#dfe7e1]/80 uppercase">
          Algo novo
        </Soft>
        <Wipe at={2.3} dur={1.3} className={cn(DISPLAY, "text-[128px]")}>
          <MetalText rgb={LIME} at={2.3}>
            chega à quadra
          </MetalText>
        </Wipe>
      </div>
      <Bloom at={4.45} rgb={LIME} dur={1.4} peak={1} className="top-[1180px]" />
    </Shot>
  );
}

/** Revelação: o cone de luz acende sobre a insígnia do Melhor Jogador e entra o nome da novidade. */
function RevealShot() {
  const at = CUES.reveal;
  const titleAt = CUES.title - at;
  return (
    <Shot at={at} dur={CUES.howTo[0] - at + 0.3} fadeIn={0.5} fadeOut={0.45}>
      <Atmosphere rgb={LIME} seed={41} fog={0.38} />
      <Spotlight at={0} rgb="225,255,170" focus={760} />
      <Glow rgb={LIME} alpha={0.32} className="top-[260px] left-[110px] size-[860px]" />
      <LightPool rgb={LIME} top={1010} />
      {/* Empurrão lento de câmera durante todo o plano. */}
      <Tween at={0} dur={5.3} easing="linear" keyframes={[{ transform: "scale(1)" }, { transform: "scale(1.05)" }]} className="absolute inset-0">
        <div className="absolute top-[340px] left-1/2 -translate-x-1/2">
          <LightIn at={0.15} dur={1.5}>
            <StageBadge item={badge("craque")} width={680} glint={[1.6, 3.9]} />
          </LightIn>
        </div>
      </Tween>
      <div className="absolute inset-x-[60px] top-[1150px] flex flex-col items-center gap-[34px] text-center">
        <Wipe at={titleAt} dur={1.1} className={cn(DISPLAY, "text-[200px]")}>
          <MetalText rgb={LIME} at={titleAt}>
            Insígnias
          </MetalText>
        </Wipe>
        <Soft at={titleAt + 0.8} className="max-w-[860px] text-[42px] leading-snug text-[#c5cfc7]">
          Cada prêmio da pelada agora vira uma insígnia.
        </Soft>
      </div>
    </Shot>
  );
}

/** Um corte do "como ganhar": fusão com o anterior, a insígnia acende no cone, o nome é revelado e a regra surge. */
function HowToCut({ index }: { index: number }) {
  const item = HOW_TO[index];
  const lead = 0.2; // começa um pouco antes, para fundir com o corte anterior
  const at = CUES.howTo[index] - lead;
  const next = CUES.howTo[index + 1] ?? CUES.breath;
  const isTrio = item.badges.length > 1;
  const isFerro = item.badges[0] === "bola_murcha";
  const rgb = isFerro ? "185,180,170" : LIME;
  return (
    <Shot at={at} dur={next - at + lead} fadeIn={0.4} fadeOut={0.4}>
      <Spotlight at={0} rgb={isFerro ? "200,200,200" : "225,255,170"} focus={isTrio ? 560 : 760} width={isTrio ? 1000 : 760} />
      <LightPool rgb={rgb} top={isTrio ? 740 : 1010} width={isTrio ? 1000 : 720} />
      <Tween at={0} dur={next - at + lead} easing="linear" keyframes={[{ transform: "scale(1.06)" }, { transform: "scale(1)" }]} className="absolute inset-x-0 top-[350px] flex justify-center gap-[6px]">
        {item.badges.map((kind, position) => (
          <LightIn key={kind} at={lead + position * 0.14} dur={0.9} from={1.15}>
            <StageBadge item={badge(kind)} width={isTrio ? 330 : 620} glint={[lead + 1.2 + position * 0.15]} reflection={!isTrio} floatSeed={position * 1.7 + index} />
          </LightIn>
        ))}
      </Tween>
      <div className={cn("absolute inset-x-[60px] flex flex-col items-center gap-[26px] text-center", isTrio ? "top-[900px]" : "top-[1090px]")}>
        <Wipe at={lead + 0.15} dur={0.8} className={cn(DISPLAY, "text-[124px]", isFerro ? "text-[#cfc8bd]" : "text-[#f2f6f3]")}>
          {item.title}
        </Wipe>
        <Soft at={lead + 0.55} dur={0.7} className="max-w-[880px] text-[46px] leading-snug text-[#c5cfc7]">
          {item.rule}
        </Soft>
      </div>
    </Shot>
  );
}

function HowTo() {
  const start = CUES.howTo[0];
  return (
    <>
      {/* Atmosfera e faixa "Como ganhar" contínuas por baixo dos cortes (os cortes só trocam a peça iluminada). */}
      <Shot at={start - 0.2} dur={CUES.breath - start + 0.4} fadeIn={0.4} fadeOut={0.5}>
        <Atmosphere rgb={LIME} seed={61} fog={0.36} />
        <div className="absolute inset-x-0 top-[236px] z-10 flex flex-col items-center gap-[22px]">
          <span className="font-display text-[42px] font-bold tracking-[0.34em] text-(--slide-accent) uppercase">Como ganhar</span>
          <div className="relative h-[4px] w-[420px] overflow-hidden rounded-full bg-white/12">
            <Tween at={0.2} dur={CUES.breath - start} easing="linear" keyframes={[{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }]} className="absolute inset-0 origin-left">
              <div className="size-full rounded-full bg-[linear-gradient(90deg,rgba(198,242,90,0.4),#c6f25a)] shadow-[0_0_14px_rgba(198,242,90,0.7)]" />
            </Tween>
          </div>
        </div>
      </Shot>
      {HOW_TO.map((item, index) => (
        <HowToCut key={item.title} index={index} />
      ))}
    </>
  );
}

/** Raios de luz desenhados um a um, com o mesmo ângulo entre eles, girando devagar. */
function GodRays({ rgb, count = 24, top }: { rgb: string; count?: number; top: number }) {
  const radius = 1300;
  const half = 1.6; // meia-largura de cada raio, em graus
  const rays = Array.from({ length: count }, (_, index) => {
    const angle = (360 / count) * index;
    const a = ((angle - half) * Math.PI) / 180;
    const b = ((angle + half) * Math.PI) / 180;
    return `0,0 ${Math.cos(a) * radius},${Math.sin(a) * radius} ${Math.cos(b) * radius},${Math.sin(b) * radius}`;
  });
  return (
    <div className="pointer-events-none absolute left-1/2" style={{ top }}>
    <Tween at={0} dur={40} easing="linear" keyframes={[{ transform: "translate(-50%, -50%) rotate(0deg)" }, { transform: "translate(-50%, -50%) rotate(45deg)" }]}>
      <svg width={radius * 2} height={radius * 2} viewBox={`${-radius} ${-radius} ${radius * 2} ${radius * 2}`} className="block">
        <defs>
          <radialGradient id="ray-fade" cx="0" cy="0" r={radius} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={`rgb(${rgb})`} stopOpacity="0.55" />
            <stop offset="0.35" stopColor={`rgb(${rgb})`} stopOpacity="0.22" />
            <stop offset="0.8" stopColor={`rgb(${rgb})`} stopOpacity="0" />
          </radialGradient>
          <filter id="ray-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <g filter="url(#ray-blur)" fill="url(#ray-fade)">
          {rays.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </g>
      </svg>
    </Tween>
    </div>
  );
}

/** Clímax: palco dourado, raios girando, a insígnia mais rara. */
function Champion() {
  const at = CUES.champion;
  const titleAt = CUES.championTitle - at;
  return (
    <Shot at={at - 0.1} dur={CUES.collections - at + 0.4} fadeIn={0.35} fadeOut={0.4}>
      <Tween at={0} dur={1.8} easing={EASE_OUT} keyframes={[{ opacity: 0, transform: "scale(0.8)" }, { opacity: 1, transform: "scale(1)" }]} className="absolute inset-0 opacity-0">
        <GodRays rgb={GOLD} top={720} />
      </Tween>
      <Fog seed={77} rgb={GOLD} strength={0.3} />
      <Bokeh seed={78} rgb={GOLD} count={44} />
      <Spotlight at={0.1} rgb="255,232,170" focus={740} width={860} />
      <Glow rgb={GOLD} alpha={0.4} className="top-[300px] left-[60px] size-[960px]" />
      <LightPool rgb={GOLD} top={1010} width={820} />
      <Tween at={0} dur={6} easing="linear" keyframes={[{ transform: "scale(1)" }, { transform: "scale(1.06)" }]} className="absolute inset-0">
        <div className="absolute top-[300px] left-1/2 -translate-x-1/2">
          <LightIn at={0.25} dur={1.7} from={1.35}>
            <StageBadge item={badge("campeao_do_mes")} width={720} glint={[1.7, 3.6]} />
          </LightIn>
        </div>
      </Tween>
      <div className="absolute inset-x-[60px] top-[1120px] flex flex-col items-center gap-[26px] text-center">
        <Soft at={0.7} dur={1} className="font-display text-[44px] font-bold tracking-[0.36em] text-amber-200/90 uppercase">
          A mais rara
        </Soft>
        <Wipe at={titleAt + 0.1} dur={1.1} className={cn(DISPLAY, "text-[150px]")}>
          <MetalText rgb={GOLD} at={titleAt}>
            Campeão do Mês
          </MetalText>
        </Wipe>
        <Soft at={titleAt + 0.9} className="max-w-[880px] text-[46px] leading-snug text-[#e9dcc0]">
          O 1º do ranking de pontos do mês.
        </Soft>
      </div>
      <Bloom at={0.1} rgb={GOLD} dur={1.6} peak={0.9} className="top-[680px]" />
    </Shot>
  );
}

/** Coleções: três palcos pequenos, cada um com a sua luz. */
function Collections() {
  const at = CUES.collections;
  const tints = ["255,150,60", "120,170,255", LIME];
  return (
    <Shot at={at - 0.1} dur={CUES.card - at + 0.35} fadeIn={0.4} fadeOut={0.35}>
      <Atmosphere rgb={LIME} seed={91} fog={0.3} />
      <div className="absolute inset-x-[60px] top-[330px] flex flex-col items-center text-center">
        <Wipe at={0.2} dur={1} className={cn(DISPLAY, "text-[110px]")}>
          Cada mês, uma <span className="text-(--slide-accent)">coleção nova</span>
        </Wipe>
      </div>
      <div className="absolute inset-x-0 top-[800px] flex justify-center gap-[10px]">
        {COLLECTIONS.map((collection, index) => (
          <div key={collection.theme} className="relative flex w-[330px] flex-col items-center gap-[30px]">
            <Glow rgb={tints[index]} alpha={0.35} className="-top-[40px] left-[-35px] size-[400px]" />
            <LightIn at={0.5 + index * 0.22} dur={1} from={1.2} className="w-full">
              <StageBadge item={badge("craque", collection.theme, `c-${collection.theme}`)} width={330} glint={[1.4 + index * 0.2]} floatSeed={index * 2.1} />
            </LightIn>
            <Soft at={0.8 + index * 0.22} dur={0.6} className="font-display text-[44px] font-bold tracking-[0.14em] text-[#d4dcd6] uppercase">
              {collection.label}
            </Soft>
          </div>
        ))}
      </div>
    </Shot>
  );
}

/** Onde cada insígnia do arco cheio fica no palco (centro e largura em px; medido na carta de 470 px em `top-[250px]`). */
const LANDINGS = [
  { x: 369, y: 365, width: 94, rotate: -19.36 },
  { x: 540, y: 336, width: 94, rotate: 0 },
  { x: 711, y: 365, width: 94, rotate: 19.36 },
];

/**
 * A carta com o arco enchendo: cada insígnia desce num rastro de luz até o lugar exato dela no arco (o da esquerda, o do meio
 * e o da direita), encaixa com um anel que se abre e, quando a última chega, a carta com o arco cheio assume no mesmo lugar.
 */
function OnTheCard() {
  const at = CUES.card;
  const flights = CUES.fly.map((time) => time - at + 0.1);
  const flightDur = 0.5;
  const swap = flights[2] + flightDur + 0.15;
  const card = (count: number) => (
    <CardWithBadges badges={ARC.slice(0, count)} hasBand>
      <CanchaCard noPhoto="silhouette" player={PLAYER} photoSizes="470px" className="w-full" />
    </CardWithBadges>
  );
  return (
    <Shot at={at - 0.1} dur={CUES.end - at + 0.4} fadeIn={0.4} fadeOut={0.4}>
      <Atmosphere rgb={LIME} seed={111} fog={0.3} />
      <Spotlight at={0} rgb="225,255,170" focus={1020} width={900} />
      <LightPool rgb={LIME} top={1050} width={700} />
      <div className="absolute inset-x-0 top-[250px] flex justify-center">
        <div className="relative w-[470px]">
          <Tween at={0} dur={0.6} easing="linear" keyframes={[{ opacity: 0 }, { opacity: 1 }]} className="relative opacity-0">
            <Tween at={swap} dur={0.01} easing="linear" keyframes={[{ opacity: 1 }, { opacity: 0 }]}>
              {card(0)}
            </Tween>
          </Tween>
          <Tween at={swap} dur={0.01} easing="linear" keyframes={[{ opacity: 0 }, { opacity: 1 }]} className="absolute inset-0 opacity-0">
            {card(3)}
          </Tween>
        </div>
      </div>
      {flights.map((start, index) => {
        const land = LANDINGS[index];
        const scale = (land.width * 1.85) / 260; // a peça do arco é o corpo da insígnia; a BadgeTile tem o halo em volta
        return (
          <div key={start}>
            {/* Anel de luz no encaixe. */}
            <div className="pointer-events-none absolute" style={{ left: land.x, top: land.y }}>
              <Tween at={start + flightDur} dur={0.7} easing={EASE_OUT} keyframes={[{ opacity: 0, transform: "translate(-50%, -50%) scale(0.3)" }, { opacity: 0.9, offset: 0.05 }, { opacity: 0, transform: "translate(-50%, -50%) scale(1.5)" }]} className="opacity-0">
                <div className="size-[180px] rounded-full border-[3px] border-[rgba(220,255,150,0.9)] shadow-[0_0_30px_rgba(198,242,90,0.8)]" />
              </Tween>
            </div>
            {/* A insígnia descendo; fica no lugar até a carta com o arco cheio assumir. */}
            <Tween at={swap} dur={0.01} easing="linear" keyframes={[{ opacity: 1 }, { opacity: 0 }]} className="absolute top-0 left-0">
              <Tween
                at={start}
                dur={flightDur}
                easing="cubic-bezier(0.45, 0, 0.2, 1)"
                keyframes={[
                  { opacity: 0, transform: "translate(calc(540px - 50%), calc(-80px - 50%)) scale(1.4)", filter: "blur(10px) brightness(2.2)" },
                  { opacity: 1, transform: `translate(calc(${540 + (land.x - 540) * 0.4}px - 50%), calc(180px - 50%)) scale(0.9)`, filter: "blur(3px) brightness(1.5)", offset: 0.4 },
                  { opacity: 1, transform: `translate(calc(${land.x}px - 50%), calc(${land.y}px - 50%)) scale(${scale}) rotate(${land.rotate}deg)`, filter: "blur(0) brightness(1)" },
                ]}
                className="w-[260px] opacity-0"
              >
                <BadgeTile badge={ARC[index]} className="w-full" />
              </Tween>
            </Tween>
          </div>
        );
      })}
      <div className="absolute inset-x-[60px] top-[1240px] flex flex-col items-center gap-[24px] text-center">
        <Wipe at={0.3} dur={1} className={cn(DISPLAY, "text-[104px]")}>
          Até 3 na <span className="text-(--slide-accent)">sua carta</span>
        </Wipe>
        <Soft at={1.5} dur={0.7} className="text-[44px] leading-snug text-[#c5cfc7]">
          À vista de toda a pelada.
        </Soft>
      </div>
    </Shot>
  );
}

/** Fechamento: o chamado, a marca acendendo e a esfera de luz voltando pequena, fechando o ciclo. */
function Ending() {
  const at = CUES.end;
  const slam = CUES.endSlam - at;
  const mark = CUES.endMark - at;
  return (
    <Shot at={at - 0.1} dur={LANCAMENTO_INSIGNIAS_DURATION - at + 0.1} fadeIn={0.45} fadeOut={1}>
      <Atmosphere rgb={LIME} seed={131} fog={0.34} />
      <Glow rgb={LIME} alpha={0.28} className="top-[700px] left-[90px] size-[900px]" />
      <div className="absolute inset-x-[60px] top-[470px] flex flex-col items-center text-center">
        <Soft at={0.2} dur={0.8} className={cn(DISPLAY, "text-[112px] text-[#eef3ef]")}>
          Entre na rodada.
        </Soft>
        <div className="h-[24px]" />
        <Wipe at={slam} dur={1} className={cn(DISPLAY, "text-[172px]")}>
          <MetalText rgb={LIME} at={slam}>
            Ganhe a sua.
          </MetalText>
        </Wipe>
      </div>
      <div className="absolute inset-x-0 top-[1090px] flex flex-col items-center gap-[48px]">
        <LightIn at={mark} dur={1.3} from={1.2}>
          <div className="relative">
            <Glow rgb={LIME} alpha={0.55} className="top-1/2 left-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2" />
            <BrandMark className="relative h-[200px] w-auto drop-shadow-[0_0_30px_rgba(198,242,90,0.6)]" />
          </div>
        </LightIn>
        <Soft at={mark + 0.45} dur={0.8} className="font-display text-[64px] font-extrabold tracking-[0.06em] uppercase">
          Cancha<span className="text-(--slide-accent)">Club</span>
        </Soft>
      </div>
    </Shot>
  );
}

export function LancamentoInsignias() {
  return (
    <VideoStage duration={LANCAMENTO_INSIGNIAS_DURATION} background={<div className="absolute inset-0 -z-10 bg-[#040705]" />}>
      <Teaser />
      <RevealShot />
      <HowTo />
      <Champion />
      <Collections />
      <OnTheCard />
      <Ending />
      <FilmFinish />
    </VideoStage>
  );
}
