import { Badge } from "@/components/badge";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { cn } from "@/lib/utils";
import type { Award } from "@/types/award";

/**
 * Um prêmio na premiação e nos resumos (2026-12-05): a insígnia do prêmio ACIMA da carta, nunca por cima (pedido do dono:
 * "acima da carta e não por cima, tampando a informação"), e a carta do jogador, com a skin dele, numa caixa de tamanho igual
 * para todas as skins (`UniformCard`). A insígnia tem 28% da largura da carta (no arco são 17%: com uma só, ela pode ser maior
 * sem virar destaque) e a mesma distância em toda carta, então todos os prêmios da tela ficam alinhados.
 */
export function AwardedCard({ award, className }: { award: Award; className?: string }) {
  return (
    <div className={cn("flex w-full flex-col items-center gap-[3%]", className)}>
      <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} className="w-[28%]" />
      <div className="w-full">
        <UniformCard player={award.card}>
          <PlayerCard player={award.card} size="fill" />
        </UniformCard>
      </div>
    </div>
  );
}
