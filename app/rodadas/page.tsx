import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { MatchesList } from "./_components/matches-list";
import { CreateMatchSheet } from "./_components/create-match-sheet";
import { LatestRoundCard } from "./_components/latest-round-card";
import { getLatestRound } from "./_data-access/get-latest-round";
import { getRoundsOverview } from "./_data-access/get-rounds-overview";

export const metadata: Metadata = {
  title: "Rodadas · Cancha Club",
};

/** A atração principal: nova rodada (confirmados + sorteio pelo OVR) e as rodadas da pelada. */
export default function RoundsPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
        {/* Tudo aqui depende da sessão: faz streaming atrás do Suspense. */}
        <Suspense fallback={<RoundsSkeleton />}>
          <RoundsContent />
        </Suspense>
      </main>
    </>
  );
}

async function RoundsContent() {
  const [overview, latest] = await Promise.all([getRoundsOverview(), getLatestRound()]);

  // Enxuto desde 2026-12-01 (pedido do dono do app): o formulário virou o botão "Criar rodada" (painel), o resumo da última
  // rodada veio da Home para cá e saiu o parágrafo de explicação do topo.
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{overview.membership.groupName}</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">Rodadas</h1>
      </div>

      {overview.isOrganizer && (
        <CreateMatchSheet
          members={overview.members}
          today={overview.today}
          playWeekday={overview.playWeekday}
          format={overview.membership.format}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        {latest && <LatestRoundCard match={latest.match} awards={latest.awards} ranking={latest.ranking} myId={latest.myId} />}
        <MatchesList matches={overview.matches} isOrganizer={overview.isOrganizer} />
      </div>
    </>
  );
}

function RoundsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-6">
      <div className="h-24 animate-pulse rounded-xl bg-card" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="h-96 animate-pulse rounded-xl bg-card" />
        <div className="h-96 animate-pulse rounded-xl bg-card" />
      </div>
    </div>
  );
}
