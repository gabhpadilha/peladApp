import { Badge } from "@/components/badge";
import { arcFit } from "@/components/badge-arc";
import { BADGE_ASPECT } from "@/lib/badge-themes";
import { cn } from "@/lib/utils";
import type { CardBadge } from "@/types/award";

/** Largura da insígnia no quadrado (%), para um halo padrão (150% da insígnia) ocupar o quadrado inteiro. */
const BASE_WIDTH = 100 / 1.5;

/**
 * A insígnia na estante da Coleção com as camadas (halo e flutuantes, pedido do dono do app em 2026-12-05: "aparecer o detalhe
 * do arco também em volta da insígnia"). Mesma régua do arco na carta: o halo enche o quadrado, qualquer que seja a coleção, e a
 * insígnia sem halo fica do tamanho do Melhor Jogador da coleção (`arcFit`).
 */
export function BadgeTile({ badge, className }: { badge: CardBadge; className?: string }) {
  const fit = arcFit(badge);
  const width = BASE_WIDTH * fit.scale;
  const height = width / BADGE_ASPECT;
  return (
    <span className={cn("relative block aspect-square", className)}>
      <span
        className="absolute"
        style={{ width: `${width}%`, left: `${50 - (width * fit.x) / 100}%`, top: `${50 - (height * fit.y) / 100}%` }}
      >
        <Badge kind={badge.kind} theme={badge.theme} round={badge.round} date={badge.date} isLayered className="w-full" />
      </span>
    </span>
  );
}
