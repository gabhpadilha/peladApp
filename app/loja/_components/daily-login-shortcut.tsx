"use client";

import { useState } from "react";
import { GiftIcon } from "lucide-react";
import { DailyLoginDialog } from "@/components/daily-login-dialog";
import type { LoginCalendar } from "@/lib/daily-login";

/** Atalho "Bônus diário · Ver calendário" na Loja: reabre o calendário do mês. */
export function DailyLoginShortcut({ calendar }: { calendar: LoginCalendar }) {
  const [isOpen, setIsOpen] = useState(false);
  const monthText = calendar.monthGoal === null
    ? `${calendar.monthLogged} dias no mês`
    : calendar.isMonthWon
      ? "Pacote do Mês garantido"
      : `${calendar.monthLogged}/${calendar.monthGoal} no mês`;
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-left"
      >
        <span className="flex items-center gap-2">
          <GiftIcon aria-hidden className="size-5 text-primary" />
          <span className="flex flex-col">
            <span className="font-semibold">Bônus diário</span>
            <span className="text-xs text-muted-foreground">
              {calendar.isTodayDone ? "Hoje recolhido" : "Entre todo dia"} · {monthText}
            </span>
          </span>
        </span>
        <span className="text-sm text-primary">Ver calendário</span>
      </button>
      <DailyLoginDialog calendar={calendar} todayPacks={[]} mode="view" open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
