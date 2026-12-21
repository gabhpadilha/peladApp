import { ARCADE_WEEK_GOAL_DAYS, type ArcadeKind, type ArcadeRankingRow, type ArcadeSummary } from "@/lib/arcade";
import { ArcadeRanking } from "./arcade-ranking";
import { HowItWorks } from "./how-it-works";
import { RunCard } from "./run-card";
import { WeekGoal } from "./week-goal";

/** Entrada em cascata dos blocos (só na abertura da página; o `prefers-reduced-motion` global a desliga). */
const ENTER = "animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both duration-300 ease-out";

/** Conteúdo da página do Cancha Arcade: título, os dois modos, objetivo da semana, regras e ranking. */
export function ArcadeView({
  summary,
  ranking,
  currentMemberId,
}: {
  summary: ArcadeSummary;
  ranking: Record<ArcadeKind, ArcadeRankingRow[]>;
  currentMemberId: string;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-5 pb-8">
      <header className={ENTER}>
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Minigame de pênalti e falta</p>
        <h1 className="mt-1 font-display text-5xl leading-[0.9] font-extrabold tracking-tight uppercase">Cancha Arcade</h1>
        <p className="mt-2 text-sm text-muted-foreground">Bata, faça pontos e dispute a coroa da semana com a sua pelada.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={`${ENTER} delay-75`}>
          <RunCard kind="penalti" runsLeft={summary.runsLeft.penalti} record={summary.record.penalti} />
        </div>
        <div className={`${ENTER} delay-150`}>
          <RunCard kind="falta" runsLeft={summary.runsLeft.falta} record={summary.record.falta} />
        </div>
      </div>

      <div className={`${ENTER} delay-200`}>
        <WeekGoal days={summary.weekDays} goal={ARCADE_WEEK_GOAL_DAYS} coinsToday={summary.coinsToday} />
      </div>
      <div className={`${ENTER} delay-300`}>
        <ArcadeRanking ranking={ranking} currentMemberId={currentMemberId} />
      </div>
      <HowItWorks />
    </main>
  );
}
