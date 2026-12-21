import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { GroupGate } from "@/components/group-gate";
import { getLeague } from "@/lib/league";
import { ArcadeView } from "./_components/arcade-view";
import { getArcadeRanking, getArcadeSummary } from "./_data-access/get-arcade";

export const metadata: Metadata = {
  title: "Cancha Arcade · Cancha Club",
};

/** Cancha Arcade: minigame de pênalti e falta, com séries de 3 chances, recorde e ranking da semana na pelada. */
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
      <ArcadeView summary={summary} ranking={ranking} currentMemberId={league.currentMemberId} />
    </>
  );
}

function ArcadeSkeleton() {
  return (
    <>
      <AppHeader />
      <main aria-busy className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-5 pb-8">
        <div className="h-24 animate-pulse rounded-xl bg-card" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-96 animate-pulse rounded-2xl bg-card" />
          <div className="h-96 animate-pulse rounded-2xl bg-card" />
        </div>
      </main>
    </>
  );
}
