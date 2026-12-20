import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { GroupGate } from "@/components/group-gate";
import { ARCADE_RUNS_PER_DAY, ARCADE_WEEK_GOAL_DAYS } from "@/lib/arcade";
import { getLeague } from "@/lib/league";
import { ArcadeRanking } from "./_components/arcade-ranking";
import { RunCard } from "./_components/run-card";
import { WeekGoal } from "./_components/week-goal";
import { getArcadeRanking, getArcadeSummary } from "./_data-access/get-arcade";

export const metadata: Metadata = {
  title: "Cancha Arcade · Cancha Club",
};

/** Cancha Arcade: minigame de pênalti e falta, com runs de 3 vidas, recorde e ranking da semana na pelada. */
export default function ArcadePage() {
  return (
    // Depende da sessão: faz streaming atrás do Suspense.
    <Suspense fallback={<ArcadeSkeleton />}>
      <GroupGate nextPath="/arcade">
        <ArcadeContent />
      </GroupGate>
    </Suspense>
  );
}

async function ArcadeContent() {
  const league = await getLeague("/arcade");
  const me = league.players.find((player) => player.id === league.currentMemberId);
  if (!me) notFound();
  const groupId = league.membership.groupId;
  const names = new Map(league.players.map((player) => [player.id, player.nickname]));
  const [summary, ranking] = await Promise.all([getArcadeSummary(groupId), getArcadeRanking(groupId, names)]);

  return (
    <>
      <AppHeader currentPlayer={me} />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-6">
        <div>
          <h1 className="font-display text-4xl leading-none font-extrabold uppercase">Cancha Arcade</h1>
          <p className="mt-1 text-sm text-muted-foreground">Minigame de pênalti e falta</p>
        </div>
        <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
          Cada run tem 3 vidas: gol soma pontos, erro tira uma vida. A dificuldade sobe a cada gol. {ARCADE_RUNS_PER_DAY} runs de cada
          por dia valem prêmio.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <RunCard kind="penalti" runsLeft={summary.runsLeft.penalti} record={summary.record.penalti} />
          <RunCard kind="falta" runsLeft={summary.runsLeft.falta} record={summary.record.falta} />
        </div>
        <WeekGoal days={summary.weekDays} goal={ARCADE_WEEK_GOAL_DAYS} coinsToday={summary.coinsToday} />
        <ArcadeRanking ranking={ranking} currentMemberId={league.currentMemberId} />
      </main>
    </>
  );
}

function ArcadeSkeleton() {
  return (
    <>
      <AppHeader />
      <main aria-busy className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6">
        <div className="h-16 animate-pulse rounded-xl bg-card" />
        <div className="h-64 animate-pulse rounded-xl bg-card" />
        <div className="h-64 animate-pulse rounded-xl bg-card" />
      </main>
    </>
  );
}
