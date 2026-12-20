import { CalendarCheckIcon } from "lucide-react";
import { ARCADE_MAX_COINS_PER_DAY } from "@/lib/arcade";

/** Objetivo da semana do Arcade: jogar em 5 dias dá um pacote com uma épica garantida. */
export function WeekGoal({ days, goal, coinsToday }: { days: number; goal: number; coinsToday: number }) {
  const done = Math.min(days, goal);
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
      <CalendarCheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
      <div className="flex-1 text-sm">
        <p className="font-semibold">Objetivo da semana</p>
        <p className="text-muted-foreground">
          {done >= goal
            ? "Feito! O pacote com uma épica garantida está na Loja → Meus pacotes."
            : `Jogue uma run que vale em ${goal} dias da semana · ${done} de ${goal}. Prêmio: pacote com uma épica garantida.`}
        </p>
        <div className="mt-2 h-2 w-full rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={done}>
          <div className="h-2 rounded-full bg-primary" style={{ width: `${(done / goal) * 100}%` }} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Moedas de hoje no Arcade: <b className="text-foreground tabular-nums">{coinsToday}</b> de {ARCADE_MAX_COINS_PER_DAY} CC
        </p>
      </div>
    </div>
  );
}
