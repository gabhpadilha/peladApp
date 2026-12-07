"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/badge";
import { AwardedCard } from "@/components/awarded-card";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { Button } from "@/components/ui/button";
import { assignFormation, FORMATION_SLOTS } from "@/lib/formation";
import { cn } from "@/lib/utils";
import { AWARD_LABELS, formatAwardResult, type Award } from "@/types/award";

/**
 * O salão de premiação (2026-12-06, `scripts/blender/salao-premiacao.py`): a noite inteira numa cena só do Blender. Cada
 * trecho do vídeo leva a câmera de uma parada à seguinte e termina numa pose quase parada; o seguinte começa exatamente desse
 * quadro, então a troca de vídeo no toque não aparece. Por cima, ao vivo, a insígnia, o nome e a carta de cada um, nos pontos
 * da tela que o Blender exportou (`<trecho>-slots.json`, em % de um quadro 9:16) e nos segundos em que cada anel acende.
 *
 * Semana normal: abertura (cortina → destaques), destaques-murcha, murcha-melhor.
 * Última semana do mês: abertura, destaques-time, time-murcha, murcha-melhor, melhor-campeao.
 */
export const HALL_SEGMENTS = {
  abertura: {
    duration: 5.833,
    stops: [[26.04, 43.79], [50.0, 43.79], [73.96, 43.79], [20.86, 58.6], [50.0, 58.6], [79.14, 58.6]],
    cues: [3.5, 3.733, 3.967, 4.2, 4.433, 4.667],
  },
  "destaques-time": {
    duration: 5.433,
    stops: [[50.0, 34.81], [50.0, 43.94], [32.82, 53.03], [67.18, 53.03], [50.0, 62.73]],
    cues: [2.233, 2.533, 2.833, 3.133, 3.433, 4.2],
  },
  "time-murcha": { duration: 5.967, stops: [[50.0, 64.92]], cues: [5.2] },
  "destaques-murcha": { duration: 5.367, stops: [[50.0, 64.92]], cues: [4.6] },
  "murcha-melhor": { duration: 7.167, stops: [[50.0, 71.26]], cues: [4.167] },
  "melhor-campeao": { duration: 7.567, stops: [[50.0, 76.76]], cues: [4.433] },
} as const satisfies Record<string, { duration: number; stops: readonly (readonly [number, number])[]; cues: readonly number[] }>;

export type HallSegment = keyof typeof HALL_SEGMENTS;

/** O que acontece em cada parada do salão. */
export type HallStop =
  | { kind: "destaques"; awards: Award[] }
  | { kind: "time"; awards: Award[] }
  | { kind: "murcha"; awards: Award[] }
  | { kind: "melhor"; award: Award }
  | { kind: "campeao"; award: Award };

export type HallLeg = { segment: HallSegment; stop: HallStop };

/** Pasta dos vídeos (`<trecho>.mp4|webm`, `<trecho>.jpg` = último quadro, `<trecho>-inicio.jpg` = primeiro). */
export const HALL_MEDIA = "/revelacao/salao";

/** Quantos destaques cabem nos pedestais (2 fileiras de 3); os outros ficam no quadro de honra. */
export const HALL_HIGHLIGHT_SLOTS = 6;

/**
 * Monta o caminho da câmera da noite. A cortina abre sobre os destaques; o Time do Mês só na última semana do mês; a Bola
 * Murcha toda semana; o Melhor Jogador; e o Campeão do Mês fecha a noite do fim do mês ("é a maior revelação").
 */
export function planHall(highlights: Award[], month: Award[], zoeira: Award[], best: Award | null, champion: Award | null): HallLeg[] {
  const legs: HallLeg[] = [{ segment: "abertura", stop: { kind: "destaques", awards: highlights.slice(0, HALL_HIGHLIGHT_SLOTS) } }];
  if (month.length > 0) {
    legs.push({ segment: "destaques-time", stop: { kind: "time", awards: month } });
    legs.push({ segment: "time-murcha", stop: { kind: "murcha", awards: zoeira } });
  } else {
    legs.push({ segment: "destaques-murcha", stop: { kind: "murcha", awards: zoeira } });
  }
  if (best) legs.push({ segment: "murcha-melhor", stop: { kind: "melhor", award: best } });
  if (best && champion) legs.push({ segment: "melhor-campeao", stop: { kind: "campeao", award: champion } });
  return legs;
}

type RevealHallProps = {
  legs: HallLeg[];
  /** Trecho que está tocando; -1 = cortina fechada, esperando o toque. */
  current: number;
  nextLabel: string;
  onNext: () => void;
  mediaBase?: string;
};

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` }) satisfies CSSProperties;
const at = ([x, y]: readonly [number, number]) => ({ left: `${x}%`, top: `${y}%` }) satisfies CSSProperties;

/** A noite no salão: um `<video>` por trecho, empilhados; o próximo já carregado espera o toque. */
export function RevealHall({ legs, current, nextLabel, onNext, mediaBase = HALL_MEDIA }: RevealHallProps) {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // O trecho que aparece: só troca quando o próximo já está tocando (o primeiro quadro dele é o último do anterior).
  const [shown, setShown] = useState(0);
  // Trecho cujas sobreposições estão valendo (o relógio delas começa quando o vídeo começa a tocar).
  const [live, setLive] = useState<number | null>(null);

  useEffect(() => {
    if (current < 0) return;
    const video = videoRefs.current[current];
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!video || isReduced) {
      setShown(current);
      setLive(current);
      return;
    }
    const handlePlaying = () => {
      setShown(current);
      setLive(current);
    };
    video.addEventListener("playing", handlePlaying, { once: true });
    video.currentTime = 0;
    video.play().catch(() => handlePlaying());
    return () => video.removeEventListener("playing", handlePlaying);
  }, [current]);

  const leg = current >= 0 && live === current ? legs[current] : null;
  const meta = leg ? HALL_SEGMENTS[leg.segment] : null;
  const buttonAt = meta ? Math.max(meta.cues.at(-1) ?? 0, meta.duration - 1.2) + 1.0 : 0;

  return (
    <section aria-live="polite" className="absolute inset-0 overflow-hidden bg-black">
      {/* O palco 9:16 cobre a tela; vídeo e sobreposições usam as mesmas porcentagens. */}
      <div className="absolute top-1/2 left-1/2 aspect-9/16 w-[max(100%,calc(100dvh*9/16))] -translate-1/2 [container-type:size]">
        {legs.map((item, index) => (
          <video
            key={item.segment}
            ref={(element) => {
              videoRefs.current[index] = element;
            }}
            aria-hidden
            muted
            playsInline
            preload={index <= Math.max(current, 0) + 1 ? "auto" : "none"}
            poster={`${mediaBase}/${item.segment}-inicio.jpg`}
            className={cn("pointer-events-none absolute inset-0 size-full object-cover motion-reduce:hidden", index !== shown && "invisible")}
          >
            <source src={`${mediaBase}/${item.segment}.webm`} type="video/webm" />
            <source src={`${mediaBase}/${item.segment}.mp4`} type="video/mp4" />
          </video>
        ))}
        {/* Movimento reduzido: o último quadro de cada parada, parado. */}
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block"
          style={{ backgroundImage: `url(${mediaBase}/${legs[Math.max(current, 0)]?.segment}.jpg)` }}
        />
        {leg && meta && <StopOverlay key={current} stop={leg.stop} stops={meta.stops} cues={meta.cues} />}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/80 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-black/90 to-transparent" />

      {leg && (
        <>
          <StopHeading key={`h${current}`} stop={leg.stop} />
          <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
            <Button
              key={`b${current}`}
              size="lg"
              style={delay(buttonAt)}
              className="h-11 w-full max-w-sm animate-[reveal-fade_0.4s_ease-out_both] text-base"
              onClick={onNext}
            >
              {nextLabel}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

/** O título de cada parada, no alto (o que se lê primeiro). */
function StopHeading({ stop }: { stop: HallStop }) {
  const lines: Record<HallStop["kind"], [string, string]> = {
    destaques: ["Noite de premiação", "Destaques da rodada"],
    time: ["Prêmio do mês", "Time do Mês"],
    murcha: ["Zoeira da rodada", AWARD_LABELS.bola_murcha.title],
    melhor: ["Novo título", AWARD_LABELS.craque.title],
    campeao: ["Prêmio do mês", AWARD_LABELS.campeao_do_mes.title],
  };
  const [kicker, title] = lines[stop.kind];
  return (
    <div className="absolute inset-x-0 top-0 flex animate-[reveal-in_0.5s_ease-out_both] flex-col items-center gap-1 px-4 pt-22 text-center">
      <span className="text-xs font-semibold tracking-[0.3em] text-[#e9c46a] uppercase">{kicker}</span>
      <span className="font-display text-4xl leading-none font-extrabold text-balance uppercase">{title}</span>
    </div>
  );
}

type PedestalLayout = {
  /** Largura da insígnia, em % da largura do palco. */
  badge: number;
  /** Onde a base da insígnia fica acima do centro do anel, em % da altura do palco (negativo = desce no pedestal). */
  lift: number;
  /** Onde o nome começa abaixo do centro do anel (passando a borda do pedestal), em % da altura do palco. */
  below: number;
  hasTitle: boolean;
};

/** A insígnia que sobe do anel quando ele acende, com o nome grande embaixo do pedestal. */
function PedestalWinner({ award, point, cue, layout }: { award: Award; point: readonly [number, number]; cue: number; layout: PedestalLayout }) {
  return (
    <div className="absolute" style={at(point)}>
      <span
        style={{ ...delay(cue), width: `${layout.badge}cqw`, bottom: `${layout.lift}cqh` }}
        className="absolute left-0 block -translate-x-1/2 animate-[star-set_0.6s_cubic-bezier(0.23,1,0.32,1)_both] drop-shadow-[0_6px_14px_rgba(0,0,0,0.7)]"
      >
        <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} className="w-full" />
      </span>
      <span
        style={{ ...delay(cue + 0.35), top: `${layout.below}cqh` }}
        className="absolute left-0 flex w-[26cqw] -translate-x-1/2 animate-[reveal-fade_0.4s_ease-out_both] flex-col items-center text-center leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
      >
        <span className={cn("w-full truncate font-display font-bold uppercase", layout.hasTitle ? "text-lg" : "text-base")}>{award.card.nickname}</span>
        {layout.hasTitle && <span className="text-xs text-white/75">{AWARD_LABELS[award.kind].title}</span>}
      </span>
    </div>
  );
}

// A insígnia nasce de dentro do anel (a base desce no pedestal) e o nome fica logo depois da borda dele.
const HIGHLIGHT_BACK: PedestalLayout = { badge: 12, lift: -2.4, below: 3.8, hasTitle: true };
const HIGHLIGHT_FRONT: PedestalLayout = { badge: 13, lift: -2.6, below: 5.4, hasTitle: true };
const TEAM_SPOT: PedestalLayout = { badge: 7.5, lift: -0.6, below: 2.4, hasTitle: false };

/** A carta de quem ganhou o prêmio grande: primeiro a insígnia na luz, depois o nome, depois a carta no pedestal. */
function StarWinner({ award, point, cue, nameBelow }: { award: Award; point: readonly [number, number]; cue: number; nameBelow: number }) {
  return (
    <div className="absolute w-[42%] -translate-x-1/2 -translate-y-[96%]" style={at(point)}>
      <div className="flex w-full flex-col items-center gap-[5%]">
        <span style={delay(cue)} className="block w-[30%] animate-[star-set_0.6s_cubic-bezier(0.23,1,0.32,1)_both]">
          <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} isLayered className="w-full" />
        </span>
        <div style={delay(cue + 0.9)} className="spot-card w-full motion-reduce:opacity-100!">
          <UniformCard player={award.card}>
            <PlayerCard player={award.card} size="fill" />
          </UniformCard>
        </div>
      </div>
      <p
        style={{ ...delay(cue + 0.5), marginTop: `${nameBelow}cqh` }}
        className="absolute inset-x-[-40%] top-full animate-[reveal-fade_0.4s_ease-out_both] text-center font-display text-3xl leading-none font-extrabold uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
      >
        {award.card.nickname}
        <span className="mt-1 block font-sans text-sm font-normal tracking-normal text-white/75 normal-case tabular-nums">{formatAwardResult(award)}</span>
      </p>
    </div>
  );
}

function StopOverlay({ stop, stops, cues }: { stop: HallStop; stops: readonly (readonly [number, number])[]; cues: readonly number[] }): ReactNode {
  switch (stop.kind) {
    case "destaques":
      return stop.awards.map((award, index) => (
        <PedestalWinner key={award.id} award={award} point={stops[index]} cue={cues[index] ?? 0} layout={index < 3 ? HIGHLIGHT_BACK : HIGHLIGHT_FRONT} />
      ));
    case "time": {
      const slots = assignFormation(stop.awards.map((award) => ({ position: award.card.position, award })));
      return FORMATION_SLOTS.map((slot, index) => {
        const placed = slots[slot.key];
        return placed ? <PedestalWinner key={slot.key} award={placed.award} point={stops[index]} cue={cues[index] ?? 0} layout={TEAM_SPOT} /> : null;
      });
    }
    case "murcha": {
      const shown = stop.awards.slice(0, 2);
      const [x, y] = stops[0];
      return (
        <ul className="absolute flex w-full -translate-x-1/2 -translate-y-full justify-center gap-[4%] px-4" style={{ left: `${x}%`, top: `${y - 7}%` }}>
          {shown.map((award, index) => (
            <li key={award.id} style={{ "--d": `${(cues[0] ?? 0) + index * 0.3}s` } as CSSProperties} className="w-[36%]">
              <div className="stage-flop motion-reduce:opacity-100!">
                <AwardedCard award={award} />
              </div>
              <p style={delay((cues[0] ?? 0) + 1.0)} className="mt-2 animate-[reveal-fade_0.4s_ease-out_both] text-center text-sm text-white/80 tabular-nums">
                {award.card.nickname} · {formatAwardResult(award)}
              </p>
            </li>
          ))}
        </ul>
      );
    }
    case "melhor":
    case "campeao":
      // O nome passa a borda da frente do anel (o do Campeão é maior).
      return <StarWinner award={stop.award} point={stops[0]} cue={cues[0] ?? 0} nameBelow={stop.kind === "melhor" ? 5.5 : 5.2} />;
  }
}
