"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BellRingIcon, UserRoundXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MISSED_RATINGS_PENALTY } from "@/lib/round-rules";
import { pardonMissedRatings } from "../_actions/pardon-missed-ratings";
import { remindMissingRaters } from "../_actions/remind-missing-raters";
import type { MatchBoard } from "../_data-access/get-match-board";

/**
 * Organizador, rodada aberta: quem ainda não enviou as notas. Quem não enviar até fechar leva -2 na nota da rodada;
 * o organizador pode perdoar quem tem um motivo justo (pedido do dono do app em 2026-11-28).
 */
export function MissingRaters({ board }: { board: MatchBoard }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [reminded, setReminded] = useState<number | null>(null);
  const [isReminding, startRemind] = useTransition();
  if (board.match.status !== "open" || board.missingRaters.length === 0) return null;
  const waiting = board.missingRaters.filter((rater) => !rater.pardoned).length;

  function handleRemind() {
    setError(null);
    startRemind(async () => {
      const result = await remindMissingRaters(board.match.id);
      if (!result.success) setError(result.message);
      else setReminded(result.sent);
    });
  }

  function handlePardon(memberId: string, pardoned: boolean) {
    setError(null);
    setPendingId(memberId);
    startTransition(async () => {
      const result = await pardonMissedRatings({ matchId: board.match.id, memberId, pardoned });
      setPendingId(null);
      if (!result.success) setError(result.message);
      else router.refresh();
    });
  }

  return (
    <details className="group rounded-xl border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <UserRoundXIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">Ainda não enviaram as notas ({board.missingRaters.length})</span>
          <span className="block text-xs text-muted-foreground">
            {waiting > 0
              ? `Se fechar assim, ${waiting === 1 ? "1 leva" : `${waiting} levam`} −${MISSED_RATINGS_PENALTY} na nota da rodada`
              : "Todos perdoados por você"}
          </span>
        </span>
        <span className="text-sm font-medium text-primary group-open:hidden">Ver</span>
      </summary>
      <ul className="flex flex-col divide-y border-t">
        {board.missingRaters.map((rater) => (
          <li key={rater.id} className="flex items-center gap-3 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{rater.nickname}</p>
              <p className="text-xs text-muted-foreground">
                {rater.pardoned ? <span className="text-primary">Perdoado: não leva o desconto</span> : `Leva −${MISSED_RATINGS_PENALTY} se não enviar`}
              </p>
            </div>
            {rater.pardoned ? (
              <Button size="sm" variant="ghost" disabled={pendingId !== null} onClick={() => handlePardon(rater.id, false)}>
                Desfazer
              </Button>
            ) : (
              <Button size="sm" variant="secondary" disabled={pendingId !== null} onClick={() => handlePardon(rater.id, true)}>
                {pendingId === rater.id ? "Perdoando…" : "Perdoar"}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1 border-t px-3 py-3">
        <Button variant="secondary" className="h-11" disabled={isReminding || reminded !== null || waiting === 0} onClick={handleRemind}>
          <BellRingIcon aria-hidden />
          {isReminding ? "Mandando…" : reminded !== null ? "Lembrete enviado" : "Lembrar quem falta"}
        </Button>
        {reminded !== null && (
          <p className="text-xs text-muted-foreground">
            {reminded === 0
              ? "Ninguém da lista ativou as notificações ainda. Mande um toque no grupo."
              : `Chegou em ${reminded === 1 ? "1 aparelho" : `${reminded} aparelhos`}. Quem não ativou as notificações não recebe.`}
          </p>
        )}
      </div>
      <p className="border-t px-3 py-2 text-xs text-muted-foreground">
        Perdoe só quem tem um motivo justo (ex.: ficou sem celular). Quem enviar as notas sai da lista sozinho.
      </p>
      {error && <p role="alert" className="px-3 pb-3 text-sm text-destructive">{error}</p>}
    </details>
  );
}
