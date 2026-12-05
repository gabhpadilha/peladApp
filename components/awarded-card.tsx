import { Badge } from "@/components/badge";
import { PlayerCard } from "@/components/player-card";
import { cn } from "@/lib/utils";
import type { Award } from "@/types/award";

/**
 * Um prêmio na premiação e nos resumos (2026-12-05): a carta do próprio jogador, com a skin dele, e a insígnia do prêmio presa no
 * topo, por cima da borda. Substitui a insígnia (o prêmio deixou de ser carta e virou insígnia). A insígnia sobe 22% da
 * largura acima da caixa da carta; quem usa reserva esse espaço com `pt-[22%]` (já incluído aqui).
 */
export function AwardedCard({ award, compact = false, className }: { award: Award; compact?: boolean; className?: string }) {
  // `compact`: palcos apertados (destaques da rodada): a insígnia vai no canto de cima à esquerda, sem subir acima da carta,
  // para não encostar no resultado da fileira de cima.
  return (
    <div className={cn("relative w-full", !compact && "pt-[22%]", className)}>
      <PlayerCard player={award.card} size="fill" />
      <span className={cn("absolute z-20", compact ? "top-0 left-0 w-[30%] -translate-x-[52%] -translate-y-[30%]" : "top-0 left-1/2 w-[36%] -translate-x-1/2")}>
        <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} className="w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]" />
      </span>
    </div>
  );
}
