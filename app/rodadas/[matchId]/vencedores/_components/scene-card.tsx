import type { CSSProperties } from "react";
import { Badge } from "@/components/badge";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { cn } from "@/lib/utils";
import type { Award } from "@/types/award";

/**
 * A carta como peça do salão (2026-12-07, pedido do dono do app: "a carta como parte do cenário, com fino acabamento,
 * trabalho de sombra e luz", "sem a impressão de colagem", "sempre na mesma dimensão"). A carta não muda de tamanho em
 * nenhum momento: ela sobe de dentro do pedestal (cortada na linha do piso) ou cai no chão; a escala nunca é animada.
 *
 * Em volta dela, só camadas separadas (a carta não recebe `filter`, `mix-blend-mode` nem máscara, por causa do iPhone):
 * a poça de luz do canto no piso, a sombra de contato que nasce quando a base toca o chão, o reflexo no piso brilhante,
 * a luz que vem de cima (topo aceso, base na sombra), o contorno na cor da luz do canto e a névoa rasteira na frente da base.
 */

/** Largura da carta em % da largura do palco 9:16: a mesma em todas as paradas. */
export const SCENE_CARD_WIDTH = 38;
/** Folga do `UniformCard` (8% da largura de cada lado) e a altura do desenho da carta (5:7 dentro da folga), em larguras. */
const PAD = 0.08;
const FACE_H = 0.84 * 1.4;

/** A luz de cada canto do salão (a mesma cor do Blender). */
export type SceneLight = "warm" | "gold" | "cold";

const LIGHT: Record<SceneLight, { rgb: string; pool: number; rim: number; top: number }> = {
  warm: { rgb: "255 214 150", pool: 0.16, rim: 0.55, top: 0.2 },
  gold: { rgb: "255 188 92", pool: 0.2, rim: 0.65, top: 0.24 },
  cold: { rgb: "170 200 255", pool: 0.14, rim: 0.42, top: 0.14 },
};

type SceneCardProps = {
  award: Award;
  /** A base da carta, em % do palco (centro do anel ou o chão). */
  point: readonly [number, number];
  /** Segundo em que a carta começa a entrar. */
  cue: number;
  light: SceneLight;
  /** `rise`: sobe de dentro do pedestal. `drop`: cai no chão e tomba de leve (a zoeira). */
  entrance: "rise" | "drop";
  /** A insígnia aparece antes, sozinha na luz, e a carta sobe embaixo dela. */
  badgeCue?: number;
};

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` }) satisfies CSSProperties;

function CardFace({ award }: { award: Award }) {
  return (
    <UniformCard player={award.card}>
      <span className="relative block">
        <PlayerCard player={award.card} size="fill" />
      </span>
    </UniformCard>
  );
}

export function SceneCard({ award, point, cue, light, entrance, badgeCue }: SceneCardProps) {
  const tone = LIGHT[light];
  const color = (alpha: number) => `rgb(${tone.rgb} / ${alpha})`;
  const isDrop = entrance === "drop";
  // Quando a base toca o chão: na subida, logo que a carta começa a sair; na queda, no fim da queda.
  const touch = isDrop ? cue + 0.59 : cue + 0.15;

  return (
    <div className="pointer-events-none absolute" style={{ left: `${point[0]}%`, top: `${point[1]}%` }}>
      {/* Poça de luz do canto no piso, sob a carta. */}
      <span
        aria-hidden
        style={{ ...delay(cue), background: `radial-gradient(closest-side, ${color(tone.pool)}, transparent)` }}
        className="absolute h-[9cqh] w-[70cqw] -translate-1/2 animate-[scene-glow_1.2s_ease-out_both]"
      />
      {/* Brilho atrás da carta: separa a carta do fundo sem contorno desenhado. */}
      <span
        aria-hidden
        style={{ ...delay(cue + 0.2), background: `radial-gradient(closest-side, ${color(0.22)}, transparent)`, width: `${SCENE_CARD_WIDTH * 1.9}cqw` }}
        className="absolute bottom-0 h-[52cqh] -translate-x-1/2 translate-y-[12%] animate-[scene-glow_1.4s_ease-out_both]"
      />

      {/* Reflexo no piso brilhante: a carta de cabeça para baixo, curta e apagada, sumindo no chão (degradê na opacidade,
          nunca uma faixa preta por cima). Não existe na zoeira: a carta cai em cima da bola, que não espelha. */}
      {!isDrop && (
        <span
          aria-hidden
          style={{
            ...delay(touch),
            width: `${SCENE_CARD_WIDTH}cqw`,
            maskImage: "linear-gradient(180deg, black, transparent 85%)",
            WebkitMaskImage: "linear-gradient(180deg, black, transparent 85%)",
          }}
          className="absolute top-0 h-[4.5cqh] -translate-x-1/2 overflow-hidden opacity-[0.14] animate-[scene-reflect-rise_1.1s_cubic-bezier(0.23,1,0.32,1)_both]"
        >
          <span className="absolute inset-x-0 block -scale-y-100" style={{ top: `${-PAD * SCENE_CARD_WIDTH}cqw` }}>
            <CardFace award={award} />
          </span>
        </span>
      )}

      {/* Sombra da carta por cima do anel (como no story do Compartilhar): larga e macia, apaga a luz do anel onde a carta
          está; e o núcleo curto e escuro bem na base, onde a carta encosta. */}
      <span
        aria-hidden
        style={{ ...delay(isDrop ? cue : touch), width: `${SCENE_CARD_WIDTH * (isDrop ? 1.15 : 1.3)}cqw` }}
        className={cn(
          "absolute -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/0.8),rgb(0_0_0/0.5)_50%,transparent)]",
          isDrop ? "h-[3.6cqh] -translate-y-1/2" : "h-[8cqh] -translate-y-[38%]",
          isDrop ? "animate-[scene-shadow-drop_0.95s_linear_both]" : "animate-[scene-shadow-rise_0.9s_ease-out_both]",
        )}
      />
      <span
        aria-hidden
        style={{ ...delay(isDrop ? cue : touch), width: `${SCENE_CARD_WIDTH * 0.8}cqw` }}
        className={cn(
          "absolute h-[1.1cqh] -translate-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/0.9),transparent)]",
          isDrop ? "animate-[scene-shadow-drop_0.95s_linear_both]" : "animate-[scene-shadow-rise_0.9s_ease-out_both]",
        )}
      />

      {/* A carta. Na subida, a linha do piso corta: ela sai de dentro do pedestal. */}
      <div
        className="absolute -translate-x-1/2 [clip-path:inset(-400%_-40%_6%_-40%)]"
        style={{ width: `${SCENE_CARD_WIDTH}cqw`, bottom: `${-PAD * SCENE_CARD_WIDTH}cqw` }}
      >
        <div
          style={delay(cue)}
          className={cn(
            "relative origin-bottom",
            isDrop
              ? "animate-[scene-drop_0.95s_cubic-bezier(0.5,0,0.75,0)_both] [--scene-lean:-3deg]"
              : "animate-[scene-rise_1.15s_cubic-bezier(0.23,1,0.32,1)_both]",
          )}
        >
          <CardFace award={award} />
          {/* Luz de cima: o topo acende na cor do canto e a base cai na sombra do próprio pedestal. */}
          <span
            aria-hidden
            className="absolute inset-x-[8%] inset-y-[6%] rounded-[9%/6.5%]"
            style={{
              background: `linear-gradient(180deg, ${color(tone.top)} 0%, transparent 30%, transparent 55%, rgb(0 0 0 / 0.22) 80%, rgb(0 0 0 / 0.5) 100%)`,
              boxShadow: `inset 0 1px 0 ${color(tone.rim)}, inset 0 0 0 1px ${color(tone.rim * 0.3)}, 0 -6px 22px ${color(tone.rim * 0.22)}, 0 14px 28px rgb(0 0 0 / 0.55)`,
            }}
          />
        </div>
      </div>

      {/* Névoa rasteira na frente da base: a carta fica dentro do ar do salão, não colada por cima. */}
      <span
        aria-hidden
        style={{ ...delay(cue), width: `${SCENE_CARD_WIDTH * 1.6}cqw` }}
        className="absolute h-[5cqh] -translate-x-1/2 -translate-y-[70%] animate-[scene-glow_1.6s_ease-out_both] bg-[radial-gradient(closest-side,rgb(150_160_180/0.16),transparent)]"
      />

      {/* A insígnia: primeiro, sozinha na luz, acima de onde a carta vai ficar. */}
      <span
        style={{ ...delay(badgeCue ?? cue), width: `${SCENE_CARD_WIDTH * 0.3}cqw`, bottom: `${SCENE_CARD_WIDTH * (FACE_H + 0.13)}cqw` }}
        className="absolute left-0 block -translate-x-1/2 animate-[star-set_0.7s_cubic-bezier(0.23,1,0.32,1)_both]"
      >
        <span aria-hidden className="absolute top-1/2 left-1/2 size-[230%] -translate-1/2 rounded-full" style={{ background: `radial-gradient(closest-side, ${color(0.3)}, transparent)` }} />
        <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} isLayered className="relative w-full" />
      </span>
    </div>
  );
}
