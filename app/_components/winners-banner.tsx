import Link from "next/link";
import { TrophyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WinnersAlert } from "../_data-access/get-home-data";

type WinnersBannerProps = {
  alert: WinnersAlert;
};

/**
 * "Confira os vencedores": aparece para cada jogador até ele abrir a revelação da rodada.
 * Visual de palco (a mesma cortina que abre a revelação), nunca de pacote: pacote é o de skin da Loja
 * (pedido do dono do app em 2026-12-04).
 */
export function WinnersBanner({ alert }: WinnersBannerProps) {
  return (
    <section
      aria-labelledby="winners-title"
      className="relative overflow-hidden rounded-2xl border border-amber-300/35 bg-[radial-gradient(circle_at_85%_30%,oklch(0.42_0.12_30/0.5),transparent_55%),linear-gradient(160deg,oklch(0.22_0.04_20),oklch(0.1_0.02_20))] p-4 motion-reduce:**:animate-none!"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-2/5 animate-[reveal-shine_3.6s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/10 to-transparent"
      />

      {/* O palco: cortina aberta, holofote balançando e o troféu no centro. */}
      <div aria-hidden className="absolute top-3 right-3 size-32 overflow-hidden rounded-xl border border-amber-300/30 bg-black">
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,oklch(0.35_0.06_80/0.7),transparent_65%)]" />
        <span className="curtain-beam absolute top-0 left-1/2 h-full w-24 -translate-x-1/2 bg-linear-to-b from-white/45 via-white/12 to-transparent [--r0:-6deg] [--r1:6deg] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)]" />
        <span className="curtain-panel absolute inset-y-0 left-0 w-[24%] rounded-br-[60%_20%] shadow-[6px_0_14px_rgba(0,0,0,0.6)]" />
        <span className="curtain-panel absolute inset-y-0 right-0 w-[24%] rounded-bl-[60%_20%] shadow-[-6px_0_14px_rgba(0,0,0,0.6)]" />
        <span className="curtain-panel absolute inset-x-0 top-0 h-4 rounded-b-[40%] shadow-[0_4px_10px_rgba(0,0,0,0.6)]" />
        <span className="absolute bottom-5 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full border-2 border-amber-300/80 bg-black/40 text-amber-300 shadow-[0_0_28px_rgba(252,211,77,0.45)]">
          <TrophyIcon className="size-7" />
        </span>
        <span className="absolute bottom-3 left-1/2 h-2 w-20 -translate-x-1/2 rounded-[50%] bg-amber-200/25 blur-[2px]" />
      </div>

      <div className="relative flex min-h-32 flex-col gap-1.5 pr-36">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-amber-200 uppercase">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative size-2 rounded-full bg-primary" />
          </span>
          Rodada {alert.round} fechada
        </p>
        <h2 id="winners-title" className="font-display text-4xl leading-[0.95] font-extrabold uppercase">
          Confira os vencedores
        </h2>
        <p className="text-sm text-white/85">Melhor Jogador, destaques e a zoeira da rodada. Veja quem levou cada prêmio.</p>
      </div>

      <Button asChild size="lg" className="relative mt-4 h-11 w-full text-base">
        <Link href={`/rodadas/${alert.matchId}/vencedores`}>
          <TrophyIcon aria-hidden className="size-5" />
          Revelar os vencedores
        </Link>
      </Button>
    </section>
  );
}
