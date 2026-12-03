import { PackCover } from "@/components/pack-cover";
import type { MyPack } from "@/lib/packs";
import { cn } from "@/lib/utils";

type SpecialPackKind = "mes" | "lendario";

const SPECIAL_LOOKS: Record<SpecialPackKind, { title: string; subtitle: string; frame: string; background: string; text: string }> = {
  mes: {
    title: "Do Mês",
    subtitle: "5 skins",
    frame: "border-fuchsia-300/60",
    background: "bg-[radial-gradient(circle_at_50%_30%,#4a1d5c,#140a1a_70%)]",
    text: "text-fuchsia-300",
  },
  lendario: {
    title: "Lendário",
    subtitle: "3 skins · 1 lendária",
    frame: "border-amber-300/70",
    background: "bg-[radial-gradient(circle_at_50%_30%,#6b4a10,#1a1206_70%)]",
    text: "text-amber-300",
  },
};

/**
 * Capa PROVISÓRIA do Pacote do Mês (bônus diário) e do Pacote Lendário (Garra cheia), aprovada na prévia de 2026-12-03.
 * A arte final é do Estúdio de cartas; quando chegar, troque só este componente. Escala pela largura (unidades `cqw`).
 */
export function SpecialPackCover({ kind, className }: { kind: SpecialPackKind; className?: string }) {
  const look = SPECIAL_LOOKS[kind];
  return (
    <div aria-hidden className={cn("@container relative aspect-[21/32] shrink-0", className)}>
      <div
        className={cn(
          "absolute inset-0 flex flex-col items-center justify-center gap-[4cqw] rounded-[6cqw] border-[1.2cqw] text-center font-display",
          look.frame,
          look.background,
        )}
      >
        <span className="leading-none font-extrabold text-white @max-[60px]:hidden" style={{ fontSize: "7cqw", letterSpacing: "0.25em" }}>CANCHA CLUB</span>
        <span className={cn("leading-none font-extrabold uppercase", look.text)} style={{ fontSize: "15cqw" }}>{look.title}</span>
        <span className="font-sans leading-none font-semibold text-white/80 uppercase @max-[60px]:hidden" style={{ fontSize: "5.5cqw" }}>{look.subtitle}</span>
      </div>
    </div>
  );
}

/** A capa certa de qualquer pacote do jogador: as especiais pelo tipo, as outras pela faixa. */
export function AnyPackCover({ pack, className }: { pack: Pick<MyPack, "tier" | "month" | "source">; className?: string }) {
  if (pack.source === "garra") return <SpecialPackCover kind="lendario" className={className} />;
  if (pack.source === "login_month") return <SpecialPackCover kind="mes" className={className} />;
  return <PackCover tier={pack.tier} month={pack.month} className={className} />;
}
