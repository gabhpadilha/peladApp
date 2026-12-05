import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@/components/badge";
import { BADGE_ASPECT } from "@/lib/badge-themes";
import type { CardThemeKey } from "@/lib/card-themes";
import type { AwardKind } from "@/types/award";

export type ArcBadge = { id: string; kind: AwardKind; theme: CardThemeKey; round: number; date: string };

/*
 * O arco de insígnias em cima da carta, como as estrelas sobre o escudo de um time (aprovado pelo dono do app em 2026-12-04;
 * fábrica: `.claude/skills/setor-cartas/fabrica-de-insignias.md`). Todas sobre um mesmo círculo, com o mesmo ângulo entre
 * vizinhas, então a distância é sempre igual e a curva é a mesma com 1, 2, 3 ou 4 (2026-12-05: até 4, maiores e mais perto da carta). Medidas em % da largura da carta.
 * A insígnia gira e muda de tamanho inteira: nada dentro dela se mexe (layout travado).
 */
const ARC_RADIUS = 110;
const ARC_STEP = (12.5 * Math.PI) / 180;
const BADGE_WIDTH = 21;
const BADGE_HEIGHT = BADGE_WIDTH / BADGE_ASPECT;
const ARC_TOP = BADGE_HEIGHT / 2 + 1;
/** Altura da faixa do arco (cabe o arco cheio, de 4: as das pontas descem com a curva). */
export const ARC_BAND = 35;
/** Espaço de segurança entre a faixa e a caixa da carta: os enfeites que vazam das skins ficam aqui, sem empurrar nada. */
export const SAFE_GAP = 2;
/** No máximo 4 insígnias no arco (dono do app, 2026-12-05: 5 era muito; com 4, cada uma fica maior). */
export const MAX_ARC_BADGES = 4;

/** Lugar da insígnia `index` num arco de `total`, em % da faixa (a insígnia gira com a curva). */
export function arcSlotStyle(index: number, total: number): CSSProperties {
  const angle = (index - (total - 1) / 2) * ARC_STEP;
  const x = 50 + ARC_RADIUS * Math.sin(angle);
  const y = ARC_TOP + ARC_RADIUS * (1 - Math.cos(angle));
  return {
    width: `${BADGE_WIDTH}%`,
    left: `${x - BADGE_WIDTH / 2}%`,
    top: `${((y - BADGE_HEIGHT / 2) / ARC_BAND) * 100}%`,
    transform: `rotate(${(angle * 180) / Math.PI}deg)`,
  };
}

/** A faixa do arco, com altura fixa e o espaço de segurança até a carta: `slots` vai dentro, `children` é a carta. */
export function ArcBand({ slots, children }: { slots: ReactNode; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center">
      <div className="relative w-full" style={{ aspectRatio: `100 / ${ARC_BAND}`, marginBottom: `${SAFE_GAP}%` }}>
        {slots}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

/** A faixa do arco (altura fixa, mesmo sem insígnia, para todas as cartas da tela ficarem alinhadas) e a carta embaixo. */
export function BadgeArc({ badges, children }: { badges: readonly ArcBadge[]; children: ReactNode }) {
  return (
    <ArcBand
      slots={badges.slice(0, MAX_ARC_BADGES).map((badge, index, shown) => (
        <span key={badge.id} className="absolute" style={arcSlotStyle(index, shown.length)}>
          <Badge kind={badge.kind} theme={badge.theme} round={badge.round} date={badge.date} className="w-full" />
        </span>
      ))}
    >
      {children}
    </ArcBand>
  );
}
