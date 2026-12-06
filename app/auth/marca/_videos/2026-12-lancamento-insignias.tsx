"use client";

import type { ReactNode } from "react";
import { CardWithBadges } from "@/components/badge-arc";
import { BadgeTile } from "@/components/badge-tile";
import { BrandLogo, BrandMark } from "@/components/brand-logo";
import { CanchaCard } from "@/components/cancha-card";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import { cn } from "@/lib/utils";
import type { CardThemeKey } from "@/lib/card-themes";
import type { AwardKind, CardBadge } from "@/types/award";
import type { Player } from "@/types/player";
import { Reveal, Shot, Tween, VideoStage } from "../_components/video-kit";

/*
 * Lançamento das insígnias (trailer de 45 s, 9:16), design aprovado pelo dono do app em 2026-12-06
 * (`docs/superpowers/specs/2026-12-06-video-lancamento-insignias-design.md`): clima de trailer de jogo, ensina como se ganha
 * cada insígnia e fecha com "Entre na rodada. Ganhe a sua.". O som (música de suspense e efeitos) é gerado por
 * `scripts/marca/audio/lancamento-insignias.py` com os mesmos tempos de `CUES` e juntado ao vídeo pelo ffmpeg.
 * Regras das insígnias conferidas em `AWARD_LABELS` (`types/award.ts`). Jogador inventado, OVR batendo com as estatísticas.
 */

export const LANCAMENTO_INSIGNIAS_DURATION = 45;

/** Tempos dos cortes (segundos). O script do som usa os mesmos números: mudou aqui, mude lá. */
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

/* ---------- Peças de luz ---------- */

/** Sorteio com semente: partículas iguais a cada exportação. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Faíscas subindo (loop), na cor dada. */
function Sparks({ seed, count, color, className }: { seed: number; count: number; color: string; className?: string }) {
  const random = seeded(seed);
  const sparks = Array.from({ length: count }, (_, index) => ({
    id: index,
    left: 140 + random() * 800,
    size: 3 + random() * 7,
    rise: 2.2 + random() * 2.6,
    phase: random(),
    drift: (random() - 0.5) * 140,
    top: 900 + random() * 700,
  }));
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {sparks.map((spark) => (
        <Tween
          key={spark.id}
          at={-spark.phase * spark.rise}
          dur={spark.rise}
          iterations={Infinity}
          easing="linear"
          keyframes={[
            { transform: "translate(0, 0)", opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { opacity: 0.8, offset: 0.7 },
            { transform: `translate(${spark.drift}px, -620px)`, opacity: 0 },
          ]}
          className="absolute top-0 left-0"
        >
          <span
            className="block rounded-full"
            style={{ marginLeft: spark.left, marginTop: spark.top, width: spark.size, height: spark.size, background: color, boxShadow: `0 0 ${spark.size * 3}px ${color}` }}
          />
        </Tween>
      ))}
    </div>
  );
}

/** Clarão de tela inteira no instante `at` (relativo ao plano). */
function Flash({ at, color = "#ffffff", strength = 0.85, dur = 0.45 }: { at: number; color?: string; strength?: number; dur?: number }) {
  return (
    <Tween
      at={at}
      dur={dur}
      easing="cubic-bezier(0.2, 0.8, 0.2, 1)"
      keyframes={[{ opacity: 0 }, { opacity: strength, offset: 0.08 }, { opacity: 0 }]}
      className="pointer-events-none absolute inset-0 z-30 opacity-0"
    >
      <div className="size-full" style={{ background: color }} />
    </Tween>
  );
}

/** Tremida de câmera no impacto: envolve o conteúdo do plano. */
function Shake({ at, children, className }: { at: number; children: ReactNode; className?: string }) {
  return (
    <Tween
      at={at}
      dur={0.42}
      easing="linear"
      keyframes={[
        { transform: "translate(0, 0)" },
        { transform: "translate(-14px, 9px)" },
        { transform: "translate(12px, -8px)" },
        { transform: "translate(-8px, -5px)" },
        { transform: "translate(6px, 6px)" },
        { transform: "translate(-3px, 2px)" },
        { transform: "translate(0, 0)" },
      ]}
      className={cn("absolute inset-0", className)}
    >
      {children}
    </Tween>
  );
}

/** Feixe de luz descendo do alto até o ponto da insígnia. */
function Beam({ at, color, className }: { at: number; color: string; className?: string }) {
  return (
    <Tween
      at={at}
      dur={1.1}
      keyframes={[
        { opacity: 0, transform: "scaleX(0.2)" },
        { opacity: 1, transform: "scaleX(1)", offset: 0.35 },
        { opacity: 0.55, transform: "scaleX(0.85)" },
      ]}
      className={cn("pointer-events-none absolute top-0 left-1/2 h-[1300px] w-[620px] -translate-x-1/2 opacity-0 blur-[30px]", className)}
    >
      <div className="size-full" style={{ background: `linear-gradient(180deg, ${color} 0%, transparent 92%)`, clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
    </Tween>
  );
}

/** Raios girando atrás da insígnia (clímax). */
function Rays({ color }: { color: string }) {
  return (
    <Tween
      at={0}
      dur={12}
      easing="linear"
      keyframes={[{ transform: "translate(-50%, -50%) rotate(0deg)" }, { transform: "translate(-50%, -50%) rotate(60deg)" }]}
      className="pointer-events-none absolute top-[720px] left-1/2 size-[1900px]"
    >
      <div
        className="size-full rounded-full"
        style={{
          background: `repeating-conic-gradient(from 0deg, ${color} 0deg 6deg, transparent 6deg 22deg)`,
          maskImage: "radial-gradient(circle, black 0%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 62%)",
        }}
      />
    </Tween>
  );
}

/** Brilho redondo atrás de algo (halo de luz). */
function Glow({ color, className }: { color: string; className?: string }) {
  return <div aria-hidden className={cn("pointer-events-none absolute rounded-full blur-[80px]", className)} style={{ background: color }} />;
}

/* ---------- Tipografia ---------- */

/** Título que bate na tela (escala grande → encaixa), para cair junto do impacto do som. */
function Slam({ at, children, className }: { at: number; children: ReactNode; className?: string }) {
  return (
    <Tween
      at={at}
      dur={0.42}
      easing="cubic-bezier(0.2, 0.9, 0.25, 1)"
      keyframes={[
        { opacity: 0, transform: "scale(1.9)", filter: "blur(12px)" },
        { opacity: 1, transform: "scale(0.96)", filter: "blur(0)", offset: 0.7 },
        { opacity: 1, transform: "scale(1)", filter: "blur(0)" },
      ]}
      className={cn("opacity-0", className)}
    >
      {children}
    </Tween>
  );
}

const DISPLAY = "font-display font-extrabold uppercase leading-[0.92] tracking-[0.005em] text-balance";

/* ---------- Planos ---------- */

function Teaser() {
  return (
    <Shot at={0} dur={CUES.reveal} fadeIn={0.4}>
      <Tween
        at={0.2}
        dur={4.8}
        easing="linear"
        keyframes={[{ opacity: 0 }, { opacity: 0.35, offset: 0.15 }, { opacity: 0.1, offset: 0.3 }, { opacity: 0.45, offset: 0.55 }, { opacity: 0.15, offset: 0.7 }, { opacity: 0.9 }]}
        className="absolute inset-0 opacity-0"
      >
        <Glow color="rgba(170,230,60,0.35)" className="top-[620px] left-[190px] size-[700px]" />
      </Tween>
      <div className="absolute inset-x-[60px] top-[700px] flex flex-col items-center gap-[28px] text-center">
        <Tween
          at={1}
          dur={1.4}
          keyframes={[{ opacity: 0, letterSpacing: "0.6em" }, { opacity: 0.75, letterSpacing: "0.32em" }]}
          className="font-display text-[64px] font-bold uppercase opacity-0"
        >
          Algo novo
        </Tween>
        <Tween
          at={2.4}
          dur={1.2}
          keyframes={[{ opacity: 0, transform: "scale(1.15)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }]}
          className={cn(DISPLAY, "text-[132px] text-(--slide-accent) opacity-0")}
        >
          chega à quadra
        </Tween>
      </div>
      {/* A faísca: um ponto de luz que cresce até o clarão do corte. */}
      <Tween
        at={3.9}
        dur={1.1}
        easing="cubic-bezier(0.7, 0, 0.9, 0.4)"
        keyframes={[{ opacity: 0, transform: "translate(-50%, -50%) scale(0.2)" }, { opacity: 1, transform: "translate(-50%, -50%) scale(1)", offset: 0.3 }, { opacity: 1, transform: "translate(-50%, -50%) scale(9)" }]}
        className="absolute top-[1300px] left-1/2 size-[60px] rounded-full bg-white opacity-0 shadow-[0_0_80px_30px_rgba(210,255,140,0.9)]"
      />
    </Shot>
  );
}

function RevealShot() {
  const at = CUES.reveal;
  const titleAt = CUES.title - at;
  return (
    <Shot at={at} dur={CUES.howTo[0] - at}>
      <Shake at={titleAt}>
        <Beam at={0} color="rgba(225,255,170,0.55)" />
        <Glow color="rgba(170,230,60,0.28)" className="top-[380px] left-[140px] size-[800px]" />
        <Sparks seed={7} count={26} color="#e6ff9a" />
        <Tween
          at={0}
          dur={5}
          easing="linear"
          keyframes={[{ transform: "scale(1)" }, { transform: "scale(1.07)" }]}
          className="absolute top-[300px] left-1/2 w-[700px] -translate-x-1/2"
        >
          <Tween
            at={0}
            dur={1.1}
            easing="cubic-bezier(0.16, 1, 0.3, 1)"
            keyframes={[{ opacity: 0, transform: "scale(1.6)", filter: "blur(28px) brightness(3)" }, { opacity: 1, transform: "scale(1)", filter: "blur(0) brightness(1)" }]}
            className="opacity-0"
          >
            <BadgeTile badge={badge("craque")} className="w-full" />
          </Tween>
        </Tween>
        <div className="absolute inset-x-[60px] top-[1110px] flex flex-col items-center gap-[36px] text-center">
          <Slam at={titleAt} className={cn(DISPLAY, "text-[200px] text-(--slide-accent) drop-shadow-[0_0_40px_rgba(190,255,80,0.45)]")}>
            Insígnias
          </Slam>
          <Reveal at={titleAt + 0.7} from="fade" dur={0.8} className="max-w-[860px] text-[42px] leading-snug text-[#c5cfc7]">
            Cada prêmio da pelada agora vira uma insígnia.
          </Reveal>
        </div>
      </Shake>
      <Flash at={0} />
      <Flash at={titleAt} strength={0.35} color="#e6ff9a" />
    </Shot>
  );
}

/** Um corte do "como ganhar": a insígnia bate, o nome entra e a regra aparece. */
function HowToCut({ index }: { index: number }) {
  const item = HOW_TO[index];
  const at = CUES.howTo[index];
  const next = CUES.howTo[index + 1] ?? CUES.breath;
  const isTrio = item.badges.length > 1;
  const isFerro = item.badges[0] === "bola_murcha";
  return (
    <Shot at={at} dur={next - at} fadeIn={0.04} fadeOut={0.04}>
      <Shake at={0}>
        <Glow color={isFerro ? "rgba(140,140,140,0.18)" : "rgba(170,230,60,0.22)"} className="top-[380px] left-[190px] size-[700px]" />
        <Tween
          at={0}
          dur={next - at}
          easing="linear"
          keyframes={[{ transform: "scale(1.04)" }, { transform: "scale(1)" }]}
          className="absolute inset-x-0 top-[360px] flex justify-center gap-[10px]"
        >
          {item.badges.map((kind, position) => (
            <Tween
              key={kind}
              at={position * 0.12}
              dur={0.45}
              easing="cubic-bezier(0.16, 1, 0.3, 1)"
              keyframes={[{ opacity: 0, transform: "scale(1.5)", filter: "blur(16px) brightness(2.5)" }, { opacity: 1, transform: "scale(1)", filter: "blur(0) brightness(1)" }]}
              className="opacity-0"
            >
              <BadgeTile badge={badge(kind)} className={isTrio ? "w-[330px]" : "w-[600px]"} />
            </Tween>
          ))}
        </Tween>
        <div className={cn("absolute inset-x-[60px] flex flex-col items-center gap-[28px] text-center", isTrio ? "top-[860px]" : "top-[1060px]")}>
          <Tween
            at={0.12}
            dur={0.4}
            easing="cubic-bezier(0.16, 1, 0.3, 1)"
            keyframes={[{ opacity: 0, transform: "translateX(-120px)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }]}
            className={cn(DISPLAY, "text-[128px] opacity-0", isFerro ? "text-[#c9c2b8]" : "text-[#f2f6f3]")}
          >
            {item.title}
          </Tween>
          <Reveal at={0.5} from="fade" dur={0.5} className="max-w-[880px] text-[46px] leading-snug text-[#c5cfc7]">
            {item.rule}
          </Reveal>
        </div>
      </Shake>
      <Flash at={0} strength={0.5} dur={0.3} />
    </Shot>
  );
}

function HowTo() {
  const start = CUES.howTo[0];
  return (
    <>
      {/* Faixa "Como ganhar" e o contador ficam fixos durante os cortes. */}
      <Shot at={start} dur={CUES.breath - start} fadeIn={0.2} fadeOut={0.05}>
        <div className="absolute inset-x-0 top-[240px] flex flex-col items-center gap-[22px]">
          <span className="font-display text-[44px] font-bold tracking-[0.32em] text-(--slide-accent) uppercase">Como ganhar</span>
          <div className="flex gap-[14px]">
            {HOW_TO.map((item, index) => (
              <Tween
                key={item.title}
                at={CUES.howTo[index] - start}
                dur={0.3}
                keyframes={[{ backgroundColor: "rgba(255,255,255,0.18)", transform: "scale(1)" }, { backgroundColor: "#c6f25a", transform: "scale(1.35)", offset: 0.5 }, { backgroundColor: "#c6f25a", transform: "scale(1)" }]}
                className="size-[16px] rounded-full bg-white/20"
              />
            ))}
          </div>
        </div>
        <Sparks seed={21} count={18} color="#d9ff8a" className="opacity-60" />
      </Shot>
      {HOW_TO.map((item, index) => (
        <HowToCut key={item.title} index={index} />
      ))}
    </>
  );
}

function Champion() {
  const at = CUES.champion;
  const titleAt = CUES.championTitle - at;
  return (
    <Shot at={at} dur={CUES.collections - at} fadeIn={0.03}>
      <Shake at={0}>
        <Rays color="rgba(255,205,90,0.16)" />
        <Glow color="rgba(255,190,60,0.32)" className="top-[330px] left-[90px] size-[900px]" />
        <Beam at={0} color="rgba(255,225,150,0.6)" />
        <Sparks seed={99} count={44} color="#ffd36b" />
        <Tween
          at={0}
          dur={5.6}
          easing="linear"
          keyframes={[{ transform: "scale(1)" }, { transform: "scale(1.08)" }]}
          className="absolute top-[280px] left-1/2 w-[760px] -translate-x-1/2"
        >
          <Tween
            at={0}
            dur={1.3}
            easing="cubic-bezier(0.16, 1, 0.3, 1)"
            keyframes={[{ opacity: 0, transform: "scale(1.8) rotate(-6deg)", filter: "blur(30px) brightness(3)" }, { opacity: 1, transform: "none", filter: "blur(0) brightness(1)" }]}
            className="opacity-0"
          >
            <BadgeTile badge={badge("campeao_do_mes")} className="w-full" />
          </Tween>
        </Tween>
        <div className="absolute inset-x-[60px] top-[1080px] flex flex-col items-center gap-[30px] text-center">
          <Tween
            at={0.5}
            dur={0.8}
            keyframes={[{ opacity: 0, letterSpacing: "0.6em" }, { opacity: 1, letterSpacing: "0.34em" }]}
            className="font-display text-[46px] font-bold text-amber-300 uppercase opacity-0"
          >
            A mais rara
          </Tween>
          <Slam at={titleAt} className={cn(DISPLAY, "text-[150px] text-amber-200 drop-shadow-[0_0_50px_rgba(255,190,60,0.55)]")}>
            Campeão do Mês
          </Slam>
          <Reveal at={titleAt + 0.7} from="fade" dur={0.7} className="max-w-[880px] text-[46px] leading-snug text-[#e9dcc0]">
            O 1º do ranking de pontos do mês.
          </Reveal>
        </div>
      </Shake>
      <Flash at={0} color="#fff3cf" strength={1} dur={0.6} />
      <Flash at={titleAt} color="#ffd36b" strength={0.3} />
    </Shot>
  );
}

function Collections() {
  const at = CUES.collections;
  return (
    <Shot at={at} dur={CUES.card - at} fadeIn={0.04}>
      <Glow color="rgba(170,230,60,0.16)" className="top-[600px] left-[90px] size-[900px]" />
      <div className="absolute inset-x-[60px] top-[330px] flex flex-col items-center text-center">
        <Slam at={0.1} className={cn(DISPLAY, "text-[112px]")}>
          Cada mês, uma <span className="text-(--slide-accent)">coleção nova</span>
        </Slam>
      </div>
      <div className="absolute inset-x-0 top-[860px] flex justify-center gap-[14px]">
        {COLLECTIONS.map((collection, index) => (
          <div key={collection.theme} className="flex w-[320px] flex-col items-center gap-[18px]">
            <Tween
              at={0.4 + index * 0.3}
              dur={0.45}
              easing="cubic-bezier(0.16, 1, 0.3, 1)"
              keyframes={[{ opacity: 0, transform: "translateY(60px) scale(1.3)", filter: "blur(14px) brightness(2.5)" }, { opacity: 1, transform: "none", filter: "blur(0) brightness(1)" }]}
              className="w-full opacity-0"
            >
              <BadgeTile badge={badge("craque", collection.theme, `c-${collection.theme}`)} className="w-full" />
            </Tween>
            <Reveal at={0.6 + index * 0.3} from="fade" dur={0.4} className="font-display text-[44px] font-bold tracking-[0.12em] text-[#c5cfc7] uppercase">
              {collection.label}
            </Reveal>
          </div>
        ))}
      </div>
    </Shot>
  );
}

/** A carta com o arco enchendo: uma camada por número de insígnias, trocadas no instante em que cada uma chega. */
function OnTheCard() {
  const at = CUES.card;
  const arrivals = CUES.fly.map((time) => time - at + 0.3);
  const layers = [0, 1, 2, 3];
  return (
    <Shot at={at} dur={CUES.end - at} fadeIn={0.04}>
      <Glow color="rgba(170,230,60,0.2)" className="top-[420px] left-[190px] size-[700px]" />
      <div className="absolute inset-x-0 top-[250px] flex justify-center">
        <div className="relative w-[470px]">
          {layers.map((count) => {
            const show = count === 0 ? 0 : arrivals[count - 1];
            const hide = arrivals[count];
            const card = (
              <CardWithBadges badges={ARC.slice(0, count)} hasBand>
                <CanchaCard noPhoto="silhouette" player={PLAYER} photoSizes="470px" className="w-full" />
              </CardWithBadges>
            );
            return (
              <Tween
                key={count}
                at={show}
                dur={0.08}
                easing="linear"
                keyframes={[{ opacity: 0 }, { opacity: 1 }]}
                className={cn("opacity-0", count === 0 ? "relative" : "absolute inset-0")}
              >
                {hide === undefined ? card : <HideAt at={hide}>{card}</HideAt>}
              </Tween>
            );
          })}
        </div>
      </div>
      {/* Cada insígnia voa de baixo até o arco. */}
      {CUES.fly.map((time, index) => (
        <Tween
          key={time}
          at={time - at}
          dur={0.32}
          easing="cubic-bezier(0.5, 0, 0.75, 0)"
          keyframes={[
            { opacity: 0, transform: "translate(-50%, 0) scale(1.5)" },
            { opacity: 1, transform: "translate(-50%, -300px) scale(1.2)", offset: 0.25 },
            { opacity: 0, transform: `translate(calc(-50% + ${(index - 1) * 150}px), -1180px) scale(0.35)` },
          ]}
          className="absolute top-[1500px] left-1/2 w-[300px] opacity-0"
        >
          <BadgeTile badge={ARC[index]} className="w-full" />
        </Tween>
      ))}
      {CUES.fly.map((time) => (
        <Flash key={time} at={time - at + 0.3} strength={0.18} dur={0.25} color="#e6ff9a" />
      ))}
      <div className="absolute inset-x-[60px] top-[1240px] flex flex-col items-center gap-[24px] text-center">
        <Slam at={0.15} className={cn(DISPLAY, "text-[104px]")}>
          Até 3 na <span className="text-(--slide-accent)">sua carta</span>
        </Slam>
        <Reveal at={1.4} from="fade" dur={0.5} className="text-[44px] leading-snug text-[#c5cfc7]">
          À vista de toda a pelada.
        </Reveal>
      </div>
    </Shot>
  );
}

/** Some no instante `at` (relativo ao plano, como todo `Tween`), sem transição. */
function HideAt({ at, children }: { at: number; children: ReactNode }) {
  return (
    <Tween at={at} dur={0.08} easing="linear" keyframes={[{ opacity: 1 }, { opacity: 0 }]}>
      {children}
    </Tween>
  );
}

function Ending() {
  const at = CUES.end;
  return (
    <Shot at={at} dur={LANCAMENTO_INSIGNIAS_DURATION - at} fadeIn={0.05} fadeOut={0.7}>
      <Shake at={CUES.endSlam - at}>
        <Glow color="rgba(170,230,60,0.25)" className="top-[560px] left-[140px] size-[800px]" />
        <div className="absolute inset-x-[60px] top-[480px] flex flex-col items-center text-center">
          <Reveal at={0.2} from="up" dur={0.5} className={cn(DISPLAY, "text-[118px]")}>
            Entre na rodada.
          </Reveal>
          <div className="h-[20px]" />
          <Slam at={CUES.endSlam - at} className={cn(DISPLAY, "text-[176px] text-(--slide-accent) drop-shadow-[0_0_44px_rgba(190,255,80,0.45)]")}>
            Ganhe a sua.
          </Slam>
        </div>
        <div className="absolute inset-x-0 top-[1080px] flex flex-col items-center gap-[56px]">
          <Reveal at={CUES.endMark - at} from="pop" dur={0.6}>
            <BrandMark className="h-[200px] w-auto" />
          </Reveal>
          <Reveal at={CUES.endMark - at + 0.3} from="fade" dur={0.6}>
            <BrandLogo markClassName="hidden" textClassName="text-[64px] tracking-[0.04em]" />
          </Reveal>
        </div>
      </Shake>
      <Flash at={CUES.endMark - at} strength={0.4} color="#e6ff9a" />
    </Shot>
  );
}

export function LancamentoInsignias() {
  return (
    <VideoStage duration={LANCAMENTO_INSIGNIAS_DURATION} background={<div className="absolute inset-0 -z-10 bg-[#050806]" />}>
      <Teaser />
      <RevealShot />
      <HowTo />
      <Champion />
      <Collections />
      <OnTheCard />
      <Ending />
    </VideoStage>
  );
}
