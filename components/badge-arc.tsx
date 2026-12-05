import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@/components/badge";
import { BADGE_ASPECT } from "@/lib/badge-themes";
import type { CardThemeKey } from "@/lib/card-themes";
import type { AwardKind } from "@/types/award";

export type ArcBadge = {
  id: string;
  kind: AwardKind;
  theme: CardThemeKey;
  round: number;
  date: string;
};

/*
 * O arco de insígnias em cima da carta, como as estrelas sobre o escudo de um time (aprovado pelo dono do app em 2026-12-04;
 * fábrica: `.claude/skills/setor-cartas/fabrica-de-insignias.md`). Todas sobre um mesmo círculo, com o mesmo ângulo entre
 * vizinhas, então a distância é sempre igual e a curva é a mesma com 1, 2, 3 ou 4 (2026-12-05: até 4, maiores e mais perto da carta). Medidas em % da largura da carta.
 * A insígnia gira e muda de tamanho inteira: nada dentro dela se mexe (layout travado).
 */
const ARC_RADIUS = 110;

/**
 * Como o arco se arruma para um máximo de insígnias. Com poucas, cada uma cresce e leva as camadas (halo e flutuantes) para a
 * carta (pedido do dono do app em 2026-12-05: "usar todo o potencial da insígnia"). `width` é a largura da insígnia e `spacing`, a
 * distância entre os centros de vizinhas, em % da largura da carta (o halo tem 1,5 a 1,8 vez a insígnia).
 */
export type ArcLayout = {
  max: number;
  width: number;
  spacing: number;
  isLayered: boolean;
};
export const ARC_LAYOUTS = {
  2: { max: 2, width: 28, spacing: 46, isLayered: true },
  3: { max: 3, width: 23, spacing: 37, isLayered: true },
  4: { max: 4, width: 21, spacing: 24, isLayered: false },
} as const satisfies Record<number, ArcLayout>;
/** O arco em uso. */
export const ARC_LAYOUT: ArcLayout = ARC_LAYOUTS[4];
export const MAX_ARC_BADGES = ARC_LAYOUT.max;
/** Espaço de segurança entre a faixa e a caixa da carta: os enfeites que vazam das skins ficam aqui, sem empurrar nada. */
export const SAFE_GAP = 2;

function geometry(layout: ArcLayout) {
  const height = layout.width / BADGE_ASPECT;
  const step = 2 * Math.asin(layout.spacing / (2 * ARC_RADIUS));
  // Com halo, o topo da faixa dá lugar a ele (raio de ~0,85 da largura da insígnia); sem halo, só à insígnia.
  const top = (layout.isLayered ? layout.width * 0.85 : height / 2) + 1;
  const edge = ((layout.max - 1) / 2) * step;
  const band =
    top +
    ARC_RADIUS * (1 - Math.cos(edge)) +
    (layout.width / 2) * Math.sin(edge) +
    (height / 2) * Math.cos(edge);
  return { height, step, top, band };
}

/** Altura da faixa do arco cheio (as das pontas descem com a curva), em % da largura da carta. */
export const arcBand = (layout: ArcLayout = ARC_LAYOUT) =>
  geometry(layout).band;

/** Lugar da insígnia `index` num arco de `total`, em % da faixa (a insígnia gira com a curva). */
export function arcSlotStyle(
  index: number,
  total: number,
  layout: ArcLayout = ARC_LAYOUT,
): CSSProperties {
  const { height, step, top, band } = geometry(layout);
  const angle = (index - (total - 1) / 2) * step;
  const x = 50 + ARC_RADIUS * Math.sin(angle);
  const y = top + ARC_RADIUS * (1 - Math.cos(angle));
  return {
    width: `${layout.width}%`,
    left: `${x - layout.width / 2}%`,
    top: `${((y - height / 2) / band) * 100}%`,
    transform: `rotate(${(angle * 180) / Math.PI}deg)`,
  };
}

/** A faixa do arco, com altura fixa e o espaço de segurança até a carta: `slots` vai dentro, `children` é a carta. */
export function ArcBand({
  slots,
  children,
  layout = ARC_LAYOUT,
}: {
  slots: ReactNode;
  children: ReactNode;
  layout?: ArcLayout;
}) {
  return (
    <div className="flex w-full flex-col items-center">
      <div
        className="relative w-full"
        style={{
          aspectRatio: `100 / ${arcBand(layout)}`,
          marginBottom: `${SAFE_GAP}%`,
        }}
      >
        {slots}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
}

/** A faixa do arco (altura fixa, mesmo sem insígnia, para todas as cartas da tela ficarem alinhadas) e a carta embaixo. */
export function BadgeArc({
  badges,
  children,
  layout = ARC_LAYOUT,
}: {
  badges: readonly ArcBadge[];
  children: ReactNode;
  layout?: ArcLayout;
}) {
  const shown = badges.slice(0, layout.max);
  // Com camadas, primeiro todos os halos e depois as insígnias: assim o halo de uma nunca cobre a vizinha.
  return (
    <ArcBand
      layout={layout}
      slots={(["halo", "body"] as const).flatMap((part) =>
        layout.isLayered || part === "body"
          ? shown.map((badge, index) => (
              <span
                key={`${part}-${badge.id}`}
                className="absolute"
                style={arcSlotStyle(index, shown.length, layout)}
              >
                <Badge
                  kind={badge.kind}
                  theme={badge.theme}
                  round={badge.round}
                  date={badge.date}
                  isLayered={layout.isLayered}
                  part={part}
                  className="w-full"
                />
              </span>
            ))
          : [],
      )}
    >
      {children}
    </ArcBand>
  );
}
