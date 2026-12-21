import { CheckIcon, CoinsIcon, GiftIcon } from "lucide-react";
import { ARCADE_MAX_COINS_PER_DAY } from "@/lib/arcade";
import { cn } from "@/lib/utils";

/** Objetivo da semana do Arcade (jogar em 5 dias dá um pacote com uma épica garantida) e as moedas de hoje. */
export function WeekGoal({ days, goal, coinsToday }: { days: number; goal: number; coinsToday: number }) {
  const done = Math.min(days, goal);
  const isComplete = done >= goal;
  const coinsShare = Math.min(coinsToday / ARCADE_MAX_COINS_PER_DAY, 1);
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
            <GiftIcon aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">Objetivo da semana</h2>
            <p className="text-sm text-muted-foreground">
              {isComplete
                ? "Feito! O pacote com uma épica garantida está na Loja → Meus pacotes."
                : `Jogue uma run que vale em ${goal} dias da semana e ganhe um pacote com uma épica garantida.`}
            </p>
          </div>
        </div>
        <div
          className="grid grid-cols-5 gap-1.5"
          role="progressbar"
          aria-label="Dias jogados na semana"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={done}
        >
          {Array.from({ length: goal }, (_, index) => (
            <span
              key={index}
              className={cn(
                "grid h-8 place-items-center rounded-lg border text-xs font-semibold",
                index < done ? "border-primary/40 bg-primary text-primary-foreground" : "border-dashed text-muted-foreground",
              )}
            >
              {index < done ? <CheckIcon aria-hidden className="size-4" strokeWidth={3} /> : `${index + 1}º`}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          <b className="font-display text-sm text-foreground tabular-nums">{done}</b> de {goal} dias
        </p>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-100">
          <CoinsIcon aria-hidden className="size-4 text-amber-300" />
          Moedas de hoje no Arcade
        </div>
        <p className="font-display text-4xl leading-none font-extrabold text-amber-200 tabular-nums">
          {coinsToday}
          <span className="ml-1 text-lg font-bold text-amber-200/60">/ {ARCADE_MAX_COINS_PER_DAY} CC</span>
        </p>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-amber-300/15"
          role="progressbar"
          aria-label="Moedas de hoje"
          aria-valuemin={0}
          aria-valuemax={ARCADE_MAX_COINS_PER_DAY}
          aria-valuenow={coinsToday}
        >
          <div className="h-full origin-left rounded-full bg-amber-300" style={{ transform: `scaleX(${coinsShare})` }} />
        </div>
      </div>
    </section>
  );
}
