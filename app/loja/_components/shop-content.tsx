import type { ReactNode } from "react";
import type { ShopSale } from "@/lib/shop-sale";
import { formatShortDate } from "@/lib/format-date";

type ShopContentProps = {
  /** Promoção valendo hoje (faixa no topo). */
  sale: ShopSale | null;
  /** Os pacotes à venda. */
  children?: ReactNode;
};

/** Faixa da promoção (ex.: Black Friday), no topo da Loja. */
function SaleBanner({ sale }: { sale: ShopSale }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-black px-4 py-3 ring-1 ring-amber-300/40">
      <div className="min-w-0">
        <p className="font-display text-2xl leading-none font-extrabold tracking-wide text-white uppercase">{sale.label}</p>
        <p className="text-xs text-amber-200/80">Só até {formatShortDate(sale.end)} · nos pacotes</p>
      </div>
      <span className="shrink-0 rounded-md bg-amber-300 px-2.5 py-1 font-display text-2xl font-extrabold text-black">
        -{sale.percent}%
      </span>
    </div>
  );
}

/**
 * Corpo da Loja: a faixa da promoção e os pacotes. Até 2026-12-01 também vendia cartas avulsas (personalização premium e cartas
 * de evento); o dono do app tirou ("não faz mais sentido, manter só os pacotinhos"), e quem comprou continua usando.
 */
export function ShopContent({ sale, children }: ShopContentProps) {
  return (
    <>
      {sale && <SaleBanner sale={sale} />}
      {children}
    </>
  );
}
