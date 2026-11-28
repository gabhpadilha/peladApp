"use client";

import { useState, useTransition } from "react";
import { CheckIcon } from "lucide-react";
import { confirmGoals } from "@/app/_actions/match-goals";
import { GoalBall, formatGoals } from "@/components/goal-ball";
import { GOALS_MIN_CONFIRMATIONS, type MatchGoal } from "@/lib/goal-rules";
import { cn } from "@/lib/utils";

type GoalConfirmInlineProps = {
  matchId: string;
  nickname: string;
  goal: MatchGoal;
  /** O que quem está logado já respondeu (`undefined`: ainda não). */
  myVote: boolean | undefined;
};

/**
 * Na nota de um colega: "Fulano diz que fez 3 gols · Confirmo / Não foi isso". Opcional, não trava a nota,
 * e cada toque já salva (leva o número que o colega viu: se mudou, o banco recusa).
 */
export function GoalConfirmInline({ matchId, nickname, goal, myVote }: GoalConfirmInlineProps) {
  const [vote, setVote] = useState(myVote);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const yes = goal.yes - (myVote === true ? 1 : 0) + (vote === true ? 1 : 0);

  function handleVote(confirmed: boolean) {
    setError(null);
    const previous = vote;
    setVote(confirmed);
    startTransition(async () => {
      const result = await confirmGoals({ matchId, memberId: goal.memberId, confirmed, expectedGoals: goal.goals });
      if (!result.success) {
        setVote(previous);
        setError(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-3">
      <p className="flex items-center gap-2 text-sm">
        <GoalBall />
        <span className="min-w-0">
          <strong className="truncate">{nickname}</strong> diz que fez{" "}
          <strong className="font-display text-lg">{formatGoals(goal.goals)}</strong>
        </span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={isPending}
          aria-pressed={vote === true}
          onClick={() => handleVote(true)}
          className={cn(
            "flex h-11 items-center justify-center gap-1.5 rounded-lg border text-sm font-medium",
            vote === true ? "border-primary bg-primary text-primary-foreground" : "bg-background",
          )}
        >
          <CheckIcon aria-hidden className="size-4" /> Confirmo
        </button>
        <button
          type="button"
          disabled={isPending}
          aria-pressed={vote === false}
          onClick={() => handleVote(false)}
          className={cn(
            "flex h-11 items-center justify-center rounded-lg border text-sm",
            vote === false ? "border-destructive text-destructive" : "bg-background",
          )}
        >
          Não foi isso
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        {goal.isConfirmed && goal.organizerConfirmed
          ? "Confirmados pelo organizador"
          : `${Math.min(yes, GOALS_MIN_CONFIRMATIONS)} de ${GOALS_MIN_CONFIRMATIONS} confirmações · opcional`}
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
