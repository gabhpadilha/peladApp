"use client";

import { useState } from "react";
import { Badge } from "@/components/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatShortDate } from "@/lib/format-date";
import { AWARD_LABELS, formatAwardResult, type Award } from "@/types/award";

/**
 * A insígnia pequena que, tocada, abre grande num painel (2026-12-05): onde ela não pode crescer na tela (resumo e palco
 * dos destaques), o toque mostra o ícone e a rodada legíveis, com o prêmio e o resultado. O mesmo painel da Coleção.
 */
export function BadgeDetailButton({ award, className }: { award: Award; className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const title = AWARD_LABELS[award.kind].title;
  return (
    <>
      <button
        type="button"
        aria-label={`Ver a insígnia: ${title}, rodada ${award.round}`}
        onClick={() => setIsOpen(true)}
        className={className}
      >
        <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} className="w-full" />
      </button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="bottom" className="mx-auto w-full max-w-md gap-0 rounded-t-2xl">
          <SheetHeader className="items-center gap-1.5 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
            <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} isLayered className="mx-auto mb-2 w-40" />
            <SheetTitle className="font-display text-2xl leading-none font-extrabold uppercase">{title}</SheetTitle>
            <SheetDescription className="tabular-nums">
              {award.card.nickname} · Rodada {award.round} · {formatShortDate(award.date)} · {formatAwardResult(award)}
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </>
  );
}
