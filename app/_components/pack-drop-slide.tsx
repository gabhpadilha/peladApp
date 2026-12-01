import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { ShowcaseCard } from "@/components/showcase-card";
import { formatShortDate } from "@/lib/format-date";
import { getCardSkin, type CardSkinKey } from "@/types/card-skin";
import { getSkinRarity, type PackRarity } from "@/lib/packs";
import { cn } from "@/lib/utils";

/**
 * Lançamento de skins nos pacotes, no estilo dos eventos do FIFA (pedido do dono do app em 2026-11-12): o 1º slide da Home enquanto
 * o lançamento vale. Mês novo = entrada nova em `PACK_DROPS` (as skins precisam estar no `pack_sets` daquele mês).
 * Sem `filter` nem `mix-blend-mode` (iPhone): o brilho e a chuva são degradês.
 */
type PackDrop = {
  /** `AAAA-MM`: o slide só aparece nesse mês. */
  month: string;
  /** Último dia em que as skins saem (`AAAA-MM-DD`). */
  until: string;
  eventLabel: string;
  title: [string, string];
  subtitle: string;
  /** Carta do meio, maior. */
  hero: CardSkinKey;
  heroRarity: string;
  /** Cartas dos lados (a 1ª à esquerda, a 2ª à direita) e a fileira de baixo (3 cartas, cada uma com a etiqueta da sua raridade). */
  sides: [CardSkinKey, CardSkinKey];
  /** Propaganda: só as cartas mais chamativas do evento (lendárias e épicas), nunca as comuns (pedido do dono do app em 2026-12-01). */
  row: readonly CardSkinKey[];
  /** Leque do slide da Loja enquanto o lançamento vale (esquerda, meio, direita): também as mais chamativas. */
  shopFan: [CardSkinKey, CardSkinKey, CardSkinKey];
  /** Texto do slide da Loja enquanto o lançamento vale. */
  shopText: string;
  /** Tons do evento: fundo, brilho atrás da carta do meio e cor do destaque. */
  look: { from: string; to: string; glow: string; accent: string };
};

const PACK_DROPS: readonly PackDrop[] = [
  {
    month: "2026-11",
    until: "2026-11-30",
    eventLabel: "Evento Toró · Pacotes",
    title: ["Novas skins", "nos pacotes"],
    subtitle: "Lendária Maré-Rei e 3 épicas novas",
    hero: "marerei",
    heroRarity: "Lendária",
    sides: ["diluvio", "granizo"],
    row: ["granizo", "ciclone", "enxurrada"],
    shopFan: ["diluvio", "marerei", "granizo"],
    shopText: "A Maré-Rei e as épicas do Toró saem nos pacotes da Loja. As cartas premium continuam liberando por nível.",
    look: { from: "#04141a", to: "#02070c", glow: "rgba(63,224,176,.35)", accent: "#f2cf6b" },
  },
  {
    // Evento Destino (2026-12-01): as 3 lendárias no destaque e, embaixo, as épicas mais chamativas (antes uma de cada raridade, com a
    // Forja comum; o dono pediu só as mais atrativas na propaganda).
    month: "2026-12",
    until: "2026-12-31",
    eventLabel: "Evento Destino · Pacotes",
    title: ["Chegou o", "Destino"],
    subtitle: "3 lendárias e 8 épicas nos pacotes de dezembro",
    hero: "destino",
    heroRarity: "Lendária",
    sides: ["tormenta", "embuste"],
    row: ["rajada", "labareda", "cartada"],
    shopFan: ["rajada", "tormenta", "cartada"],
    shopText: "As 3 lendárias e as 8 épicas do Destino saem nos pacotes da Loja. As cartas premium continuam liberando por nível.",
    look: { from: "#06150f", to: "#020806", glow: "rgba(62,224,160,.35)", accent: "#4ee0a6" },
  },
];

export type { PackDrop };

export function getPackDrop(today: string): PackDrop | null {
  return PACK_DROPS.find((drop) => today.startsWith(drop.month) && today <= drop.until) ?? null;
}

const RARITY_BADGE: Record<PackRarity, { label: string; tone: BadgeTone }> = {
  comum: { label: "Comum", tone: "common" },
  rara: { label: "Rara", tone: "rare" },
  epica: { label: "Épica", tone: "epic" },
  lendaria: { label: "Lendária", tone: "legend" },
};

type BadgeTone = "new" | "legend" | "epic" | "rare" | "common";

function Badge({ children, tone }: { children: string; tone: BadgeTone }) {
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-[0.625rem] leading-none font-extrabold tracking-[0.18em] uppercase",
        tone === "new" && "bg-primary text-primary-foreground",
        tone === "legend" && "bg-amber-300 text-black",
        tone === "epic" && "bg-violet-400 text-black",
        tone === "rare" && "bg-sky-400 text-black",
        tone === "common" && "bg-zinc-300 text-black",
      )}
    >
      {children}
    </span>
  );
}

export function PackDropSlide({ drop }: { drop: PackDrop }) {
  const { look } = drop;
  return (
    <article
      className="relative flex w-full flex-col gap-4 overflow-hidden rounded-xl border border-white/10 p-4"
      style={{ background: `linear-gradient(160deg, ${look.from}, ${look.to})` }}
    >
      {/* Chuva em diagonal e faixas do lançamento (só degradês). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(105deg,transparent_0_14px,rgb(255_255_255/0.035)_14px_15px)]" />
      <div aria-hidden className="pointer-events-none absolute -top-10 -left-16 h-40 w-[140%] -rotate-12 bg-linear-to-r from-transparent via-white/[0.06] to-transparent" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[38%] h-72"
        style={{ background: `radial-gradient(45% 50% at 50% 50%, ${look.glow}, transparent 70%)` }}
      />

      <header className="relative flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge tone="new">Novo</Badge>
          <p className="text-xs font-medium tracking-wide uppercase" style={{ color: look.accent }}>{drop.eventLabel}</p>
        </div>
        {/* Título numa linha só: o slide mais alto estica todos os outros do carrossel. */}
        <h2 className="font-display text-4xl leading-none font-extrabold uppercase">
          {drop.title[0]} <span style={{ color: look.accent }}>{drop.title[1]}</span>
        </h2>
        <p className="text-sm text-white/75">{drop.subtitle}</p>
        <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">Só até {formatShortDate(drop.until)}</p>
      </header>

      {/* Destaque: a lendária no meio, maior, com as vizinhas inclinadas atrás. */}
      <div className="relative mx-auto grid w-full max-w-[18rem] grid-cols-[0.8fr_1.6fr_0.8fr] items-center">
        <div className="translate-x-[30%] translate-y-[4%] -rotate-8 opacity-85">
          <ShowcaseCard skin={drop.sides[0]} />
        </div>
        <div className="relative z-10 flex flex-col items-center gap-1.5">
          <ShowcaseCard skin={drop.hero} />
          <div className="flex items-center gap-1.5">
            <span className="font-display text-xl leading-none font-extrabold uppercase">{getCardSkin(drop.hero).name}</span>
            <Badge tone="legend">{drop.heroRarity}</Badge>
          </div>
        </div>
        <div className="-translate-x-[30%] translate-y-[4%] rotate-8 opacity-85">
          <ShowcaseCard skin={drop.sides[1]} />
        </div>
      </div>

      <ul className="relative grid grid-cols-3 gap-2">
        {drop.row.map((skin) => {
          const rarity = RARITY_BADGE[getSkinRarity(skin) ?? "epica"];
          return (
            <li key={skin} className="flex min-w-0 flex-col items-center gap-1 rounded-lg border border-white/10 bg-black/35 px-1 py-1.5">
              <div className="w-12"><ShowcaseCard skin={skin} /></div>
              <span className="max-w-full truncate font-display text-sm leading-none font-bold uppercase">{getCardSkin(skin).name}</span>
              <Badge tone={rarity.tone}>{rarity.label}</Badge>
            </li>
          );
        })}
      </ul>

      <Link
        href="/loja"
        className="relative inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Abrir pacotes
        <ArrowRightIcon aria-hidden className="size-4" />
      </Link>
    </article>
  );
}
