import Link from "next/link";
import { AwardedCard } from "@/components/awarded-card";
import { BadgeDetailButton } from "@/components/badge-detail-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AWARD_LABELS, formatAwardResult, type Award } from "@/types/award";
import { ZOEIRA_AWARDS } from "./reveal-theme";

type RevealSummaryProps = {
  round: number;
  /** Na ordem da coleção (Melhor Jogador primeiro). */
  awards: Award[];
  team: Award[];
  collectionHref: string;
  onReplay: () => void;
};

// Atraso de entrada de cada carta do resumo (classes literais para o Tailwind).
const POP_DELAYS = [
  "[animation-delay:0.1s]",
  "[animation-delay:0.18s]",
  "[animation-delay:0.26s]",
  "[animation-delay:0.34s]",
  "[animation-delay:0.42s]",
  "[animation-delay:0.5s]",
  "[animation-delay:0.58s]",
  "[animation-delay:0.66s]",
  "[animation-delay:0.74s]",
];

/** Uma linha do quadro de honra: a insígnia (toque abre grande), o título e quem ganhou. */
function HonorRow({ award, isFeatured = false }: { award: Award; isFeatured?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <BadgeDetailButton
        award={award}
        className={cn("relative shrink-0 transition-transform active:scale-95", isFeatured ? "w-24" : "w-14")}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className={cn("font-display leading-none font-bold uppercase", isFeatured ? "text-3xl" : "text-xl")}>
          {AWARD_LABELS[award.kind].title}
        </span>
        <span className={cn("truncate text-muted-foreground", isFeatured ? "mt-1.5 text-base" : "mt-1 text-sm")}>
          {award.card.nickname}
        </span>
      </div>
      <span className="shrink-0 font-display text-lg font-bold text-[#e9c46a] tabular-nums">{formatAwardResult(award)}</span>
    </div>
  );
}

/**
 * O quadro de honra, depois do último prêmio (2026-12-05, no lugar da grade de cartas e do palco de 9 pedestais): os
 * títulos da rodada em lista, cada um com a insígnia (que abre grande ao toque), quem ganhou e o resultado. O Melhor
 * Jogador abre o quadro, maior; a zoeira fecha, separada.
 */
export function RevealSummary({ round, awards, team, collectionHref, onReplay }: RevealSummaryProps) {
  const featured = awards.filter((award) => award.kind === "craque" || award.kind === "campeao_do_mes");
  const zoeira = awards.filter((award) => ZOEIRA_AWARDS.includes(award.kind));
  const titles = awards.filter((award) => !featured.includes(award) && !zoeira.includes(award));
  return (
    <section className="absolute inset-0 overflow-y-auto px-5 pt-18 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <header className="flex animate-[reveal-in_0.4s_ease-out_both] flex-col items-center gap-1 text-center">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#e9c46a] uppercase">Rodada {round}</span>
          <h1 className="font-display text-4xl leading-none font-extrabold uppercase">Quadro de honra</h1>
        </header>

        {awards.length > 0 && (
          <ol aria-label="Títulos da rodada" className="flex flex-col">
            {[...featured, ...titles].map((award, index) => (
              <li
                key={award.id}
                className={cn(
                  "animate-[reveal-pop_0.4s_ease-out_both] border-b border-[#e9c46a]/20 py-3.5 first:pt-0",
                  POP_DELAYS[index % POP_DELAYS.length],
                )}
              >
                <HonorRow award={award} isFeatured={featured.includes(award)} />
              </li>
            ))}
            {zoeira.map((award) => (
              <li key={award.id} className="animate-[reveal-pop_0.4s_ease-out_both] pt-5 opacity-80 [animation-delay:0.8s]">
                <span className="mb-2 block text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">Zoeira</span>
                <HonorRow award={award} />
              </li>
            ))}
          </ol>
        )}

        {team.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-bold tracking-wide uppercase">Time da Semana</h2>
            <ul aria-label="Time da Semana" className="grid grid-cols-5 gap-1.5">
              {team.map((award) => (
                <li key={award.id} className="flex min-w-0 flex-col items-center gap-1 text-center">
                  <AwardedCard award={award} isOpenable />
                  <span className="text-[0.6875rem] text-muted-foreground tabular-nums">{formatAwardResult(award)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex animate-[reveal-fade_0.4s_ease-out_1s_both] flex-col gap-2.5 pt-2">
          <Button asChild size="lg" className="h-11 text-base">
            <Link href={collectionHref}>Ver a minha coleção</Link>
          </Button>
          <Button size="lg" variant="outline" className="h-11 text-base" onClick={onReplay}>
            Ver a animação de novo
          </Button>
          <Button asChild size="lg" variant="ghost" className="h-11 text-base">
            <Link href="/">Voltar ao Início</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
