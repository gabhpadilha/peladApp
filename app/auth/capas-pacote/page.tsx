import { Suspense } from "react";
import { ChristmasPackCover } from "@/components/pack-cover-christmas";
import { SpecialPackCover } from "@/components/special-pack-cover";
import { PACK_SHOP_TIERS } from "@/lib/packs";

/**
 * Bancada de exportação das capas de pacote em imagem (`scripts/cartas/capas-pacote.mjs`). Rota pública e sem dados:
 * só desenha as 4 capas do mês pedido (`?mes=AAAA-MM`), uma por faixa, e as 2 especiais (Lendário e do Mês), no tamanho da exportação.
 */
export default function PackCoversPage({ searchParams }: PageProps<"/auth/capas-pacote">) {
  return (
    <Suspense>
      <PackCovers searchParams={searchParams} />
    </Suspense>
  );
}

async function PackCovers({ searchParams }: Pick<PageProps<"/auth/capas-pacote">, "searchParams">) {
  const { mes } = await searchParams;
  const month = typeof mes === "string" && /^\d{4}-\d{2}$/.test(mes) ? mes : "2026-12";
  return (
    <main className="flex flex-wrap gap-10 p-10">
      {PACK_SHOP_TIERS.map((tier) => (
        <div key={tier} data-tier={tier} className="w-[280px]">
          <ChristmasPackCover tier={tier} month={month} className="w-full" />
        </div>
      ))}
      {(["lendario", "mes"] as const).map((kind) => (
        <div key={kind} data-tier={`especial-${kind}`} className="w-[280px]">
          <SpecialPackCover kind={kind} className="w-full" />
        </div>
      ))}
    </main>
  );
}
