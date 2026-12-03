"use client";

import { useState } from "react";
import { CheckIcon, CoinsIcon, XIcon } from "lucide-react";
import { PackCover } from "@/components/pack-cover";
import { PackOpener } from "@/components/pack-opener";
import { AnyPackCover, SpecialPackCover } from "@/components/special-pack-cover";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LOGIN_DAY_COINS, LOGIN_DAY_PACK_TIER, LOGIN_WEEK_PACK_TIER, type LoginCalendar, type LoginCell, type LoginWeek } from "@/lib/daily-login";
import { getPackName, type MyPack } from "@/lib/packs";
import { cn } from "@/lib/utils";

const CELL_STATE_LABELS: Record<LoginCell["state"], string> = {
  done: "recolhido",
  missed: "perdido",
  today: "hoje",
  future: "ainda vem",
  before: "antes do seu início",
};

function DayCell({ cell, month }: { cell: LoginCell; month: string }) {
  const isPack = cell.reward === "pack";
  return (
    <li
      aria-label={`Dia ${cell.day}: ${isPack ? "Pacote Pelada" : `${LOGIN_DAY_COINS} CC`}, ${CELL_STATE_LABELS[cell.state]}`}
      className={cn(
        "relative flex aspect-square flex-col items-center justify-between rounded-md border p-0.5",
        cell.state === "done" && "border-primary/30 bg-primary/10",
        cell.state === "missed" && "border-border bg-muted/30",
        cell.state === "today" && "border-primary bg-primary/20 ring-2 ring-primary",
        cell.state === "future" && "border-border bg-card",
        cell.state === "before" && "border-transparent bg-muted/20 opacity-40",
      )}
    >
      <span className="self-start pl-0.5 font-display text-xs leading-none font-bold text-muted-foreground tabular-nums">{cell.day}</span>
      {cell.state !== "missed" &&
        (isPack ? <PackCover tier={LOGIN_DAY_PACK_TIER} month={month} className="w-[42%]" /> : <CoinsIcon aria-hidden className="size-3.5 text-amber-300" />)}
      <span className="h-0.5" />
      {cell.state === "done" && (
        <span className="absolute inset-0 flex items-center justify-center rounded-md bg-background/55">
          <CheckIcon aria-hidden className="size-5 text-primary" strokeWidth={3} />
        </span>
      )}
      {cell.state === "missed" && (
        <span className="absolute inset-0 flex items-center justify-center">
          <XIcon aria-hidden className="size-4 text-muted-foreground" strokeWidth={3} />
        </span>
      )}
    </li>
  );
}

function WeekPrize({ week, month }: { week: LoginWeek; month: string }) {
  if (week.goal === null) return <li aria-hidden />;
  return (
    <li
      aria-label={`Semana: Pacote Destaque com ${week.goal} dias. ${week.isWon ? "Ganhou" : `${week.logged} de ${week.goal}`}`}
      className={cn(
        "flex aspect-square flex-col items-center justify-center gap-0.5 rounded-md border p-0.5",
        week.isWon ? "border-lime-300/50 bg-lime-300/10" : week.isLost ? "border-border opacity-50" : "border-dashed border-lime-300/40",
      )}
    >
      <PackCover tier={LOGIN_WEEK_PACK_TIER} month={month} className="w-[44%]" />
      <span className="text-xs leading-none font-semibold text-lime-200 tabular-nums">
        {week.isWon ? <CheckIcon aria-hidden className="size-3.5" strokeWidth={3} /> : `${week.logged}/${week.goal}`}
      </span>
    </li>
  );
}

/** O calendário do mês (7 colunas + a da semana) e a barra do Pacote do Mês. */
export function LoginCalendarView({ calendar, month }: { calendar: LoginCalendar; month: string }) {
  const monthPercent = calendar.monthGoal ? Math.min(100, (calendar.monthLogged / calendar.monthGoal) * 100) : 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_minmax(0,1.1fr)] gap-1 text-xs text-muted-foreground">
          <span className="col-span-7">Dias do mês</span>
          <span className="text-center font-semibold text-lime-200">Semana</span>
        </div>
        {calendar.weeks.map((week) => (
          <ol key={week.cells[0]?.day} className="grid grid-cols-[repeat(7,minmax(0,1fr))_minmax(0,1.1fr)] gap-1">
            {week.cells.map((cell) => (
              <DayCell key={cell.day} cell={cell} month={month} />
            ))}
            {Array.from({ length: 7 - week.cells.length }, (_, index) => (
              <li key={`empty-${index}`} aria-hidden />
            ))}
            <WeekPrize week={week} month={month} />
          </ol>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><CoinsIcon aria-hidden className="size-3.5 text-amber-300" />{LOGIN_DAY_COINS} CC por dia</span>
        <span className="inline-flex items-center gap-1"><PackCover tier={LOGIN_DAY_PACK_TIER} month={month} className="w-3" />Pacote Pelada</span>
        <span className="inline-flex items-center gap-1"><PackCover tier={LOGIN_WEEK_PACK_TIER} month={month} className="w-3" />Destaque na semana</span>
      </div>
      {calendar.monthGoal !== null && (
        <div className="flex items-center gap-3 rounded-xl border border-fuchsia-300/30 bg-fuchsia-300/5 p-3">
          <SpecialPackCover kind="mes" className="w-11" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-display text-lg leading-none font-bold">Pacote do Mês</p>
              <p className="font-display text-lg leading-none font-bold tabular-nums">
                {calendar.isMonthWon ? "Ganhou" : <>{calendar.monthLogged}<span className="text-muted-foreground">/{calendar.monthGoal}</span></>}
              </p>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-fuchsia-300" style={{ width: `${monthPercent}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">5 skins com {calendar.monthGoal} dias no mês. Faltou um dia? Segue de onde parou.</p>
          </div>
        </div>
      )}
    </div>
  );
}

type DailyLoginDialogProps = {
  calendar: LoginCalendar;
  /** Pacotes do bônus que saíram hoje (dia de pacote, semana, mês); vazio só olhando o calendário. */
  todayPacks: readonly MyPack[];
  /** `claimed` = acabou de recolher o dia; `view` = aberto pela Loja. */
  mode: "claimed" | "view";
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Aviso do bônus diário (prévia aprovada pelo dono do app em 2026-12-03): prêmio de hoje, calendário e Pacote do Mês. */
export function DailyLoginDialog({ calendar, todayPacks, mode, open, onOpenChange }: DailyLoginDialogProps) {
  const [opening, setOpening] = useState<readonly MyPack[] | null>(null);
  const dayNumber = Number(calendar.today.slice(8, 10));
  const title = mode === "claimed" ? `Dia ${dayNumber} recolhido!` : "Bônus diário";
  // Só os ainda lacrados vão para o "Abrir agora" (abertos em outro aparelho continuam na lista do que ganhou hoje).
  const sealed = todayPacks.filter((pack) => pack.openedAt === null);

  function handleOpenPacks() {
    onOpenChange(false);
    setOpening(sealed);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-4" onOpenAutoFocus={(event) => event.preventDefault()}>
          <DialogHeader className="gap-1 text-left">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">Bônus diário · {calendar.monthName}</p>
            <DialogTitle className="font-display text-2xl leading-tight font-extrabold uppercase">{title}</DialogTitle>
            <DialogDescription className="sr-only">Calendário de prêmios por entrar no app todos os dias.</DialogDescription>
          </DialogHeader>

          {mode === "claimed" && (
            <ul className="flex flex-col gap-2">
              {calendar.todayReward === "coins" && (
                <li className="flex items-center gap-3 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3">
                  <CoinsIcon aria-hidden className="size-8 text-amber-300" />
                  <div>
                    <p className="font-display text-2xl leading-none font-bold text-amber-200">+{LOGIN_DAY_COINS} CC</p>
                    <p className="text-sm text-muted-foreground">Prêmio de hoje · já está no seu saldo</p>
                  </div>
                </li>
              )}
              {todayPacks.map((pack) => (
                <li key={pack.id} className="flex items-center gap-3 rounded-xl border border-lime-300/30 bg-lime-300/10 p-3">
                  <AnyPackCover pack={pack} className="w-11" />
                  <div>
                    <p className="font-display text-xl leading-none font-bold">{getPackName(pack)}</p>
                    <p className="text-sm text-muted-foreground">{pack.openedAt ? "Já aberto" : packReason(pack)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <LoginCalendarView calendar={calendar} month={calendar.month} />

          <DialogFooter>
            {mode === "claimed" && sealed.length > 0 ? (
              <>
                <Button variant="ghost" size="lg" className="h-11 text-base" onClick={() => onOpenChange(false)}>
                  Guardar
                </Button>
                <Button size="lg" className="h-11 text-base" onClick={handleOpenPacks}>
                  {sealed.length > 1 ? `Abrir agora (${sealed.length})` : "Abrir agora"}
                </Button>
              </>
            ) : (
              <Button size="lg" className="h-11 text-base" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {opening && <PackOpener packs={opening} onClose={() => setOpening(null)} />}
    </>
  );
}

function packReason(pack: MyPack): string {
  switch (pack.source) {
    case "login_week":
      return "Prêmio da semana · 6 dias logados";
    case "login_month":
      return "Prêmio do mês · 5 skins";
    case "garra":
      return "Garra cheia · uma lendária garantida";
    default:
      return "Prêmio de hoje · vai para Meus pacotes";
  }
}
