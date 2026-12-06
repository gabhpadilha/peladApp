"use client";

import { useState, useTransition } from "react";
import { CardWithBadges } from "@/components/badge-arc";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { CheckCircle2Icon, ChevronLeftIcon, ListChecksIcon, PencilIcon, XIcon, ZapIcon } from "lucide-react";
import { PlayerCard } from "@/components/player-card";
import { Button } from "@/components/ui/button";
import { formatWeekdayDate } from "@/lib/format-date";
import { getAttributeKeys } from "@/lib/rating-drafts";
import { teamRoleLabel } from "@/lib/teams";
import { cn } from "@/lib/utils";
import { AWARD_LABELS, VOTE_AWARD_KINDS, type VoteAwardKind } from "@/types/award";
import {
  GOALKEEPER_ATTRIBUTES,
  OUTFIELD_ATTRIBUTES,
  POSITION_LABELS,
  type PlayerAttribute,
} from "@/types/player";
import { OffPositionBadge } from "@/components/off-position-badge";
import { GoalBall } from "@/components/goal-ball";
import { GoalStepper } from "@/components/goal-stepper";
import type { MatchGoal } from "@/lib/goal-rules";
import { submitEvaluations } from "../_actions/submit-evaluations";
import type { RatingTarget } from "../_data-access/get-rating-session";
import {
  submitEvaluationsSchema,
  type PlayerEvaluationInput,
  type RoundVotesInput,
} from "../_schemas/evaluation-schema";
import { RatingSliders } from "@/components/rating-sliders";
import { usesThreeStats } from "@/lib/rating-stats";
import { MISSED_RATINGS_PENALTY } from "@/lib/round-rules";
import { GoalConfirmInline } from "./goal-confirm-inline";
import { AttributeSlider } from "./attribute-slider";
import { VoteStep } from "./vote-step";

type Draft = {
  scores: Partial<Record<PlayerAttribute, number>>;
};

type RatingFormValues = {
  drafts: Record<string, Draft>;
  votes: RoundVotesInput;
};

type RatingWizardProps = {
  match: { id: string; round: number; date: string };
  targets: RatingTarget[];
  /** Quem está logado ainda não informou os próprios gols: a votação começa por eles e eles vão no envio. */
  needsGoals: boolean;
  /** Gols dos colegas que dá para confirmar na nota de cada um (por id do jogador). */
  goalsToCheck: Record<string, { goal: MatchGoal; myVote: boolean | undefined }>;
};

/** Passo atual: um jogador, um prêmio para votar ou a revisão. */
type Step =
  | { type: "goals" }
  | { type: "mode" }
  | { type: "quick" }
  | { type: "player"; target: RatingTarget }
  | { type: "vote"; kind: VoteAwardKind }
  | { type: "review" };

/** Completo nos 6 atributos do papel da rodada (quem jogou no gol, nos de goleiro). */
function isComplete(target: RatingTarget, draft: Draft | undefined): boolean {
  return getAttributeKeys(target.role).every((key) => draft?.scores[key] !== undefined);
}

function averageScore(draft: Draft): number {
  const values = Object.values(draft.scores).filter((score) => score !== undefined);
  return values.reduce((sum, score) => sum + score, 0) / values.length;
}

/**
 * Notas da rodada, um jogador por vez (mobile, no vestiário). Quem ainda não informou os gols começa
 * por eles ("Quantos gols você fez?"), e eles vão no mesmo envio das notas. Depois, 3 (ou 6) sliders e
 * "Próximo" só com os 6 tocados. Todo mundo leva nota (o envio só vale completo).
 * Depois, um voto por prêmio (só o Gol da Rodada; o resto sai das notas), revisão
 * e envio de tudo de uma vez.
 */
export function RatingWizard({ match, targets, needsGoals, goalsToCheck }: RatingWizardProps) {
  const isThreeStats = usesThreeStats(match.date);
  // Votação rápida ou completa (2026-11-28): escolhida depois dos gols; rodadas antigas (6 atributos) só têm a completa.
  const [chosenMode, setChosenMode] = useState<"quick" | "full" | null>(null);
  const mode = isThreeStats ? chosenMode : "full";
  const steps: Step[] = [
    ...(needsGoals ? [{ type: "goals" as const }] : []),
    ...(isThreeStats ? [{ type: "mode" as const }] : []),
    ...(mode === "quick" ? [{ type: "quick" as const }] : []),
    ...(mode === "full" ? targets.map((target) => ({ type: "player" as const, target })) : []),
    ...(mode ? VOTE_AWARD_KINDS.map((kind) => ({ type: "vote" as const, kind })) : []),
    ...(mode ? [{ type: "review" as const }] : []),
  ];
  const reviewIndex = steps.length - 1;
  const firstPlayerIndex = (needsGoals ? 1 : 0) + (isThreeStats ? 1 : 0);
  const firstVoteIndex = firstPlayerIndex + (mode === "quick" ? 1 : targets.length);

  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<{ ratedCount: number; voteCount: number } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [myGoals, setMyGoals] = useState(0);
  const [quickScores, setQuickScores] = useState<Record<string, number>>({});
  const form = useForm<RatingFormValues>({ defaultValues: { drafts: {}, votes: {} } });
  const drafts = useWatch({ control: form.control, name: "drafts" });
  const votes = useWatch({ control: form.control, name: "votes" });

  const step = steps[index];
  const currentDraft = step.type === "player" ? drafts[step.target.player.id] : undefined;
  const ratedTargets = targets.filter((target) =>
    mode === "quick" ? quickScores[target.player.id] !== undefined : isComplete(target, drafts[target.player.id]),
  );
  const isAllRated = ratedTargets.length === targets.length;
  const canAdvance =
    step.type === "player" ? isComplete(step.target, currentDraft) : step.type === "quick" ? isAllRated : step.type === "mode" ? chosenMode !== null : true;
  const nameById = new Map(targets.map((target) => [target.player.id, target.player.nickname]));

  function setScores(playerId: string, updates: Partial<Record<PlayerAttribute, number>>) {
    const draft = form.getValues(`drafts.${playerId}`) ?? { scores: {} };
    form.setValue(`drafts.${playerId}`, { scores: { ...draft.scores, ...updates } });
  }

  function setVote(kind: VoteAwardKind, playerId: string | undefined) {
    form.setValue(`votes.${kind}`, playerId);
  }

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
    window.scrollTo({ top: 0 });
  }

  function handleNext() {
    goTo(index + 1);
  }

  /** Só nos votos: "Pular" = não votar em ninguém. Jogador não se pula. */
  function handleSkipVote() {
    if (step.type === "vote") setVote(step.kind, undefined);
    goTo(index + 1);
  }

  function handleChooseMode(nextMode: "quick" | "full") {
    setChosenMode(nextMode);
    goTo(index + 1);
  }

  function handleSubmit() {
    setSubmitError(null);
    if (!isAllRated) {
      setSubmitError("Dê nota para todos os jogadores antes de enviar.");
      return;
    }
    const quick = mode === "quick" ? targets.map(({ player }) => ({ playerId: player.id, score: quickScores[player.id] })) : undefined;
    const evaluations: PlayerEvaluationInput[] = (mode === "quick" ? [] : ratedTargets).map(({ player, role }) => {
      const scores = drafts[player.id].scores;
      return role === "goalkeeper"
        ? { playerId: player.id, role: "goalkeeper", scores: Object.fromEntries(GOALKEEPER_ATTRIBUTES.map((key) => [key, scores[key]])) as Extract<PlayerEvaluationInput, { role: "goalkeeper" }>["scores"] }
        : { playerId: player.id, role: "outfield", scores: Object.fromEntries(OUTFIELD_ATTRIBUTES.map((key) => [key, scores[key]])) as Extract<PlayerEvaluationInput, { role: "outfield" }>["scores"] };
    });

    const validation = submitEvaluationsSchema.safeParse({
      matchId: match.id,
      evaluations,
      quickScores: quick,
      votes,
      goals: needsGoals ? myGoals : undefined,
    });
    if (!validation.success) {
      setSubmitError("Dê nota para todos os jogadores antes de enviar.");
      return;
    }

    startTransition(async () => {
      const response = await submitEvaluations(validation.data);
      if (response.success) {
        setResult({ ratedCount: response.ratedCount, voteCount: response.voteCount });
        window.scrollTo({ top: 0 });
        return;
      }
      setSubmitError(response.message);
    });
  }

  if (result) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <CheckCircle2Icon aria-hidden className="size-14 text-primary" />
        <h1 className="font-display text-3xl font-bold">Notas enviadas!</h1>
        <p className="text-muted-foreground">
          Você avaliou {result.ratedCount} {result.ratedCount === 1 ? "jogador" : "jogadores"}
          {result.voteCount > 0 && ` e deu ${result.voteCount} ${result.voteCount === 1 ? "voto" : "votos"}`} na
          rodada {match.round}. Quando o organizador fechar a rodada, as notas entram no OVR e as insígnias
          da rodada saem.
        </p>
        <Button asChild size="lg" className="h-11 w-full text-base">
          <Link href="/">Voltar ao Início</Link>
        </Button>
      </main>
    );
  }

  const progressLabel =
    step.type === "goals"
      ? "Gols"
      : step.type === "mode"
      ? "Modo"
      : step.type === "quick"
      ? `${ratedTargets.length}/${targets.length}`
      : step.type === "player"
      ? `${index - firstPlayerIndex + 1}/${targets.length}`
      : step.type === "vote"
        ? `Voto ${index - firstVoteIndex + 1}/${VOTE_AWARD_KINDS.length}`
        : "Revisão";

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Topo fixo: rodada e progresso */}
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md items-center gap-3 px-4 pt-3 pb-2">
          <Button asChild variant="ghost" size="icon-sm" aria-label="Sair da avaliação">
            <Link href="/">
              <XIcon />
            </Link>
          </Button>
          <div className="flex flex-1 flex-col">
            <p className="text-sm font-medium">Rodada {match.round}</p>
            <p className="text-xs text-muted-foreground first-letter:uppercase">{formatWeekdayDate(match.date)}</p>
          </div>
          <p className="font-display text-lg font-bold tabular-nums" aria-live="polite">
            {progressLabel}
          </p>
        </div>
        <div className="mx-auto w-full max-w-md px-4 pb-2">
          <progress
            value={index}
            max={reviewIndex}
            aria-label="Progresso da avaliação"
            className="h-1 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-5 pb-32">
        {step.type === "goals" && (
          <div className="flex flex-col items-center gap-6 pt-5 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-white/5">
              <GoalBall className="size-9" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-bold uppercase">Quantos gols você fez?</h1>
              <p className="mt-1 text-sm text-muted-foreground">Os seus gols vão junto com as notas. Em seguida, as notas dos colegas.</p>
              <p className="mt-2 text-xs text-muted-foreground">Quem não votar até a rodada fechar leva −{MISSED_RATINGS_PENALTY} na nota da rodada.</p>
            </div>
            <GoalStepper value={myGoals} onChange={setMyGoals} label="Seus gols na rodada" />
            <p className="text-sm text-muted-foreground">Não fez gol? Deixe no 0 e siga.</p>
          </div>
        )}

        {step.type === "mode" && (
          <div className="flex flex-col gap-4 pt-2">
            <div>
              <h1 className="font-display text-3xl font-bold uppercase">Como você quer votar?</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {targets.length === 1 ? "1 colega" : `${targets.length} colegas`} para avaliar. Na rápida, sua nota se espalha pelas 3
                estatísticas seguindo o estilo da carta de cada um.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleChooseMode("quick")}
              className={cn(
                "flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary",
                chosenMode === "quick" && "border-primary bg-primary/10",
              )}
            >
              <ZapIcon aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" />
              <span>
                <span className="block font-display text-xl font-bold uppercase">Votação rápida</span>
                <span className="block text-sm text-muted-foreground">1 nota por colega, numa tela só. Uns 30 segundos.</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleChooseMode("full")}
              className={cn(
                "flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary",
                chosenMode === "full" && "border-primary bg-primary/10",
              )}
            >
              <ListChecksIcon aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" />
              <span>
                <span className="block font-display text-xl font-bold uppercase">Votação completa</span>
                <span className="block text-sm text-muted-foreground">3 notas por colega: Ataque, Criação e Defesa (no gol, Paredão, Leitura e Saída).</span>
              </span>
            </button>
          </div>
        )}

        {step.type === "quick" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="font-display text-3xl font-bold uppercase">Uma nota para cada</h1>
              <p className="mt-1 text-sm text-muted-foreground">De 1 a 10, pelo jogo de cada um na rodada.</p>
            </div>
            <ul className="flex flex-col gap-5">
              {targets.map((target) => (
                <li key={target.player.id} className="flex flex-col gap-1 border-b pb-4 last:border-b-0">
                  <AttributeSlider
                    id={`quick-${target.player.id}`}
                    abbreviation={target.player.nickname}
                    name={`${target.team !== null ? `${teamRoleLabel(target.team, target.isReserve)} · ` : ""}${target.isOffPosition && target.role === "goalkeeper" ? "No gol" : POSITION_LABELS[target.player.position]}`}
                    value={quickScores[target.player.id] ?? null}
                    onChange={(value) => setQuickScores((current) => ({ ...current, [target.player.id]: value }))}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        {step.type === "player" && (
          <>
            <div className="flex items-center gap-4">
              <CardWithBadges badges={step.target.player.badges}>
                <PlayerCard player={step.target.player} size="sm" />
              </CardWithBadges>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground uppercase">
                  {step.target.team !== null && `${teamRoleLabel(step.target.team, step.target.isReserve)} · `}
                  {POSITION_LABELS[step.target.player.position]}
                </p>
                <h1 className="truncate font-display text-3xl font-bold">{step.target.player.nickname}</h1>
                <p className="truncate text-sm text-muted-foreground">{step.target.player.fullName}</p>
                {step.target.isOffPosition && <OffPositionBadge role={step.target.role} withHint className="mt-1" />}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <RatingSliders
                idPrefix={`score-${step.target.player.id}`}
                role={step.target.role}
                isThreeStats={isThreeStats}
                draft={currentDraft?.scores}
                onChange={(updates) => setScores(step.target.player.id, updates)}
              />
            </div>

            {goalsToCheck[step.target.player.id] && (
              <GoalConfirmInline
                key={step.target.player.id}
                matchId={match.id}
                nickname={step.target.player.nickname}
                goal={goalsToCheck[step.target.player.id].goal}
                myVote={goalsToCheck[step.target.player.id].myVote}
              />
            )}
          </>
        )}

        {step.type === "vote" && (
          <VoteStep
            kind={step.kind}
            targets={targets}
            selected={votes[step.kind]}
            onSelect={(playerId) => setVote(step.kind, playerId)}
          />
        )}

        {step.type === "review" && (
          <ReviewList
            targets={targets}
            drafts={drafts}
            votes={votes}
            nameById={nameById}
            ratedCount={ratedTargets.length}
            myGoals={needsGoals ? myGoals : null}
            quickScores={mode === "quick" ? quickScores : null}
            firstPlayerIndex={firstPlayerIndex}
            firstVoteIndex={firstVoteIndex}
            onEdit={goTo}
          />
        )}
      </main>

      {/* Rodapé fixo na zona do polegar */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {submitError && <p role="alert" className="text-sm text-destructive">{submitError}</p>}
          {step.type === "review" ? (
            <div className="flex gap-2">
              <Button variant="ghost" size="lg" className="h-12" onClick={() => goTo(reviewIndex - 1)} aria-label="Voltar">
                <ChevronLeftIcon />
              </Button>
              <Button
                size="lg"
                className="h-12 flex-1 text-base"
                disabled={isPending || !isAllRated}
                onClick={handleSubmit}
              >
                {isPending ? "Enviando…" : `Enviar notas (${ratedTargets.length})`}
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="lg"
                className="h-12"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
                aria-label="Voltar"
              >
                <ChevronLeftIcon />
              </Button>
              {step.type === "vote" && (
                <Button variant="secondary" size="lg" className="h-12" onClick={handleSkipVote}>
                  Pular
                </Button>
              )}
              <Button size="lg" className="h-12 flex-1 text-base" disabled={!canAdvance} onClick={handleNext}>
                {step.type === "goals" ? "Continuar para as notas" : index === reviewIndex - 1 ? "Revisar" : "Próximo"}
              </Button>
            </div>
          )}
          {step.type === "player" && !canAdvance && (
            <p className="text-center text-xs text-muted-foreground">Dê nota nas {isThreeStats ? "3 estatísticas" : "6 atributos"} para seguir: todo mundo leva a sua nota.</p>
          )}
        </div>
      </footer>
    </div>
  );
}

type ReviewListProps = {
  targets: RatingTarget[];
  drafts: Record<string, Draft>;
  votes: RoundVotesInput;
  nameById: Map<string, string>;
  ratedCount: number;
  /** Os próprios gols que vão no envio (`null`: já informados antes). */
  myGoals: number | null;
  /** Votação rápida: a nota geral de cada colega (`null` na completa). */
  quickScores: Record<string, number> | null;
  firstPlayerIndex: number;
  firstVoteIndex: number;
  onEdit: (index: number) => void;
};

function ReviewList({ targets, drafts, votes, nameById, ratedCount, myGoals, quickScores, firstPlayerIndex, firstVoteIndex, onEdit }: ReviewListProps) {
  return (
    <section aria-labelledby="review-title" className="flex flex-col gap-6">
      <div>
        <h1 id="review-title" className="font-display text-3xl font-bold">Revisão</h1>
        <p className="text-sm text-muted-foreground">
          Você avaliou {ratedCount} de {targets.length}. Toque em um item para mudar.
        </p>
      </div>

      {myGoals !== null && (
        <div className="flex flex-col gap-1">
          <h2 className="text-xs font-medium text-muted-foreground uppercase">Seus gols</h2>
          <button
            type="button"
            onClick={() => onEdit(0)}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted"
          >
            <GoalBall />
            <span className="min-w-0 flex-1 font-medium">Gols na rodada</span>
            <span className="font-display text-lg font-bold tabular-nums">{myGoals}</span>
            <PencilIcon aria-hidden className="size-4 text-muted-foreground" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <h2 className="text-xs font-medium text-muted-foreground uppercase">Seus votos</h2>
        <ul className="flex flex-col">
          {VOTE_AWARD_KINDS.map((kind, kindIndex) => {
            const nomineeId = votes[kind];
            return (
              <li key={kind} className="border-t first:border-t-0">
                <button
                  type="button"
                  onClick={() => onEdit(firstVoteIndex + kindIndex)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted"
                >
                  <span className="min-w-0 flex-1 truncate font-medium">{AWARD_LABELS[kind].title}</span>
                  <span className={cn("text-sm", nomineeId ? "font-medium" : "text-muted-foreground")}>
                    {nomineeId ? nameById.get(nomineeId) : "Ninguém"}
                  </span>
                  <PencilIcon aria-hidden className="size-4 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="text-xs font-medium text-muted-foreground uppercase">Suas notas</h2>
        <ul className="flex flex-col">
          {targets.map((target, targetIndex) => {
            const { player, team, isReserve } = target;
            const draft = drafts[player.id];
            const quickScore = quickScores?.[player.id];
            const isRated = quickScores ? quickScore !== undefined : draft !== undefined && isComplete(target, draft);
            return (
              <li key={player.id} className="border-t first:border-t-0">
                <button
                  type="button"
                  onClick={() => onEdit(firstPlayerIndex + (quickScores ? 0 : targetIndex))}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{player.nickname}</span>
                    <span className="text-xs text-muted-foreground">
                      {team !== null && `${teamRoleLabel(team, isReserve)} · `}
                      {target.isOffPosition && target.role === "goalkeeper" ? "No gol" : POSITION_LABELS[player.position]}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "font-display text-lg font-bold tabular-nums",
                      !isRated && "text-sm font-medium text-muted-foreground",
                    )}
                  >
                    {!isRated ? "Falta" : quickScores ? quickScore : averageScore(draft).toFixed(1).replace(".", ",")}
                  </span>
                  <PencilIcon aria-hidden className="size-4 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
