import { TierCoverImage } from "@/components/pack-cover-image";
import type { PackTier } from "@/lib/packs";

/**
 * Capa do pacote à venda na Loja. Desde 2026-12-03 é uma imagem pronta: a capa desenhada em CSS (recorte, degradês e listras finas)
 * aparecia rasgada em alguns Androids. Mês sem imagem exportada cai na capa em código (`PackCoverImage`).
 */
export function ShopPackCover({ tier, month, className, priority = false }: { tier: PackTier; month: string; className?: string; priority?: boolean }) {
  return <TierCoverImage tier={tier} month={month} className={className} priority={priority} />;
}
