import { FlameIcon } from "lucide-react";
import { PackCover } from "@/components/pack-cover";
import { SpecialPackCover } from "@/components/special-pack-cover";
import { GARRA_POINTS, type GarraProgress } from "@/lib/garra";
import { PACK_SHOP_TIERS } from "@/lib/packs";

/** Barra de progresso da Garra (laranja, a cor da chama). */
export function GarraBar({ current, goal }: { current: number; goal: number }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={current} aria-label="Garra" className="h-3 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300 transition-[width] duration-700" style={{ width: `${(current / goal) * 100}%` }} />
    </div>
  );
}

/**
 * Cartão da Garra no topo da Loja (prévia aprovada pelo dono do app em 2026-12-03): quanto falta para o Pacote Lendário e quanto
 * cada pacote enche. `month` dá o padrão do evento às capas.
 */
export function GarraCard({ progress, month }: { progress: GarraProgress; month: string }) {
  const missing = progress.goal - progress.current;
  return (
    <section aria-labelledby="garra-title" className="flex flex-col gap-3 rounded-2xl border border-orange-400/30 bg-gradient-to-b from-orange-500/10 to-transparent p-4">
      <div className="flex items-center gap-3">
        <SpecialPackCover kind="lendario" className="w-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="garra-title" className="flex items-center gap-1.5 font-display text-2xl leading-none font-extrabold uppercase">
              <FlameIcon aria-hidden className="size-5 text-orange-400" /> Garra
            </h2>
            <p className="font-display text-2xl leading-none font-bold tabular-nums">
              {progress.current}
              <span className="text-base text-muted-foreground">/{progress.goal}</span>
            </p>
          </div>
          <GarraBar current={progress.current} goal={progress.goal} />
          <p className="text-sm">
            Faltam <strong>{missing}</strong> para o <strong className="text-amber-300">Pacote Lendário</strong>: 3 skins, uma lendária garantida.
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-4 gap-2 border-t border-border pt-3">
        {PACK_SHOP_TIERS.map((tier) => (
          <li key={tier} className="flex flex-col items-center gap-1">
            <PackCover tier={tier} month={month} className="w-9" />
            <span className="font-display text-base leading-none font-bold text-orange-300">+{GARRA_POINTS[tier]}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">Cada pacote aberto enche a barra. Ela nunca cai, e lendária por sorte não zera.</p>
    </section>
  );
}
