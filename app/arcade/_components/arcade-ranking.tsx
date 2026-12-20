import { TrophyIcon } from "lucide-react";
import { formatPoints, type ArcadeKind, type ArcadeRankingRow } from "@/lib/arcade";
import { cn } from "@/lib/utils";

const TITLES: Record<ArcadeKind, string> = { penalti: "Rei do Pênalti", falta: "Rei da Falta" };

function RankingList({ kind, rows, currentMemberId }: { kind: ArcadeKind; rows: ArcadeRankingRow[]; currentMemberId: string }) {
  return (
    <div>
      <p className="mb-1 font-display text-lg font-bold tracking-wide uppercase">{TITLES[kind]}</p>
      {rows.length === 0 ? (
        <p className="border-t py-2.5 text-sm text-muted-foreground">Ninguém jogou esta semana. A coroa está livre.</p>
      ) : (
        <ol>
          {rows.slice(0, 5).map((row, index) => (
            <li
              key={row.memberId}
              className={cn("flex h-10 items-center justify-between border-t text-sm", row.memberId === currentMemberId && "text-primary")}
            >
              <span className="truncate">
                <span className="mr-2 font-display text-muted-foreground tabular-nums">{index + 1}º</span>
                {row.name}
              </span>
              <span className="font-display text-base tabular-nums">{formatPoints(row.points)} pts</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Ranking da semana na pelada, pela melhor run de cada um (só as que valem). */
export function ArcadeRanking({
  ranking,
  currentMemberId,
}: {
  ranking: Record<ArcadeKind, ArcadeRankingRow[]>;
  currentMemberId: string;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <TrophyIcon aria-hidden className="size-4 text-primary" />
        Ranking da pelada · semana
      </h2>
      <RankingList kind="penalti" rows={ranking.penalti} currentMemberId={currentMemberId} />
      <RankingList kind="falta" rows={ranking.falta} currentMemberId={currentMemberId} />
    </section>
  );
}
