import { fetchAllRows } from "@/lib/fetch-all";
import { getGroupEvaluations, getOvrByMember } from "@/lib/group-scores";
import { getConfirmedGoalsByMember } from "@/lib/match-goals";
import { requireActiveMembership, type ActiveMembership, type PlayerPositionCode } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { AWARD_KINDS, type AwardKind } from "@/types/award";
import type { Database } from "@/types/database";

const SITE_TIME_ZONE = "America/Sao_Paulo";

/** Jogador ativo para o checklist de confirmados e o sorteio. */
export type DraftMember = {
  id: string;
  nickname: string;
  position: PlayerPositionCode;
  /** OVR atual (rodadas fechadas); `null` se ainda não foi avaliado. */
  ovr: number | null;
};

export type MatchSummary = {
  id: string;
  round: number;
  playedOn: string;
  status: Database["public"]["Enums"]["match_status"];
  presentCount: number;
  /** Titulares e reservas (os reservas também jogam o rodízio e avaliam). */
  starterCount: number;
  reserveCount: number;
  submittedCount: number;
  /** Ganhadores das cartas especiais (só em rodadas fechadas). */
  winners: { kind: AwardKind; nickname: string }[];
};

export type RoundsOverview = {
  membership: ActiveMembership;
  isOrganizer: boolean;
  /** Elenco ativo, para o sorteio. */
  members: DraftMember[];
  /** Mais recente primeiro. */
  matches: MatchSummary[];
  /** Hoje no fuso da pelada (`AAAA-MM-DD`), padrão da nova rodada. */
  today: string;
  /** Dia da semana do jogo cadastrado pelo admin (0 = domingo ... 6 = sábado); `null` se não há. Só informação: avisa, não bloqueia. */
  playWeekday: number | null;
};

export async function getRoundsOverview(): Promise<RoundsOverview> {
  const membership = await requireActiveMembership("/rodadas");
  const supabase = await createClient();

  const [membersResult, matchesResult, submissionsResult, evaluations, awards, groupResult] = await Promise.all([
    supabase
      .from("group_members")
      .select("id, nickname, position, deactivated_at")
      .eq("group_id", membership.groupId)
      .order("nickname"),
    supabase
      .from("matches")
      .select("id, round, played_on, status, match_attendance(reserve)")
      .eq("group_id", membership.groupId)
      .order("round", { ascending: false }),
    supabase.rpc("get_match_submissions", { target_group: membership.groupId }),
    getGroupEvaluations(membership.groupId),
    // ~9 prêmios por rodada: passa de 1000 linhas perto da rodada 100, e o Supabase corta sem erro.
    fetchAllRows((from, to) =>
      supabase
        .from("awards")
        .select("match_id, member_id, kind")
        .eq("group_id", membership.groupId)
        .order("id")
        .range(from, to),
    ),
    supabase.from("groups").select("play_weekday").eq("id", membership.groupId).maybeSingle(),
  ]);

  if (membersResult.error) throw membersResult.error;
  if (matchesResult.error) throw matchesResult.error;
  if (submissionsResult.error) throw submissionsResult.error;

  // Ganhadores antigos podem estar desativados: o apelido vem de todos.
  const nicknameByMember = new Map(membersResult.data.map((member) => [member.id, member.nickname]));
  const submittedByMatch = new Map(
    submissionsResult.data.map((row) => [row.match_id, Number(row.submitted)]),
  );
  const { goals: confirmedGoals, roundOrder, penalties } = await getConfirmedGoalsByMember(membership.groupId);
  const ovrByMember = getOvrByMember(evaluations, roundOrder, confirmedGoals, penalties);
  const kindOrder: readonly AwardKind[] = AWARD_KINDS;
  const awardsByMatch = new Map<string, typeof awards>();
  for (const award of awards) {
    awardsByMatch.set(award.match_id, [...(awardsByMatch.get(award.match_id) ?? []), award]);
  }

  return {
    membership,
    isOrganizer: membership.role === "organizer",
    members: membersResult.data
      .filter((member) => member.deactivated_at === null)
      .map((member) => ({
        id: member.id,
        nickname: member.nickname,
        position: member.position,
        ovr: ovrByMember.get(member.id) ?? null,
      })),
    matches: matchesResult.data.map((match) => ({
      id: match.id,
      round: match.round,
      playedOn: match.played_on,
      status: match.status,
      presentCount: match.match_attendance.length,
      starterCount: match.match_attendance.filter((attendance) => !attendance.reserve).length,
      reserveCount: match.match_attendance.filter((attendance) => attendance.reserve).length,
      submittedCount: submittedByMatch.get(match.id) ?? 0,
      winners: (awardsByMatch.get(match.id) ?? [])
        .toSorted((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind))
        .map((award) => ({ kind: award.kind, nickname: nicknameByMember.get(award.member_id) ?? "?" })),
    })),
    // Seguro aqui: a sessão já foi lida, então a rota é dinâmica.
    today: new Intl.DateTimeFormat("en-CA", { timeZone: SITE_TIME_ZONE }).format(new Date()),
    playWeekday: groupResult.data?.play_weekday ?? null,
  };
}
