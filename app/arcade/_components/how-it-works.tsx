import { CoinsIcon, TrendingUpIcon, type LucideIcon } from "lucide-react";
import { ARCADE_COIN_BANDS, ARCADE_LIVES, ARCADE_RUNS_PER_DAY } from "@/lib/arcade";
import { BallIcon } from "./run-card";

const RULES: { icon: LucideIcon | typeof BallIcon; title: string; text: string }[] = [
  { icon: BallIcon, title: `${ARCADE_LIVES} chances`, text: "Gol soma pontos. Errou, perde uma chance." },
  { icon: TrendingUpIcon, title: "Fica difícil", text: "O goleiro melhora a cada gol." },
  { icon: CoinsIcon, title: `${ARCADE_RUNS_PER_DAY} séries valendo`, text: "Por dia, de cada modo, pagam moedas." },
];

/** Regras da série em três blocos e quanto cada série valendo paga, pelas faixas de gols. */
export function HowItWorks() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-xl font-bold tracking-wide uppercase">Como funciona</h2>
      <ul className="grid grid-cols-3 gap-2">
        {RULES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex flex-col gap-1.5 rounded-xl border bg-card p-3">
            <Icon aria-hidden className="size-4 text-primary" />
            <span className="font-display text-base leading-tight font-bold uppercase">{title}</span>
            <span className="text-xs leading-snug text-muted-foreground">{text}</span>
          </li>
        ))}
      </ul>
      <details className="group rounded-xl border bg-card">
        <summary className="flex h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-medium select-none [&::-webkit-details-marker]:hidden">
          Moedas por série
          <span aria-hidden className="text-muted-foreground transition-transform duration-200 ease-out group-open:rotate-180">
            ▾
          </span>
        </summary>
        <ol className="px-3 pb-2">
          {ARCADE_COIN_BANDS.map((band) => (
            <li key={band.goals} className="flex h-9 items-center justify-between border-t text-sm">
              <span className="text-muted-foreground">{band.goals}</span>
              <span className="font-display text-base font-bold text-amber-200 tabular-nums">+{band.coins} CC</span>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
