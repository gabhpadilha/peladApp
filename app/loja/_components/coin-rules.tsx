"use client";

import { useState } from "react";
import { ChevronRightIcon, CoinsIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

/**
 * "Como ganhar CanchaCoins" na Loja: uma linha que abre a tabela num painel de baixo. Era um quadro aberto no fim da Loja até
 * 2026-12-01 (pedido do dono do app: "dá para deixar ele fechado e a pessoa apertar em cima e abrir").
 */
export function CoinRules({ rules }: { rules: readonly { label: string; value: string }[] }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-13 items-center gap-3 rounded-xl border bg-card px-4 text-left transition-colors hover:bg-muted active:bg-muted"
      >
        <CoinsIcon aria-hidden className="size-5 shrink-0 text-amber-300" />
        <span className="min-w-0 flex-1 truncate text-base">Como ganhar CanchaCoins</span>
        <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[92dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-2xl">
          <SheetHeader className="items-center pt-6 text-center">
            <CoinsIcon aria-hidden className="size-7 text-amber-300" />
            <SheetTitle className="font-display text-2xl font-extrabold uppercase">Como ganhar CanchaCoins</SheetTitle>
            <SheetDescription>Vale para rodadas fechadas.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ul className="flex flex-col divide-y">
              {rules.map((rule) => (
                <li key={rule.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span>{rule.label}</span>
                  <span className="font-display text-base font-bold text-amber-200 tabular-nums">{rule.value}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">Comprou, é seu para sempre: dá para trocar de carta quando quiser.</p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
