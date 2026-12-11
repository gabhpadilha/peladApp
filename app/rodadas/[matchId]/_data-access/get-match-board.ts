import { MATCH_FORMAT_INFO, type MatchFormat } from "@/lib/match-format";
import { z } from "zod";
import { getLeague } from "@/lib/league";
import { getRoundGoalsState, type MatchGoal, type RoundGoalsState } from "@/lib/match-goals";
import { computeRoundOvr } from "@/lib/ovr";
import { getRoundPenalty } from "@/lib/round-rules";
import { getRoundRole, getRoundSlotPosition, type PlayerRole, type PlaysInGoal } from "@/lib/round-position";
import { createClient } from "@/lib/supabase/server";
import { teamName } from "@/lib/teams";
import type { Evaluation, Match } from "@/types/match";
import type { Player, PlayerPosition } from "@/types/player";

export type BoardPlayer = {
  player: Player;
  /** 1 = Branco, 2 = Preto. */
  team: number;
  isReserve: boolean;
  /** É quem está logado (não se avalia). */
  isSelf: boolean;
  /** Nota que a rodada deu ao jogador (0–99); só em rodada fechada com notas. */
  roundScore: number | null;
  /** Papel na rodada (decide os atributos das notas). */
  role: PlayerRole;
  /** `match_attendance.plays_in_goal`: fora da posição do cadastro quando não é `null`. */
  playsInGoal: PlaysInGoal;
  /** Posição no campo da mesa (quem jogou no gol vai para o gol). */
  slotPosition: PlayerPosition;
  /** O logado já deu nota a ele nessa rodada. */
  isRatedByMe: boolean;
  /** Gols que ele informou na rodada (com as confirmações), se informou. */
  goal: MatchGoal | null;
};

export type BoardTeam = {
  number: number;
  name: string;
  starters: BoardPlayer[];
  reserves: BoardPlayer[];
  /** Esquema escolhido pelo organizador na mesa (`2-3-1`...); `null` = o padrão do formato. */
  scheme: string | null;
  /** Média de OVR dos titulares que já têm OVR. */
  averageOvr: number | null;
};

export type MatchBoard = {
  match: Pick<Match, "id" | "round" | "date" | "status">;
  groupName: string;
  /** Formato da pelada: o esquema que a mesa desenha (1-2-1, 3-3-1, 4-4-2). */
  format: MatchFormat;
  currentPlayer: Player | undefined;
  teams: BoardTeam[];
  isOrganizer: boolean;
  /** Organizador, num formato com mais de um esquema (Fut 7): escolhe o esquema de cada time na mesa. */
  canChooseScheme: boolean;
  /** Rodada aberta, o logado jogou e ainda falta dar nota para alguém. */
  canRate: boolean;
  /** Organizador com a rodada aberta: pode marcar quem jogou fora da posição. */
  canEditPositions: boolean;
  /**
   * Organizador, rodada aberta e notas ainda não abertas (etapa dos gols): pode corrigir quem jogou e os times.
   * `null` fora disso. `slots`: vaga atual de cada presente (`1:s`, `1:r`, `2:s`, `2:r`).
   */
  rosterEditor: {
    members: { id: string; nickname: string; position: PlayerPosition; ovr: number | null }[];
    slots: Record<string, string>;
  } | null;
  /** O logado já enviou as notas dessa rodada. */
  hasSubmitted: boolean;
  /** Rodada aberta e o logado não foi escalado: só vê os times. */
  isOutOfRound: boolean;
  /** Quantos jogadores ainda faltam para o logado avaliar (todos menos ele e quem já tem nota dele). */
  ratableCount: number;
  /** Etapa dos gols (vem antes das notas). */
  goals: RoundGoalsState;
  /** Quem está logado. */
  memberId: string;
  /** O logado jogou a rodada. */
  isPresent: boolean;
  /**
   * Organizador, rodada aberta: quem ainda não enviou as notas de todos (só quem, nunca as notas) e se já foi perdoado.
   * Quem não enviar até fechar leva -2 na nota da rodada (`MISSED_RATINGS_PENALTY`). Vazio para os outros.
   */
  missingRaters: { id: string; nickname: string; pardoned: boolean }[];
};

/** Mesa tática de uma rodada: os dois times com titulares e reservas. `null` se não existir na pelada. */
export async function getMatchBoard(matchId: string): Promise<MatchBoard | null> {
  if (!z.uuid().safeParse(matchId).success) return null;

  // Performance: a presença da rodada é buscada em paralelo com a liga (antes, só
  // depois dela: uma ida e volta a mais ao banco). O RLS protege a consulta do mesmo
  // jeito, e quem não pode ver a pelada continua barrado pelo `getLeague`.
  const supabase = await createClient();
  const [league, attendanceResult, schemeResult] = await Promise.all([
    getLeague(`/rodadas/${matchId}`),
    supabase.from("match_attendance").select("member_id, team, reserve, plays_in_goal").eq("match_id", matchId),
    supabase.from("matches").select("scheme_team_1, scheme_team_2").eq("id", matchId).maybeSingle(),
  ]);
  // Sem o esquema (coluna nova ainda não aplicada ou leitura falhou), a mesa usa o padrão do formato.
  if (schemeResult.error) console.error("getMatchBoard: esquema da mesa indisponível", schemeResult.error);
  const schemes: Record<number, string | null> = {
    1: schemeResult.data?.scheme_team_1 ?? null,
    2: schemeResult.data?.scheme_team_2 ?? null,
  };
  const match = league.matches.find((candidate) => candidate.id === matchId);
  if (!match) return null;
  const isOrganizer = league.membership.role === "organizer";
  const [goals, missingResult] = await Promise.all([
    getRoundGoalsState(league.membership.groupId, matchId, match.presentPlayerIds, league.currentMemberId),
    isOrganizer && match.status === "open" ? supabase.rpc("get_missing_raters", { target_match: matchId }) : null,
  ]);
  if (missingResult?.error) throw missingResult.error;

  const { data: attendance, error } = attendanceResult;
  if (error) throw error;

  const playerById = new Map(league.players.map((player) => [player.id, player]));
  // Performance: a nota de cada um nesta rodada sai das notas desta rodada, agrupadas
  // numa passada só. Antes, cada jogador montava o desempenho de todas as rodadas
  // (O(jogadores × (rodadas + notas))) para depois pegar uma. A nota só aparece em
  // rodada fechada, como em `getMatchPerformances` (que só olha as fechadas).
  const receivedByPlayer = new Map<string, Evaluation[]>();
  if (match.status === "closed") {
    for (const evaluation of league.evaluations) {
      if (evaluation.matchId !== matchId) continue;
      const received = receivedByPlayer.get(evaluation.playerId);
      if (received) received.push(evaluation);
      else receivedByPlayer.set(evaluation.playerId, [evaluation]);
    }
  }
  const scoreByPlayer = new Map(
    [...receivedByPlayer].map(([playerId, received]) => [playerId, computeRoundOvr(received, league.confirmedGoals.get(`${matchId}:${playerId}`) ?? 0, getRoundPenalty(match, playerId))]),
  );

  const onBoard: BoardPlayer[] = attendance.flatMap((row) => {
    const player = playerById.get(row.member_id);
    if (!player) return [];
    return [
      {
        player,
        team: row.team,
        isReserve: row.reserve,
        isSelf: player.id === league.currentMemberId,
        roundScore: match.status === "closed" ? (scoreByPlayer.get(player.id) ?? null) : null,
        role: getRoundRole(player, row.plays_in_goal),
        playsInGoal: row.plays_in_goal,
        slotPosition: getRoundSlotPosition(player, row.plays_in_goal),
        isRatedByMe: league.hasRated(matchId, player.id),
        goal: goals.byMember[player.id] ?? null,
      },
    ];
  });

  const byNickname = (a: BoardPlayer, b: BoardPlayer) => a.player.nickname.localeCompare(b.player.nickname, "pt-BR");
  const teamNumbers = [...new Set(onBoard.map((entry) => entry.team))].toSorted((a, b) => a - b);
  const teams: BoardTeam[] = teamNumbers.map((number) => {
    const members = onBoard.filter((entry) => entry.team === number);
    const starters = members.filter((entry) => !entry.isReserve).toSorted(byNickname);
    const ovrs = starters.flatMap((entry) => (entry.player.ovr === null ? [] : [entry.player.ovr]));
    return {
      number,
      name: teamName(number),
      starters,
      reserves: members.filter((entry) => entry.isReserve).toSorted(byNickname),
      scheme: schemes[number] ?? null,
      averageOvr: ovrs.length > 0 ? Math.round(ovrs.reduce((sum, ovr) => sum + ovr, 0) / ovrs.length) : null,
    };
  });

  const isPresent = match.presentPlayerIds.includes(league.currentMemberId);
  const isPending = league.pending.some((pending) => pending.match.id === matchId);
  return {
    match: { id: match.id, round: match.round, date: match.date, status: match.status },
    groupName: league.membership.groupName,
    format: league.membership.format,
    currentPlayer: playerById.get(league.currentMemberId),
    teams,
    isOrganizer: league.membership.role === "organizer",
    canChooseScheme: league.membership.role === "organizer" && MATCH_FORMAT_INFO[league.membership.format].schemes.length > 1,
    // Na mesa, as notas pedem só os próprios gols antes (o card "Quantos gols você fez?" fica logo acima); ninguém espera ninguém.
    canRate: match.status === "open" && isPresent && isPending && league.currentMemberId in goals.byMember,
    canEditPositions: match.status === "open" && league.membership.role === "organizer",
    rosterEditor:
      match.status === "open" && league.membership.role === "organizer"
        ? {
            members: league.activePlayers
              .map((player) => ({ id: player.id, nickname: player.nickname, position: player.position, ovr: player.ovr }))
              .toSorted((a, b) => a.nickname.localeCompare(b.nickname, "pt-BR")),
            slots: Object.fromEntries(onBoard.map((entry) => [entry.player.id, `${entry.team}:${entry.isReserve ? "r" : "s"}`])),
          }
        : null,
    hasSubmitted: match.status === "open" && isPresent && !isPending,
    isOutOfRound: match.status === "open" && !isPresent,
    ratableCount: onBoard.filter((entry) => !entry.isSelf && !entry.isRatedByMe).length,
    goals,
    memberId: league.currentMemberId,
    isPresent,
    missingRaters: (missingResult?.data ?? [])
      .filter((row) => row.member_id !== league.currentMemberId)
      .flatMap((row) => {
        const player = playerById.get(row.member_id);
        return player ? [{ id: row.member_id, nickname: player.nickname, pardoned: row.pardoned }] : [];
      })
      .toSorted((a, b) => a.nickname.localeCompare(b.nickname, "pt-BR")),
  };
}
