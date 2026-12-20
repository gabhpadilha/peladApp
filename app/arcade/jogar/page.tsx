import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupGate } from "@/components/group-gate";
import { ArcadePlayer } from "./_components/arcade-player";

export const metadata: Metadata = {
  title: "Cancha Arcade · Cancha Club",
};

/** O jogo em tela cheia (sem cabeçalho nem barra de baixo). O modo vem de `?modo=penalti|falta`. */
export default function ArcadePlayPage({ searchParams }: PageProps<"/arcade/jogar">) {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#05090a]" />}>
      <GroupGate nextPath="/arcade">
        <PlayContent searchParams={searchParams} />
      </GroupGate>
    </Suspense>
  );
}

async function PlayContent({ searchParams }: Pick<PageProps<"/arcade/jogar">, "searchParams">) {
  const { modo } = await searchParams;
  return <ArcadePlayer kind={modo === "falta" ? "falta" : "penalti"} />;
}
