"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PackContents } from "@/components/pack-contents";
import { PackStage } from "@/components/pack-stage";
import { Button } from "@/components/ui/button";
import { FlameIcon } from "lucide-react";
import { openPack, refreshAfterPack, type GarraGain } from "@/app/loja/_actions/open-pack";
import { GARRA_GOAL } from "@/lib/garra";
import { PACK_TIER_NAMES, monthlyPrizeLabel, type MyPack, type OpenedPack } from "@/lib/packs";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

type Step =
  | { status: "opening" }
  | { status: "error"; message: string }
  | { status: "revealed"; pack: OpenedPack; garra: GarraGain | null }
  /** Pacote de várias skins (prêmio do mês, Pacote do Mês, Pacote Lendário, Craque e Destaque da Loja): depois da animação da mais rara, "O que veio no pacote". */
  | { status: "contents"; pack: OpenedPack; garra: GarraGain | null };

type OpenerPack = Pick<MyPack, "id" | "round" | "odds" | "tier" | "month"> & Partial<Pick<MyPack, "source" | "place">>;

/** Linha de cima da tela "O que veio no pacote". */
function contentsSubtitle(pack: OpenerPack): string {
  if (pack.source === "login_month") return "Bônus diário · Pacote do Mês";
  if (pack.source === "garra") return "Garra cheia · Pacote Lendário";
  if (pack.source === "shop") return `Comprado na Loja · ${PACK_TIER_NAMES[pack.tier]}`;
  return `Prêmio do mês · ${monthlyPrizeLabel(pack.place ?? null, pack.month)}`;
}

/** "+5 de Garra" com a barra, depois da skin (bônus diário e Garra, 2026-12-03). */
function GarraGainLine({ garra }: { garra: GarraGain }) {
  if (garra.points === 0) return null;
  const isFull = garra.legendaryPack !== null;
  const current = isFull ? GARRA_GOAL : garra.after % GARRA_GOAL;
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5 rounded-xl border border-orange-400/30 bg-black/60 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-1 font-display text-xl leading-none font-extrabold text-orange-300">
          <FlameIcon aria-hidden className="size-5" /> +{garra.points} de Garra
        </span>
        <span className="font-display text-base leading-none font-bold text-white tabular-nums">{current}/{GARRA_GOAL}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300" style={{ width: `${(current / GARRA_GOAL) * 100}%` }} />
      </div>
      {isFull && <p className="text-sm font-semibold text-amber-300">Garra cheia! Você ganhou o Pacote Lendário.</p>}
    </div>
  );
}

/**
 * Abre os pacotes em sequência em tela cheia: cada abertura chama o banco (que revela a skin sorteada no fechamento) e toca a animação.
 * Com movimento reduzido, mostra só o resultado. Fechar atualiza a página (saldo, ponto da Loja e coleção).
 */
export function PackOpener({ packs, onClose }: { packs: readonly OpenerPack[]; onClose: () => void }) {
  const router = useRouter();
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const [index, setIndex] = useState(0);
  // Pacote Lendário que saiu no meio da sequência (Garra cheia): entra no fim da fila.
  const [extraPacks, setExtraPacks] = useState<readonly OpenerPack[]>([]);
  const queue = extraPacks.length > 0 ? [...packs, ...extraPacks] : packs;
  const [step, setStep] = useState<Step>({ status: "opening" });
  const [isFooterReady, setIsFooterReady] = useState(false);
  const requested = useRef<string | null>(null);
  const current = queue[index];

  // Abre o pacote atual assim que ele vira o da vez (uma vez por pacote).
  useEffect(() => {
    if (!current || requested.current === current.id) return;
    requested.current = current.id;
    let isStale = false;
    void openPack(current.id).then((result) => {
      if (isStale) return;
      setStep(result.success ? { status: "revealed", pack: result.pack, garra: result.garra } : { status: "error", message: result.message });
      const legendary = result.success ? result.garra?.legendaryPack : null;
      if (legendary) setExtraPacks((value) => (value.some((pack) => pack.id === legendary.id) ? value : [...value, legendary]));
      if (result.success && "vibrate" in navigator) navigator.vibrate?.(result.pack.rarity === "lendaria" ? [30, 40, 90] : 25);
    });
    return () => {
      isStale = true;
      // Efeito refeito (Strict Mode): libera para pedir de novo.
      if (requested.current === current.id) requested.current = null;
    };
  }, [current]);

  // Os botões só aparecem quando a skin e os textos estão na tela (o palco avisa; na hora, com movimento reduzido).
  const handleReady = useCallback(() => setIsFooterReady(true), []);

  function handleNext() {
    setIsFooterReady(false);
    setStep({ status: "opening" });
    setIndex((value) => value + 1);
  }

  function handleClose() {
    // Atualiza a página só agora (a action de abrir não faz isso, para não travar nem remontar a animação).
    void refreshAfterPack().catch(() => router.refresh());
    onClose();
  }

  const remaining = queue.length - index - 1;
  const items = step.status === "revealed" || step.status === "contents" ? step.pack.items : null;
  const next = queue[index + 1];
  const continueLabel = next?.source === "garra" ? "Abrir o Pacote Lendário" : remaining > 0 ? `Abrir o próximo (${remaining})` : "Fechar";
  const garra = step.status === "revealed" ? step.garra : null;
  const handleContinue = remaining > 0 ? handleNext : handleClose;
  // Pacote da Loja com garantia: a chance por skin não é a chance do pacote, então não aparece.
  const isGuaranteedShopPack = current?.source === "shop" && items !== null;
  const oddsPercent = !isGuaranteedShopPack && step.status === "revealed" && current ? (current.odds[step.pack.rarity] ?? null) : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Abrindo pacote" className="fixed inset-0 z-50 bg-black">
      {step.status === "revealed" && current && (
        <PackStage
          key={current.id}
          rarity={step.pack.rarity}
          tier={current.tier}
          month={current.month}
          skin={step.pack.skin}
          round={current.source === "monthly" ? null : current.round}
          oddsPercent={oddsPercent}
          isDuplicate={step.pack.wasDuplicate}
          reduced={reduced}
          onReady={handleReady}
        />
      )}
      {step.status === "opening" && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-white/70">Abrindo o pacote…</div>
      )}
      {step.status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center text-white">
          <p className="max-w-xs text-base">{step.message}</p>
          <Button variant="outline" size="lg" onClick={handleClose}>Voltar</Button>
        </div>
      )}
      {step.status === "contents" && current && items && (
        <div className="absolute inset-0 overflow-y-auto">
          <PackContents
            items={items}
            subtitle={contentsSubtitle(current)}
            continueLabel={continueLabel}
            onContinue={handleContinue}
            onLeave={handleClose}
          />
        </div>
      )}
      {step.status === "revealed" && isFooterReady && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-black/80 to-transparent px-4 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-in fade-in">
          {garra && <GarraGainLine garra={garra} />}
          {items ? (
            <Button size="lg" className="h-12 w-full max-w-xs text-base" onClick={() => setStep({ status: "contents", pack: step.pack, garra: step.garra })}>
              Ver o que veio no pacote ({items.length})
            </Button>
          ) : (
            <Button size="lg" className="h-12 w-full max-w-xs text-base" onClick={handleContinue}>
              {continueLabel}
            </Button>
          )}
          <Link href="/eu#minhas-cartas" onClick={handleClose} className="flex h-11 items-center text-sm text-white/70 underline-offset-4 hover:underline">
            Ver em Minhas skins
          </Link>
        </div>
      )}
    </div>
  );
}
