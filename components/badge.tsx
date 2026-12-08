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
  /** Mostra as camadas da coleção (halo que gira atrás e peças que flutuam). Só nas vistas grandes: revelação e detalhe. */
  isLayered?: boolean;
  /** Só o halo ou só o resto: no arco da carta os halos vão numa camada atrás de todas as insígnias, para um não cobrir a vizinha. */
  part?: "all" | "halo" | "body";
  className?: string;
};

/** Onde ficam as peças que flutuam (x, y e largura em % da insígnia, atraso da animação); o story usa as mesmas. */
export const FLOATER_SPOTS = [
  [-14, 8, 24, 0],
  [96, 2, 22, 1.1],
  [104, 62, 16, 0.5],
  [-10, 72, 20, 1.6],
] as const;

/**
 * A insígnia de um prêmio: moldura do Gemini + marca no selo + ícone no medalhão + rodada na placa. LAYOUT TRAVADO (aprovado pelo
 * dono do app em 2026-12-04, referência `docs/cartas/insignias/destino-natal/referencia-aprovada.png`): tudo em % da própria
 * insígnia; ela cresce, diminui e gira inteira, sem nada mudar de lugar dentro. Não mexa nas proporções abaixo.
 */
export function Badge({
  kind,
  theme,
  round,
  date,
  isLayered = false,
  part = "all",
  className,
}: BadgeProps) {
  const frame = getBadgeFrame(kind, theme);
  const Icon = AWARD_ICONS[kind];
  const at = (x: number, y: number) => ({
    left: `${x}%`,
    top: `${y}%`,
    transform: "translate(-50%, -50%)",
  });
  return (
    <span
      className={cn("@container relative block select-none", className)}
      style={{ aspectRatio: String(BADGE_ASPECT) }}
    >
      {isLayered && part !== "body" && frame.halo && (
        // eslint-disable-next-line @next/next/no-img-element -- camada estática (public/insignias)
        <img
          src={frame.halo}
          alt=""
          aria-hidden
          draggable={false}
          className="absolute max-w-none animate-[cc-spin_40s_linear_infinite]"
          // Sem `translate: -50%`: no iPhone a parte vertical não valia e o halo caía para baixo da insígnia (2026-12-08).
          // O halo é quadrado, então o canto sai da conta direto: metade da largura e, na altura, a mesma medida
          // convertida para a altura da insígnia (que é 1/BADGE_ASPECT da largura).
          style={{
            left: `${(frame.haloAt?.[0] ?? 50) - (frame.haloSize ?? 150) / 2}%`,
            top: `${(frame.haloAt?.[1] ?? 50) - ((frame.haloSize ?? 150) * BADGE_ASPECT) / 2}%`,
            width: `${frame.haloSize ?? 150}%`,
            aspectRatio: "1",
          }}
        />
      )}
      {part !== "halo" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- moldura estática (public/insignias), sem o otimizador do Next */}
          <img
            src={frame.src}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full"
          />
          <span
            className="absolute flex items-center justify-center"
            style={{
              ...at(frame.seal[0], frame.seal[1]),
              width: `${frame.seal[2] * (frame.markScale ?? 0.6)}%`,
              color: frame.mark,
            }}
          >
            <BrandMark className="h-auto w-full text-current" />
          </span>
          <span
            className="absolute flex items-center justify-center"
            style={{
              ...at(frame.med[0], frame.med[1]),
              width: `${frame.med[2] * 0.56}%`,
              aspectRatio: "1",
            }}
          >
            <Icon
              aria-hidden
              className="size-full"
              style={{ color: frame.ink }}
              strokeWidth={1.8}
            />
          </span>
          <span
            className="absolute flex items-center justify-center font-display leading-none font-extrabold tracking-wide"
            style={{
              ...at(frame.plate[0], frame.plate[1]),
              width: `${frame.plate[2]}%`,
              height: `${frame.plate[3]}%`,
              fontSize: "8cqw",
              color: frame.plateInk ?? frame.ink,
            }}
          >
            {getBadgeLabel(kind, round, date)}
          </span>
          {isLayered &&
            frame.floaters?.map((src, index) => {
              const [x, y, width, delay] =
                FLOATER_SPOTS[index % FLOATER_SPOTS.length];
              return (
                // eslint-disable-next-line @next/next/no-img-element -- camada estática (public/insignias)
                <img
                  key={src}
                  src={src}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="absolute max-w-none animate-[cc-float_3.2s_ease-in-out_infinite]"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${width}%`,
                    animationDelay: `${delay}s`,
                  }}
                />
              );
            })}
        </>
      )}
    </span>
  );
}
