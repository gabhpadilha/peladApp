"use client";

import { useState } from "react";
import { CrownIcon } from "lucide-react";
import { ARCADE_KIND_LABEL, formatPoints, type ArcadeKind, type ArcadeRankingRow } from "@/lib/arcade";
import { cn } from "@/lib/utils";

const TITLES: Record<ArcadeKind, string> = { penalti: "Rei do Pênalti", falta: "Rei da Falta" };
const KINDS: ArcadeKind[] = ["penalti", "falta"];

/** Selo da posição: os 3 primeiros com as cores de ouro, prata e bronze das cartas. */
const PLACE_STYLE = [
  "bg-rarity-gold-from text-rarity-gold-foreground",
  "bg-rarity-silver-from text-rarity-silver-foreground",
  "bg-rarity-bronze-from text-rarity-bronze-foreground",
];

function RankingList({ kind, rows, currentMemberId }: { kind: ArcadeKind; rows: ArcadeRankingRow[]; currentMemberId: string }) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <CrownIcon aria-hidden className="size-8 text-muted-foreground/70" />
        <p className="text-sm text-muted-foreground">Ninguém jogou esta semana. A coroa de {TITLES[kind]} está livre.</p>
      </div>
    );
  }
  const [leader, ...rest] = rows.slice(0, 5);
  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border border-amber-300/25 bg-gradient-to-r from-amber-300/15 to-transparent p-3",
          leader.memberId === currentMemberId && "ring-1 ring-primary",
        )}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-300/20 text-amber-300">
          <CrownIcon aria-hidden className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-amber-200/80 uppercase">{TITLES[kind]}</p>
          <p className="truncate font-display text-xl leading-tight font-bold uppercase">
            {leader.name}
            {leader.memberId === currentMemberId && <span className="ml-1.5 text-sm text-primary normal-case">(você)</span>}
          </p>
        </div>
        <span className="font-display text-2xl leading-none font-extrabold text-amber-200 tabular-nums">
          {formatPoints(leader.points)}
          <span className="ml-0.5 text-sm font-semibold text-amber-200/60">pts</span>
        </span>
      </div>
      {rest.length > 0 && (
        <ol>
          {rest.map((row, index) => {
            const place = index + 2;
            const isMe = row.memberId === currentMemberId;
            return (
              <li key={row.memberId} className={cn("flex h-11 items-center gap-3 border-t px-1 text-sm", isMe && "text-primary")}>
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full font-display text-sm font-bold tabular-nums",
                    PLACE_STYLE[place - 1] ?? "bg-muted text-muted-foreground",
                  )}
                >
                  {place}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">
                  {row.name}
                  {isMe && <span className="ml-1 text-xs">(você)</span>}
                </span>
                <span className="font-display text-base font-semibold tabular-nums">{formatPoints(row.points)} pts</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

/** Ranking da semana na pelada, pela melhor série de cada um (só as que valem moedas), com um seletor Pênalti/Falta. */
export function ArcadeRanking({
  ranking,
  currentMemberId,
}: {
  ranking: Record<ArcadeKind, ArcadeRankingRow[]>;
  currentMemberId: string;
}) {
  const [kind, setKind] = useState<ArcadeKind>("penalti");
  return (
    <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-wide uppercase">Ranking da semana</h2>
        <span className="text-xs text-muted-foreground">na sua pelada</span>
      </div>
      <div role="tablist" aria-label="Modo do ranking" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {KINDS.map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={kind === option}
            onClick={() => setKind(option)}
            className={cn(
              "h-11 rounded-lg text-sm font-semibold transition-colors duration-150 select-none",
              kind === option ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {ARCADE_KIND_LABEL[option]}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <RankingList kind={kind} rows={ranking[kind]} currentMemberId={currentMemberId} />
      </div>
    </section>
  );
}
