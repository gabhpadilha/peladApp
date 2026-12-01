import { TargetIcon } from "lucide-react";
import type { MyGoals } from "@/app/objetivos/_data-access/get-goals";
import { MenuLink } from "@/components/menu-list";
import { GOAL_LEVEL_NAMES } from "@/lib/goals";
import { cn } from "@/lib/utils";

/**
 * Linha da Home com os objetivos do mês (3 vagas), na lista de atalhos; leva a `/objetivos`. Era um cartão com título, frase e
 * a lista dos 3 objetivos até 2026-12-01 (pedido do dono do app: "mais enxuto"): agora são 3 bolinhas (cheia = cumprido,
 * contorno = escolhido, apagada = vaga livre), os dias que faltam e, se houver, o pacote ganho para abrir. O detalhe fica na página.
 * Só aparece em pelada com pacotes ligados.
 */
export function GoalsCard({ goals }: { goals: MyGoals }) {
  const done = goals.slots.filter((slot) => slot.chosen?.completedAt).length;
  const chosen = goals.slots.filter((slot) => slot.chosen).length;
  const daysLeft = goals.month.daysLeft;
  return (
    <MenuLink
      href="/objetivos"
      icon={TargetIcon}
      label={`Objetivos de ${goals.month.name}`}
      aside={
        <>
          {goals.unopenedPacks > 0 ? (
            <span className="font-medium text-amber-300">
              {goals.unopenedPacks === 1 ? "1 pacote" : `${goals.unopenedPacks} pacotes`}
            </span>
          ) : (
            <span>{daysLeft <= 0 ? "termina hoje" : `${daysLeft} ${daysLeft === 1 ? "dia" : "dias"}`}</span>
          )}
          <span role="img" aria-label={`${done} de 3 cumpridos, ${chosen} escolhidos`} className="flex gap-1">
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
        </>
      }
    />
  );
}
