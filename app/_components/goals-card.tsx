import Link from "next/link";
import { ChevronRightIcon, TargetIcon } from "lucide-react";
import type { MyGoals } from "@/app/objetivos/_data-access/get-goals";
import { GOAL_LEVEL_NAMES } from "@/lib/goals";
import { cn } from "@/lib/utils";

/**
 * Objetivos do mês dentro do cartão "Minha carta" da Home, embaixo de Desempenho e Coleção (pedido do dono do app em 2026-12-01:
 * "é uma coisa particular do jogador" e "fica muito escondido, o pessoal abre a Home e nem sabe que tem objetivo"). Uma linha em
 * destaque que leva a `/objetivos`: 3 bolinhas (cheia = cumprido, contorno = escolhido, apagada = vaga livre) e uma frase curta
 * que muda com a situação (escolher, quantos cumpriu, pacote para abrir). Só aparece em pelada com pacotes ligados.
 */
export function GoalsCard({ goals }: { goals: MyGoals }) {
  const done = goals.slots.filter((slot) => slot.chosen?.completedAt).length;
  const chosen = goals.slots.filter((slot) => slot.chosen).length;
  const daysLeft = goals.month.daysLeft;
  const days = daysLeft <= 0 ? "termina hoje" : `${daysLeft} ${daysLeft === 1 ? "dia" : "dias"}`;
  const hasPacks = goals.unopenedPacks > 0;

  let detail: string;
  if (hasPacks) detail = goals.unopenedPacks === 1 ? "1 pacote ganho para abrir" : `${goals.unopenedPacks} pacotes ganhos para abrir`;
  else if (chosen === 0) detail = "Escolha 3 e ganhe até 3 pacotes";
  else detail = `${done} de 3 cumpridos · ${days}`;

  return (
    <Link
      href="/objetivos"
      className="flex min-h-14 items-center gap-3 rounded-lg border border-primary/40 bg-primary/5 px-3 transition-colors hover:bg-primary/10 active:bg-primary/10"
    >
      <TargetIcon aria-hidden className="size-5 shrink-0 text-primary" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold">Objetivos do mês</span>
        <span className={cn("truncate text-xs", hasPacks ? "font-medium text-amber-300" : "text-muted-foreground")}>{detail}</span>
      </span>
      <span role="img" aria-label={`${done} de 3 cumpridos, ${chosen} escolhidos`} className="flex shrink-0 gap-1">
        {goals.slots.map((slot) => (
          <span
            key={slot.level}
            title={GOAL_LEVEL_NAMES[slot.level]}
            className={cn(
              "size-2 rounded-full",
              slot.chosen?.completedAt ? "bg-primary" : slot.chosen ? "border border-primary" : "bg-muted-foreground/40",
            )}
          />
        ))}
      </span>
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
