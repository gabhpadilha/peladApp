"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { AWARD_LABELS, awardOrder, type Award } from "@/types/award";
import type { MatchWinners } from "../_data-access/get-match-winners";
import { markAwardsSeen } from "../_actions/mark-awards-seen";
import { TrophyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { planHall, RevealHall, type HallLeg } from "./reveal-hall";
import { RevealRanking } from "./reveal-ranking";
import { RevealRewards } from "./reveal-rewards";
import { RevealSummary } from "./reveal-summary";
import { RevealTeam } from "./reveal-team";
import { PACK_THEMES, ZOEIRA_AWARDS } from "./reveal-theme";

type Stage = { type: "pack" } | { type: "step"; index: number } | { type: "summary" };

/** Um passo da revelação: uma parada do salão, o Time da Semana (rodadas antigas), a classificação ou a sua rodada. */
type Step = { type: "hall"; leg: number } | { type: "team" } | { type: "ranking" } | { type: "rewards" };

/**
 * A noite no salão de premiação (2026-12-06: uma cena só, sem emendas), na ordem do dono do app: destaques, Time do Mês (só
 * na última semana do mês), Bola Murcha (toda semana), Melhor Jogador e, fechando o mês, o Campeão do Mês. Depois, o Time da
 * Semana das rodadas antigas, a classificação e a sua rodada.
 */
function buildHall(revealed: Award[]): HallLeg[] {
  const sorted = revealed.toSorted((a, b) => awardOrder(a.kind) - awardOrder(b.kind));
  const zoeira = sorted.filter((award) => ZOEIRA_AWARDS.includes(award.kind));
  const month = sorted.filter((award) => award.kind === "jogador_do_mes");
  const champion = sorted.find((award) => award.kind === "campeao_do_mes") ?? null;
  const best = sorted.find((award) => award.kind === "craque") ?? null;
  const highlights = sorted.filter(
    (award) =>
      !ZOEIRA_AWARDS.includes(award.kind) &&
      award.kind !== "jogador_do_mes" &&
      award.kind !== "campeao_do_mes" &&
      award.kind !== "craque",
  );
  return planHall(highlights, month, zoeira, best, champion);
}

function buildSteps(legs: HallLeg[], hasTeam: boolean, hasRanking: boolean, hasRewards: boolean): Step[] {
  const steps: Step[] = legs.map((_, leg) => ({ type: "hall", leg }));
  if (hasTeam) steps.push({ type: "team" });
  if (hasRanking) steps.push({ type: "ranking" });
  if (hasRewards) steps.push({ type: "rewards" });
  return steps;
}

/** Texto do botão que leva ao próximo passo (anuncia o que vem). */
function nextLabel(steps: Step[], legs: HallLeg[], index: number): string {
  const current = steps[index];
  const next = steps[index + 1];
  if (!next || current.type === "rewards") return "Ver quem ganhou";
  switch (next.type) {
    case "ranking":
      return "Ver a classificação";
    case "team":
      return "E o Time da Semana…";
    case "rewards":
      return "Ver a sua rodada";
    case "hall": {
      const stop = legs[next.leg].stop;
      if (stop.kind === "time") return "E o Time do Mês…";
      if (stop.kind === "murcha") return "E a zoeira da rodada…";
      if (stop.kind === "melhor" || stop.kind === "campeao") return `E o ${AWARD_LABELS[stop.award.kind].title}…`;
      return "Próximo";
    }
    default:
      return "Próximo";
  }
}

type WinnersRevealProps = {
  winners: MatchWinners;
  currentMemberId: string;
};

function describeContents(cardCount: number, hasTeam: boolean): string {
  const cards = cardCount === 1 ? "1 carta" : `${cardCount} cartas`;
  if (cardCount === 0) return "Time da Semana";
  return hasTeam ? `${cards} + Time da Semana` : cards;
}

/** Abertura do pacote da rodada: um passo por vez (`buildSteps`), depois o resumo. */
export function WinnersReveal({ winners, currentMemberId }: WinnersRevealProps) {
  const { match, theme, revealed, team, rewards, ranking } = winners;
  const [stage, setStage] = useState<Stage>({ type: "pack" });
  const [, startTransition] = useTransition();
  const legs = buildHall(revealed);
  const steps = buildSteps(legs, team.length > 0, ranking.length > 0, Boolean(rewards));

  function goToStep(index: number) {
    setStage(index < steps.length ? { type: "step", index } : { type: "summary" });
  }

  function handleOpen() {
    if (stage.type !== "pack") return;
    // Abriu o pacote: o aviso some da home (falhar aqui não atrapalha a animação).
    startTransition(async () => {
      try {
        await markAwardsSeen(match.id);
      } catch (error) {
        console.error("markAwardsSeen", error);
      }
    });
    // A cortina é o começo do primeiro trecho do salão: tocar nela já é a noite andando.
    goToStep(0);
  }

  function handleReplay() {
    setStage({ type: "pack" });
  }

  const total = steps.length;
  const step = stage.type === "step" ? stage.index : null;
  const isPlaying = step !== null;
  const current = step === null ? null : steps[step];
  const summaryAwards = revealed.toSorted((a, b) => awardOrder(a.kind) - awardOrder(b.kind));

  return (
    <div
      className={cn(
        "fixed inset-0 z-40 overflow-hidden text-foreground",
        PACK_THEMES[theme].screen,
        // Quem prefere menos movimento vê tudo parado (as camadas de efeito somem).
        "motion-reduce:**:animate-none!",
      )}
    >
      {/* Sombra atrás do cabeçalho: o que rola por baixo não se mistura ao título. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-linear-to-b from-black/85 via-black/60 to-transparent"
      />
      <header className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-2 px-2">
        <Link
          href="/"
          aria-label="Fechar"
          className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <XIcon aria-hidden className="size-5" />
        </Link>
        <span className="font-display text-lg font-bold tracking-wider text-muted-foreground uppercase">
          Rodada {match.round} · Vencedores
        </span>
        {isPlaying ? (
          <button
            type="button"
            // Pular leva à classificação (ou, depois dela, à "Sua rodada"), para ninguém perder o que ganhou.
            onClick={() => {
              const rankingIndex = steps.findIndex((candidate) => candidate.type === "ranking");
              const rewardsIndex = steps.findIndex((candidate) => candidate.type === "rewards");
              const target = rankingIndex >= 0 && (step ?? 0) < rankingIndex ? rankingIndex : rewardsIndex;
              goToStep(target >= 0 && (step ?? 0) < target ? target : steps.length);
            }}
            className="h-11 px-3 text-sm text-muted-foreground hover:text-foreground"
          >
            Pular
          </button>
        ) : (
          <span className="size-11" />
        )}
      </header>

      {isPlaying && (
        <div aria-hidden className="absolute inset-x-0 top-15 z-20 flex justify-center gap-1.5 px-4">
          {Array.from({ length: total }, (_, index) => (
            <span
              key={index}
              className={cn(
                "h-1 w-5 rounded-full",
                index < step ? "bg-primary" : index === step ? "bg-foreground" : "bg-white/20",
              )}
            />
          ))}
        </div>
      )}

      {(stage.type === "pack" || current?.type === "hall") && (
        // Um só salão do começo ao fim: os vídeos ficam montados e a câmera segue de uma parada à outra.
        <RevealHall
          legs={legs}
          current={current?.type === "hall" ? current.leg : -1}
          nextLabel={step !== null ? nextLabel(steps, legs, step) : ""}
          onNext={() => step !== null && goToStep(step + 1)}
        />
      )}

      {stage.type === "pack" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-7 bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0.55),transparent_70%)] px-6 text-center">
          <span className="flex size-20 items-center justify-center rounded-full border-2 border-amber-300/80 bg-black/35 text-amber-300 shadow-[0_0_40px_rgba(252,211,77,0.35)]">
            <TrophyIcon aria-hidden className="size-10" />
          </span>
          <div className="flex flex-col items-center gap-2 font-display drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            <span className="text-sm font-bold tracking-[0.35em] text-amber-300 uppercase">Noite de premiação</span>
            <span className="text-6xl leading-none font-extrabold text-amber-50 uppercase">Rodada {match.round}</span>
            <span className="font-sans text-xs tracking-wide text-amber-100/80 uppercase">{describeContents(revealed.length, team.length > 0)}</span>
          </div>
          <Button size="lg" className="h-11 w-full max-w-sm text-base" onClick={handleOpen}>
            Subir as cortinas
          </Button>
        </div>
      )}

      {step !== null && current?.type === "team" && (
        <RevealTeam
          fieldTheme={theme}
          key="time-da-semana"
          team={team}
          subtitle="As 4 maiores notas da linha e a maior do gol"
          doneLabel={nextLabel(steps, legs, step)}
          onDone={() => goToStep(step + 1)}
        />
      )}

      {step !== null && current?.type === "ranking" && (
        <RevealRanking
          round={match.round}
          entries={ranking}
          myId={currentMemberId}
          nextLabel={nextLabel(steps, legs, step)}
          onNext={() => goToStep(step + 1)}
        />
      )}

      {step !== null && current?.type === "rewards" && rewards && (
        <RevealRewards round={match.round} rewards={rewards} onDone={() => goToStep(step + 1)} />
      )}

      {stage.type === "summary" && (
        <RevealSummary
          round={match.round}
          awards={summaryAwards}
          team={team}
          collectionHref={`/jogadores/${currentMemberId}/colecao`}
          onReplay={handleReplay}
        />
      )}
    </div>
  );
}
