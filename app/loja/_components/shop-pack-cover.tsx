import Image from "next/image";
import { PackCover } from "@/components/pack-cover";
import type { PackTier } from "@/lib/packs";
import { cn } from "@/lib/utils";

/** Meses com a capa exportada em imagem (`scripts/cartas/capas-pacote.mjs`, em `public/pacotes/`). */
const COVER_IMAGE_MONTHS = new Set(["2026-12"]);

/**
 * Capa do pacote na Loja. Desde 2026-12-03 é uma imagem pronta: a capa desenhada em CSS (recorte, degradês e listras finas)
 * aparecia rasgada em alguns Androids. Mês sem imagem exportada cai na capa em código.
 */
export function ShopPackCover({ tier, month, className, priority = false }: { tier: PackTier; month: string; className?: string; priority?: boolean }) {
  if (!COVER_IMAGE_MONTHS.has(month)) return <PackCover tier={tier} month={month} className={className} />;
  return (
    <Image
      src={`/pacotes/${month}-${tier}.webp`}
      alt=""
      width={560}
      height={854}
      unoptimized
      priority={priority}
      className={cn("aspect-[560/854] h-auto shrink-0", className)}
    />
  );
}
