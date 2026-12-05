import { Badge } from "@/components/badge";
import { BadgeDetailButton } from "@/components/badge-detail-button";
import { BadgeLanding } from "@/components/badge-landing";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { cn } from "@/lib/utils";
import type { Award } from "@/types/award";

type AwardedCardProps = {
  award: Award;
  /** Segundos até a insígnia entrar grande e pousar acima da carta (telas de um prêmio só). */
  landingAt?: number;
  /** A insígnia abre grande num painel ao tocar (resumo e palco dos destaques, onde ela fica pequena). */
  isOpenable?: boolean;
  className?: string;
};

/**
 * Um prêmio na premiação e nos resumos (2026-12-05): a insígnia do prêmio ACIMA da carta, nunca por cima (pedido do dono:
 * "acima da carta e não por cima, tampando a informação"), e a carta do jogador, com a skin dele, numa caixa de tamanho igual
 * para todas as skins (`UniformCard`). A insígnia tem 28% da largura da carta (no arco são 17%: com uma só, ela pode ser maior
 * sem virar destaque) e a mesma distância em toda carta, então todos os prêmios da tela ficam alinhados. Pequena, o ícone e a
 * rodada não se leem, então ela entra grande antes de pousar (`landingAt`) ou abre grande ao toque (`isOpenable`).
 */
export function AwardedCard({ award, landingAt, isOpenable = false, className }: AwardedCardProps) {
  const badge = isOpenable ? (
    <BadgeDetailButton award={award} className="relative block w-full transition-transform before:absolute before:-inset-3 before:content-[''] active:scale-95" />
  ) : (
    <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} className="w-full" />
  );
  return (
    <div className={cn("flex w-full flex-col items-center gap-[3%]", className)}>
      <div className="w-[28%]">{landingAt === undefined ? badge : <BadgeLanding delay={landingAt}>{badge}</BadgeLanding>}</div>
      <div className="w-full">
        <UniformCard player={award.card}>
          <PlayerCard player={award.card} size="fill" />
        </UniformCard>
      </div>
    </div>
  );
}
