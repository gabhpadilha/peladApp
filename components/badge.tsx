import { AWARD_ICONS } from "@/components/award-icons";
import { BrandMark } from "@/components/brand-logo";
import { BADGE_ASPECT, getBadgeFrame, getBadgeLabel } from "@/lib/badge-themes";
import type { CardThemeKey } from "@/lib/card-themes";
import { cn } from "@/lib/utils";
import type { AwardKind } from "@/types/award";

type BadgeProps = {
  kind: AwardKind;
  theme: CardThemeKey;
  round: number;
  /** Data do jogo, `AAAA-MM-DD` (o mês vai na placa dos prêmios do mês). */
  date: string;
  className?: string;
};

/**
 * A insígnia de um prêmio: moldura do Gemini + marca no selo + ícone no medalhão + rodada na placa. LAYOUT TRAVADO (aprovado pelo
 * dono do app em 2026-12-04, referência `docs/cartas/insignias/destino-natal/referencia-aprovada.png`): tudo em % da própria
 * insígnia; ela cresce, diminui e gira inteira, sem nada mudar de lugar dentro. Não mexa nas proporções abaixo.
 */
export function Badge({ kind, theme, round, date, className }: BadgeProps) {
  const frame = getBadgeFrame(kind, theme);
  const Icon = AWARD_ICONS[kind];
  const at = (x: number, y: number) => ({ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" });
  return (
    <span className={cn("@container relative block select-none", className)} style={{ aspectRatio: String(BADGE_ASPECT) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- moldura estática (public/insignias), sem o otimizador do Next */}
      <img src={frame.src} alt="" draggable={false} className="absolute inset-0 size-full" />
      <span className="absolute flex items-center justify-center" style={{ ...at(frame.seal[0], frame.seal[1]), width: `${frame.seal[2] * 0.6}%`, color: frame.mark }}>
        <BrandMark className="h-auto w-full text-current" />
      </span>
      <span className="absolute flex items-center justify-center" style={{ ...at(frame.med[0], frame.med[1]), width: `${frame.med[2] * 0.56}%`, aspectRatio: "1" }}>
        <Icon aria-hidden className="size-full" style={{ color: frame.ink }} strokeWidth={1.8} />
      </span>
      <span
        className="absolute flex items-center justify-center font-display leading-none font-extrabold tracking-wide"
        style={{ ...at(frame.plate[0], frame.plate[1]), width: `${frame.plate[2]}%`, height: `${frame.plate[3]}%`, fontSize: "8cqw", color: frame.ink }}
      >
        {getBadgeLabel(kind, round, date)}
      </span>
    </span>
  );
}
