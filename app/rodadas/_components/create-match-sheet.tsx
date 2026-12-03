"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { MatchFormat } from "@/lib/match-format";
import type { DraftMember } from "../_data-access/get-rounds-overview";
import { NewMatchForm } from "./new-match-form";

type CreateMatchSheetProps = {
  members: DraftMember[];
  today: string;
  playWeekday: number | null;
  format: MatchFormat;
};

/**
 * "Criar rodada" (só organizador): um botão que abre o formulário num painel de quase tela cheia. Até 2026-12-01 o formulário
 * ficava aberto no topo de Rodadas o tempo todo (pedido do dono do app: "em vez de ter esse card aberto com todos os atletas,
 * um botão criar rodada que abre um modal"). Ao criar, o formulário segue para a página da rodada, como antes.
 */
export function CreateMatchSheet({ members, today, playWeekday, format }: CreateMatchSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button type="button" size="lg" className="h-12 w-full gap-2 text-base" onClick={() => setIsOpen(true)}>
        <PlusIcon aria-hidden className="size-5" />
        Criar rodada
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[94dvh] w-full max-w-2xl gap-0 overflow-y-auto rounded-t-2xl data-[side=bottom]:h-[94dvh]"
          // Sem foco automático na data: no iPhone ele abriria o seletor de data assim que o painel sobe.
          onOpenAutoFocus={(event) => event.preventDefault()}>
          <SheetHeader className="pt-6">
            <SheetTitle className="font-display text-2xl font-extrabold uppercase">Nova rodada</SheetTitle>
            <SheetDescription>Marque quem confirmou no WhatsApp e sorteie o time Branco e o time Preto pelo OVR.</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <NewMatchForm members={members} today={today} playWeekday={playWeekday} format={format} bare />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
