/**
 * Bônus diário (design em docs/superpowers/specs/2026-12-03-login-diario-garra-design.md, aprovado pelo dono do app em 2026-12-03).
 * Calendário do mês, dia de Brasília. Os prêmios de pacote são entregues pelo banco (`claim_daily_login`); as CanchaCoins saem
 * daqui, da contagem dos dias logados (nada de moeda gravada). Espelho no SQL: migration `20261204120000_daily_login_garra.sql`.
 */
import type { PackTier } from "@/lib/packs";

/** Dia em que o bônus diário, a Garra e os 40 CC por rodada passam a valer (`login_launch_date()` no banco). */
export const LOGIN_LAUNCH_DATE = "2026-12-03";

export const LOGIN_DAY_COINS = 20;
/** Dias do mês em que o prêmio é o Pacote Pelada (4º dia de cada bloco de 7). */
const LOGIN_PACK_DAYS: ReadonlySet<number> = new Set([4, 11, 18, 25]);
export const LOGIN_DAY_PACK_TIER: PackTier = "C";
export const LOGIN_WEEK_PACK_TIER: PackTier = "B";
export const LOGIN_WEEK_GOAL = 6;
export const LOGIN_MONTH_GOAL = 25;
const LOGIN_WEEK_GRACE = 1;
const LOGIN_MONTH_GRACE = 5;
/** Blocos de 7 dias que valem como semana (os dias 29 a 31 contam só para o mês). */
const WEEK_COUNT = 4;

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** Datas como `AAAA-MM-DD` (comparáveis como texto). */
export type IsoDate = string;

export function isLoginPackDay(date: IsoDate): boolean {
  return LOGIN_PACK_DAYS.has(Number(date.slice(8, 10)));
}

/** CanchaCoins do bônus diário: 20 por dia logado que não é dia de pacote. */
export function loginCoins(days: readonly IsoDate[]): number {
  return days.reduce((total, day) => (day >= LOGIN_LAUNCH_DATE && !isLoginPackDay(day) ? total + LOGIN_DAY_COINS : total), 0);
}

function daysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

function isoDay(month: string, day: number): IsoDate {
  return `${month}-${String(day).padStart(2, "0")}`;
}

/** Meta de um período: cheia se o jogador começou antes dele; senão, dias restantes − folga, nunca abaixo de 1 (`login_goal`). */
function periodGoal(fullGoal: number, grace: number, firstDay: number, lastDay: number, startDay: number): number | null {
  if (startDay > lastDay) return null;
  if (startDay <= firstDay) return fullGoal;
  return Math.min(fullGoal, Math.max(1, lastDay - startDay + 1 - grace));
}

export type LoginCellState = "done" | "missed" | "today" | "future" | "before";

export type LoginCell = { day: number; date: IsoDate; state: LoginCellState; reward: "coins" | "pack" };

export type LoginWeek = {
  cells: LoginCell[];
  /** `null` nos dias 29 a 31 (não formam semana) ou numa semana antes do começo do jogador. */
  goal: number | null;
  logged: number;
  isWon: boolean;
  /** A semana acabou sem bater a meta. */
  isLost: boolean;
};

export type LoginCalendar = {
  month: string;
  monthName: string;
  today: IsoDate;
  weeks: LoginWeek[];
  monthGoal: number | null;
  monthLogged: number;
  isMonthWon: boolean;
  /** Já recolheu hoje. */
  isTodayDone: boolean;
  todayReward: "coins" | "pack";
};

/** Monta o calendário do mês de `today` a partir dos dias logados e do dia em que o jogador começou (lançamento ou entrada). */
export function buildLoginCalendar(days: readonly IsoDate[], startDate: IsoDate, today: IsoDate): LoginCalendar {
  const month = today.slice(0, 7);
  const logged = new Set(days.filter((day) => day.startsWith(month)));
  const total = daysInMonth(month);
  const todayNumber = Number(today.slice(8, 10));
  const startNumber = startDate.startsWith(month) ? Number(startDate.slice(8, 10)) : startDate < month ? 1 : total + 1;

  const cellFor = (day: number): LoginCell => {
    const date = isoDay(month, day);
    const reward = isLoginPackDay(date) ? "pack" : "coins";
    let state: LoginCellState;
    if (day < startNumber) state = "before";
    else if (logged.has(date)) state = day === todayNumber ? "today" : "done";
    else if (day === todayNumber) state = "today";
    else state = day < todayNumber ? "missed" : "future";
    return { day, date, state, reward };
  };

  const weeks: LoginWeek[] = [];
  for (let week = 0; week * 7 < total; week += 1) {
    const firstDay = week * 7 + 1;
    const lastDay = Math.min(firstDay + 6, total);
    const cells = Array.from({ length: lastDay - firstDay + 1 }, (_, index) => cellFor(firstDay + index));
    const isWeek = week < WEEK_COUNT;
    const goal = isWeek ? periodGoal(LOGIN_WEEK_GOAL, LOGIN_WEEK_GRACE, firstDay, lastDay, startNumber) : null;
    const loggedCount = cells.filter((cell) => logged.has(cell.date)).length;
    const isWon = goal !== null && loggedCount >= goal;
    const daysLeft = cells.filter((cell) => cell.state === "future" || (cell.state === "today" && !logged.has(cell.date))).length;
    weeks.push({ cells, goal, logged: loggedCount, isWon, isLost: goal !== null && !isWon && loggedCount + daysLeft < goal });
  }

  const monthGoal = periodGoal(LOGIN_MONTH_GOAL, LOGIN_MONTH_GRACE, 1, total, startNumber);
  const monthLogged = logged.size;
  return {
    month,
    monthName: MONTH_NAMES[Number(month.slice(5, 7)) - 1] ?? month,
    today,
    weeks,
    monthGoal,
    monthLogged,
    isMonthWon: monthGoal !== null && monthLogged >= monthGoal,
    isTodayDone: logged.has(today),
    todayReward: isLoginPackDay(today) ? "pack" : "coins",
  };
}
