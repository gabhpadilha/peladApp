import Link from "next/link";
import { ArrowRightIcon, CoinsIcon, FlameIcon, PlayIcon } from "lucide-react";
import { DailyLoginGuideVisual, MarketGuideVisual, PacksGuideVisual, RarityGuideVisual, GoalsGuideVisual } from "@/app/_components/news-guide";
import { PackCover } from "@/components/pack-cover";
import { SpecialPackCover } from "@/components/special-pack-cover";
import { GARRA_POINTS } from "@/lib/garra";
import { PatchVideoButton } from "@/components/patch-video-modal";
import { ShowcaseCard } from "@/components/showcase-card";
import { PACK_RARITY_NAMES, PACK_SHOP_TIERS, type PackRarity } from "@/lib/packs";
import type { PatchMonth, PatchSection } from "@/lib/patch-notes";
import { cn } from "@/lib/utils";
import type { AwardKind } from "@/types/award";
import { getCardSkin, type CardSkinKey } from "@/types/card-skin";

/** Os cinco prêmios com o visual do Toró (tema `temporal`); só aparecem no mês de novembro. */
const AWARDS: readonly [AwardKind, string][] = [
  ["craque", "Melhor Jogador"],
  ["gol", "Destaques"],
  ["jogador_do_mes", "Time do Mês"],
  ["campeao_do_mes", "Campeão do Mês"],
  ["bola_murcha", "Bola Murcha"],
];

type SkinSet = readonly { rarity: PackRarity; skins: readonly [CardSkinKey, string][] }[];

/** As 12 skins do conjunto de novembro, por raridade (o mesmo que está em `pack_sets`). */
const SET_2026_11: SkinSet = [
  { rarity: "lendaria", skins: [["diluvio", "Dilúvio"]] },
  { rarity: "epica", skins: [["relampago", "Relâmpago"], ["nuvem", "Nuvem"], ["lenda", "Lenda do Trovão"]] },
  { rarity: "rara", skins: [["aguaceiro", "Aguaceiro"], ["chuvavioleta", "Violeta"], ["chuvaesmeralda", "Esmeralda"], ["chuvarubi", "Rubi"]] },
  { rarity: "comum", skins: [["nublado", "Nublado"], ["neblina", "Neblina"], ["cerracao", "Cerração"], ["crepusculo", "Crepúsculo"]] },
];

/** O conjunto de dezembro (Destino), o mesmo do banco: 3 lendárias, 8 épicas, 6 raras e 6 comuns. */
const SET_2026_12: SkinSet = [
  { rarity: "lendaria", skins: (["tormenta", "destino", "embuste"] as const).map((key) => [key, getCardSkin(key).name]) },
  { rarity: "epica", skins: (["rajada", "pedreira", "cartada", "ima", "miragem", "elastico", "labareda", "garra"] as const).map((key) => [key, getCardSkin(key).name]) },
  { rarity: "rara", skins: (["runas", "runasgelo", "runasfogo", "runasouro", "runasarcanas", "runasprata"] as const).map((key) => [key, getCardSkin(key).name]) },
  { rarity: "comum", skins: (["forja", "geada", "brasa", "ferro", "bronze", "sombra"] as const).map((key) => [key, getCardSkin(key).name]) },
];

const SETS: Record<string, SkinSet> = { "2026-11": SET_2026_11, "2026-12": SET_2026_12 };

const RARITY_TEXT: Record<PackRarity, string> = { comum: "text-zinc-300", rara: "text-sky-300", epica: "text-violet-300", lendaria: "text-amber-300" };

function Visual({ section, month }: { section: PatchSection; month: PatchMonth }) {
  switch (section.visual) {
    case "premios":
      return (
        <ul className="grid w-full grid-cols-3 gap-3 sm:grid-cols-5">
          {AWARDS.map(([kind, label]) => (
            <li key={kind} className="flex flex-col items-center gap-1.5 text-center">
              <ShowcaseCard award={{ kind, theme: "temporal" }} />
              <span className="font-display text-sm leading-tight font-bold uppercase">{label}</span>
            </li>
          ))}
        </ul>
      );
    case "skins":
      return (
        <div className="flex w-full flex-col gap-3">
          {(SETS[month.key] ?? []).map((group) => (
            <div key={group.rarity} className="flex flex-col gap-1.5">
              <p className={cn("font-display text-sm font-bold tracking-[0.2em] uppercase", RARITY_TEXT[group.rarity])}>{PACK_RARITY_NAMES[group.rarity]}</p>
              <ul className="grid grid-cols-4 gap-2.5">
                {group.skins.map(([skin, name]) => (
                  <li key={skin} className="flex flex-col items-center gap-1 text-center">
                    <ShowcaseCard skin={skin} />
                    <span className="text-[0.6875rem] leading-tight text-muted-foreground">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    case "pacotes":
      return <PacksGuideVisual month={month.key} />;
    case "raridade":
      return <RarityGuideVisual />;
    case "mercado":
      return <MarketGuideVisual />;
    case "objetivos":
      return <GoalsGuideVisual month={month.key} />;
    case "bonus":
      return <DailyLoginGuideVisual month={month.key} />;
    case "garra":
      return (
        <div className="flex w-full flex-col items-center gap-3 sm:max-w-md">
          <ul className="flex items-end justify-center gap-4">
            {PACK_SHOP_TIERS.map((tier) => (
              <li key={tier} className="flex flex-col items-center gap-1">
                <PackCover tier={tier} month={month.key} className="w-10" />
                <span className="font-display text-base leading-none font-bold text-orange-300">+{GARRA_POINTS[tier]}</span>
              </li>
            ))}
          </ul>
          <div className="flex w-full items-center gap-3">
            <FlameIcon aria-hidden className="size-6 shrink-0 text-orange-400" />
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-orange-500 to-amber-300" />
            </div>
            <SpecialPackCover kind="lendario" className="w-12" />
          </div>
        </div>
      );
    case "moedas":
      return (
        <p className="flex items-center gap-4 font-display leading-none font-extrabold tabular-nums">
          <span className="text-5xl text-muted-foreground line-through decoration-destructive decoration-4">20</span>
          <span className="flex items-baseline gap-1.5 text-6xl text-amber-200">
            <CoinsIcon aria-hidden className="size-10 self-center text-amber-300" />
            40<span className="text-2xl text-amber-200/70">CC</span>
          </span>
        </p>
      );
    case "lista":
      return (
        <ul className="flex w-full flex-col gap-2">
          {section.items?.map(([title, text]) => (
            <li key={title} className="flex items-start gap-3 rounded-lg border p-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
              <span className="flex flex-col">
                <span className="font-display text-lg leading-tight font-bold uppercase">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      );
  }
}

/** Um mês de patch notes: capa com o vídeo, o resumo e as seções (cada uma com a arte e o atalho para a tela). */
export function PatchMonthView({ month, isLatest }: { month: PatchMonth; isLatest: boolean }) {
  return (
    <section aria-labelledby={`patch-${month.key}`} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">{isLatest ? "Último mês" : "Mês anterior"} · {month.event}</p>
        <h2 id={`patch-${month.key}`} className="font-display text-4xl leading-none font-extrabold uppercase">{month.title}</h2>
        <p className="text-sm text-muted-foreground">Versões {month.versions}</p>
      </div>

      <PatchVideoButton
        src={month.video.src}
        poster={month.video.poster}
        title={month.title}
        className="group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border bg-card p-3 text-left transition-colors hover:bg-card/70"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={month.video.poster} alt="" className="h-28 w-16 shrink-0 rounded-md object-cover" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-display text-xl leading-tight font-bold uppercase">Assistir ao vídeo</span>
          <span className="text-sm text-muted-foreground">Tudo o que mudou no mês, em {month.video.duration}.</span>
        </span>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <PlayIcon aria-hidden className="size-5 translate-x-px fill-current" />
        </span>
      </PatchVideoButton>

      <p className="text-base text-muted-foreground">{month.summary}</p>
      <ul className="flex flex-wrap gap-1.5">
        {month.highlights.map((item) => (
          <li key={item} className="rounded-full border px-2.5 py-1 text-xs">{item}</li>
        ))}
      </ul>

      <ol className="flex flex-col gap-4">
        {month.sections.map((section, index) => (
          <li key={section.title} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <div className="flex flex-col gap-1">
              <p className="font-display text-sm tracking-[0.25em] text-primary">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="font-display text-2xl leading-tight font-bold uppercase">{section.title}</h3>
              <p className="text-sm text-muted-foreground">{section.text}</p>
            </div>
            <div className="flex justify-center">
              <Visual section={section} month={month} />
            </div>
            {section.href && section.cta && (
              <Link href={section.href} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-muted text-base font-medium transition-colors hover:bg-muted/70">
                {section.cta}
                <ArrowRightIcon aria-hidden className="size-4" />
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
