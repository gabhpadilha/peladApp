import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@/components/badge";
import { BADGE_ASPECT, getBadgeFrame } from "@/lib/badge-themes";
import type { CardBadge } from "@/types/award";

export type ArcBadge = CardBadge;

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
export const ARC_LAYOUT: ArcLayout = ARC_LAYOUTS[3];
export const MAX_ARC_BADGES = ARC_LAYOUT.max;
/** Espaço de segurança entre a faixa e a caixa da carta: os enfeites que vazam das skins ficam aqui, sem empurrar nada. */
export const SAFE_GAP = 2;

/** Halo padrão no arco (% da insígnia): todo círculo fica com este tamanho na carta, qualquer que seja a coleção. */
const ARC_HALO = 150;

function geometry(layout: ArcLayout) {
  const height = layout.width / BADGE_ASPECT;
  const step = 2 * Math.asin(layout.spacing / (2 * ARC_RADIUS));
  const edge = ((layout.max - 1) / 2) * step;
  if (layout.isLayered) {
    // Com camadas, cada insígnia vira um círculo do mesmo tamanho (o halo), e a faixa é a desses círculos.
    const radius = (layout.width * ARC_HALO) / 200;
    const top = radius + 1;
    return {
      height,
      step,
      top,
      band: top + ARC_RADIUS * (1 - Math.cos(edge)) + radius + 1,
    };
  }
  const top = height / 2 + 1;
  const band =
    top +
    ARC_RADIUS * (1 - Math.cos(edge)) +
    (layout.width / 2) * Math.sin(edge) +
    (height / 2) * Math.cos(edge);
  return { height, step, top, band };
}

/**
 * Como encaixar uma insígnia no círculo padrão do arco (pedido do dono do app em 2026-12-05: "o mesmo tamanho, meio padrão"):
 * o halo de cada coleção tem um tamanho (a gota tem 180%, a abóbora 150%), então a insígnia encolhe ou cresce até o halo dar
 * `ARC_HALO`, e o centro do halo fica no ponto do arco. Sem halo, fica do tamanho do Melhor Jogador da coleção, centrada na caixa.
 */
export function arcFit(badge: Pick<ArcBadge, "kind" | "theme">) {
  const frame = getBadgeFrame(badge.kind, badge.theme);
  const [x, y] = frame.haloAt ?? [50, 50];
  // Sem halo (destaques e Bola Murcha), a insígnia fica do tamanho do corpo do Melhor Jogador da mesma coleção.
  const halo = frame.halo
    ? (frame.haloSize ?? 150)
    : (getBadgeFrame("craque", badge.theme).haloSize ?? 150);
  return { scale: ARC_HALO / halo, x, y };
}

/** Altura da faixa do arco cheio (as das pontas descem com a curva), em % da largura da carta. */
export const arcBand = (layout: ArcLayout = ARC_LAYOUT) =>
  geometry(layout).band;

/** Lugar da insígnia `index` num arco de `total`, em % da faixa (a insígnia gira com a curva). */
export function arcSlotStyle(
  index: number,
  total: number,
  layout: ArcLayout = ARC_LAYOUT,
  fit: { scale: number; x: number; y: number } = { scale: 1, x: 50, y: 50 },
): CSSProperties {
  const { step, top, band } = geometry(layout);
  const angle = (index - (total - 1) / 2) * step;
  const x = 50 + ARC_RADIUS * Math.sin(angle);
  const y = top + ARC_RADIUS * (1 - Math.cos(angle));
  const width = layout.width * fit.scale;
  const height = width / BADGE_ASPECT;
  return {
    width: `${width}%`,
    left: `${x - (width * fit.x) / 100}%`,
    top: `${((y - (height * fit.y) / 100) / band) * 100}%`,
    transform: `rotate(${(angle * 180) / Math.PI}deg)`,
    transformOrigin: `${fit.x}% ${fit.y}%`,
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

/**
 * A faixa do arco (altura fixa, mesmo sem insígnia, para todas as cartas da tela ficarem alinhadas) e a carta embaixo. Com
 * `showEmptySlots` (Coleção, "Na sua carta"), as vagas livres aparecem tracejadas e cada insígnia fica no lugar da sua vaga.
 */
export function BadgeArc({
  badges,
  children,
  layout = ARC_LAYOUT,
  showEmptySlots = false,
}: {
  badges: readonly ArcBadge[];
  children: ReactNode;
  layout?: ArcLayout;
  showEmptySlots?: boolean;
}) {
  const shown = badges.slice(0, layout.max);
  const total = showEmptySlots ? layout.max : shown.length;
  const empty = showEmptySlots
    ? Array.from(
        { length: layout.max - shown.length },
        (_, index) => shown.length + index,
      )
    : [];
  // Com camadas, primeiro todos os halos e depois as insígnias: assim o halo de uma nunca cobre a vizinha.
  return (
    <ArcBand
      layout={layout}
      slots={
        <>
          {empty.map((index) => (
            <span
              key={`empty-${index}`}
              aria-hidden
              className="absolute"
              style={arcSlotStyle(index, total, layout)}
            >
              <span className="absolute inset-x-[8%] top-1/2 aspect-square -translate-y-1/2 rounded-full border-2 border-dashed border-muted-foreground/40" />
            </span>
          ))}
          {(["halo", "body"] as const).flatMap((part) =>
            layout.isLayered || part === "body"
              ? shown.map((badge, index) => (
                  <span
                    key={`${part}-${badge.id}`}
                    className="absolute"
                    style={arcSlotStyle(
                      index,
                      total,
                      layout,
                      layout.isLayered ? arcFit(badge) : undefined,
                    )}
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
        </>
      }
    >
      {children}
    </ArcBand>
  );
}

/**
 * A carta de um jogador com o arco das insígnias que ele escolheu, quando tem alguma (sem nenhuma, só a carta, sem a faixa vazia
 * em cima). Para as telas de uma carta só, como o atleta e Eu; `className` dá a largura.
 */
export function CardWithBadges({
  badges,
  className,
  children,
}: {
  badges: readonly ArcBadge[] | undefined;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      {badges && badges.length > 0 ? <BadgeArc badges={badges}>{children}</BadgeArc> : children}
    </div>
  );
}
