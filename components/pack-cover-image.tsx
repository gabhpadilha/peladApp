import Image from "next/image";
import { PackCover } from "@/components/pack-cover";
import { SpecialPackCover } from "@/components/special-pack-cover";
import type { MyPack, PackTier } from "@/lib/packs";
import { cn } from "@/lib/utils";

/** Meses com as capas das faixas exportadas em imagem (`scripts/cartas/capas-pacote.mjs`, em `public/pacotes/`). */
const COVER_IMAGE_MONTHS = new Set(["2026-12"]);

/** Imagem pronta da capa, ou `null` quando o pacote ainda não tem capa exportada. */
function coverImageSrc(pack: Pick<MyPack, "tier" | "month" | "source">): string | null {
  if (pack.source === "garra") return "/pacotes/especial-lendario.webp";
  if (pack.source === "login_month") return "/pacotes/especial-mes.webp";
  return COVER_IMAGE_MONTHS.has(pack.month) ? `/pacotes/${pack.month}-${pack.tier}.webp` : null;
}

/**
 * Capa do pacote em imagem, para as telas paradas (Loja, Meus pacotes, Garra). O desenho em CSS (recorte serrilhado, degradês,
 * unidades de contêiner) aparecia rasgado em alguns Androids (2026-12-03 e 2026-12-08); imagem é o que o Android desenha com mais
 * segurança. Pacote sem imagem exportada cai na capa em código. A abertura do pacote segue com a capa em código (é animada).
 */
export function PackCoverImage({
  pack,
  className,
  priority = false,
}: {
  pack: Pick<MyPack, "tier" | "month" | "source">;
  className?: string;
  priority?: boolean;
}) {
  const src = coverImageSrc(pack);
  if (!src) {
    if (pack.source === "garra") return <SpecialPackCover kind="lendario" className={className} />;
    if (pack.source === "login_month") return <SpecialPackCover kind="mes" className={className} />;
    return <PackCover tier={pack.tier} month={pack.month} className={className} />;
  }
  return (
    <Image
      src={src}
      alt=""
      width={560}
      height={854}
      unoptimized
      priority={priority}
      className={cn("aspect-[560/854] h-auto shrink-0", className)}
    />
  );
}

/** Atalho para as capas das faixas à venda (Craque, Destaque, Pelada, Reserva) de um mês. */
export function TierCoverImage({ tier, month, className, priority }: { tier: PackTier; month: string; className?: string; priority?: boolean }) {
  return <PackCoverImage pack={{ tier, month, source: "shop" }} className={className} priority={priority} />;
}
