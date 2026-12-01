import { Trophy } from "lucide-react";
import { AWARD_ICONS } from "@/components/award-icons";
import { CanchaCard } from "@/components/cancha-card";
import { PackCover } from "@/components/pack-cover";
import { ShowcaseCard } from "@/components/showcase-card";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import { cn } from "@/lib/utils";
import type { AwardKind } from "@/types/award";
import type { CardSkinKey } from "@/types/card-skin";
import type { Player } from "@/types/player";
import { BigMark, Body, Eyebrow, Gap, Hi, Pill, Slide, Title } from "../_components/slide-kit";
import type { MarketingPost } from "./types";

/*
 * O primeiro carrossel do Instagram (postado em 28-29/11/2026, original em
 * `docs/marca/posts/2026-11-primeiro-carrossel/`), refeito no kit como teste dos templates,
 * já com as correções da revisão: nomes dos prêmios iguais aos das cartas, "NÍVEL" com
 * acento (sai da própria carta), entrelinha com folga para o til e o preço sem "a partir de".
 * Nomes e números inventados; o OVR bate com as estatísticas (média das 2 maiores).
 */

/** O jogador de exemplo do app é de linha; o tipo `Player` separa linha e goleiro. */
const BASE = SAMPLE_PLAYER as Extract<Player, { role: "outfield" }>;

/** Jogador de exemplo: ATA 85, CRI 81, DEF 63 → OVR 83. */
const YOU: Player = {
  ...BASE,
  nickname: "Seu apelido",
  fullName: "Cancha Club",
  ovr: 83,
  level: 10,
  attributes: { vel: 86, chu: 84, pas: 82, dri: 80, def: 64, fis: 62 },
};

/** Tico: 89 / 85 / 65 → 87. */
const TICO: Player = { ...BASE, id: "tico", nickname: "Tico", fullName: "Tico Santos", ovr: 87, attributes: { vel: 90, chu: 88, pas: 86, dri: 84, def: 66, fis: 64 } };
/** Beto: 79 / 78 / 64 → 79. */
const BETO: Player = { ...BASE, id: "beto", nickname: "Beto", fullName: "Beto Lima", ovr: 79, attributes: { vel: 80, chu: 78, pas: 79, dri: 77, def: 65, fis: 63 } };
/** Guga: 85 / 77 / 61 → 81. */
const GUGA: Player = { ...BASE, id: "guga", nickname: "Guga", fullName: "Guga Rocha", ovr: 81, attributes: { vel: 86, chu: 84, pas: 78, dri: 76, def: 62, fis: 60 } };

function ChatBubble({ side, children }: { side: "left" | "right"; children: string }) {
  return (
    <div className={cn("flex w-full", side === "right" ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "rounded-[38px] px-[44px] py-[24px] text-[38px] text-[#a8b3ab]",
          side === "right" ? "bg-[#1d2622]" : "bg-[#131b17]",
        )}
      >
        {children}
      </p>
    </div>
  );
}

/** Largura da barra por nota (Tailwind não monta classe a partir de conta). */
const BAR_WIDTHS: Record<number, string> = { 5: "w-1/2", 6: "w-[60%]", 7: "w-[70%]", 8: "w-[80%]", 9: "w-[90%]", 10: "w-full" };

function RatingBar({ label, value }: { label: string; value: 5 | 6 | 7 | 8 | 9 | 10 }) {
  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex items-baseline justify-between">
        <span className="text-[40px] font-medium">{label}</span>
        <span className="font-display text-[64px] leading-none font-extrabold text-primary tabular-nums">{value}</span>
      </div>
      <div className="h-[26px] rounded-full bg-[#1d2622]">
        <div className={cn("h-full rounded-full bg-primary", BAR_WIDTHS[value])} />
      </div>
    </div>
  );
}

function AwardColumn({ kind, label, player }: { kind: AwardKind; label: string; player: Player }) {
  const Icon = AWARD_ICONS[kind];
  return (
    <div className="flex w-[300px] flex-col items-center gap-[26px]">
      <CanchaCard noPhoto="silhouette" player={player} award={{ kind, theme: "temporal", round: 12 }} photoSizes="300px" className="w-full" />
      <Icon className="size-[52px] text-primary" strokeWidth={2} />
      <span className="text-[38px] leading-tight font-semibold">{label}</span>
    </div>
  );
}

const RARITY_ROW: { skin: CardSkinKey; label: string; color: string }[] = [
  { skin: "nublado", label: "Comum", color: "text-[#d4d8d5]" },
  { skin: "aguaceiro", label: "Rara", color: "text-sky-400" },
  { skin: "granizo", label: "Épica", color: "text-violet-400" },
  { skin: "marerei", label: "Lendária", color: "text-amber-400" },
];

function RankRow({ place, name, points, isYou = false }: { place: number; name: string; points: number; isYou?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-[90px] items-center gap-[40px] rounded-[40px] border-2 px-[48px]",
        isYou ? "border-primary/70 bg-[#1b2a13]" : "border-white/10 bg-[#111916]",
      )}
    >
      <span className="w-[40px] font-display text-[60px] font-extrabold text-[#9ca89e]">{place}</span>
      {place === 1 ? <Trophy className="size-[48px] text-amber-400" strokeWidth={2} /> : null}
      <span className="text-[44px] font-medium">{name}</span>
      <span className="ml-auto font-display text-[60px] font-extrabold tabular-nums">{points} pts</span>
    </div>
  );
}

export const primeiroCarrossel: MarketingPost = {
  slug: "2026-11-primeiro-carrossel",
  title: "Primeiro carrossel (refeito no kit)",
  format: "post",
  slides: [
    // 1 · Capa
    <Slide key="capa">
      <BigMark />
      <Gap size={80} />
      <Title>
        E se a sua pelada
        <br />
        virasse um <Hi>jogo</Hi>?
      </Title>
      <Gap size={48} />
      <Body className="text-[40px]">O fantasy da sua pelada</Body>
      <Gap size={80} />
      <Pill arrow>Arrasta para o lado</Pill>
    </Slide>,

    // 2 · O problema
    <Slide key="problema">
      <Eyebrow>Toda semana tem pelada</Eyebrow>
      <Gap size={24} />
      <Title>Quem jogou bem?</Title>
      <Gap size={64} />
      <div className="flex w-full flex-col gap-[28px]">
        <ChatBubble side="left">quem jogou bem ontem?</ChatBubble>
        <ChatBubble side="left">sei lá kkkk</ChatBubble>
        <ChatBubble side="right">e aquele golaço do Beto?</ChatBubble>
        <ChatBubble side="left">que golaço? 😂</ChatBubble>
      </div>
      <Gap size={64} />
      <Body className="text-[38px]">O jogo acaba e ninguém guarda nada. Até agora.</Body>
    </Slide>,

    // 3 · Sua carta
    <Slide key="carta">
      <Eyebrow>1 · Sua carta</Eyebrow>
      <Gap size={24} />
      <Title>
        Cada jogador
        <br />
        vira <Hi>carta</Hi>
      </Title>
      <Gap size={48} />
      <CanchaCard noPhoto="silhouette" player={YOU} photoSizes="440px" className="w-[440px]" />
      <Gap size={48} />
      <Body>O OVR sai das notas das últimas 5 rodadas. Jogou bem, sobe. Ataque, Criação e Defesa, rumo à patente Lenda.</Body>
    </Slide>,

    // 4 · A nota
    <Slide key="nota">
      <Eyebrow>2 · Depois do jogo</Eyebrow>
      <Gap size={24} />
      <Title>
        Os colegas
        <br />
        dão a <Hi>nota</Hi>
      </Title>
      <Gap size={64} />
      <div className="flex w-full flex-col gap-[38px] rounded-[44px] border-2 border-white/10 bg-[#111916] px-[64px] py-[52px] text-left">
        <span className="font-display text-[60px] leading-none font-extrabold uppercase">Beto</span>
        <RatingBar label="Ataque" value={8} />
        <RatingBar label="Criação" value={7} />
        <RatingBar label="Defesa" value={9} />
      </div>
      <Gap size={64} />
      <Body className="text-[36px]">Pelo celular, em 30 segundos. Ninguém vê quem deu qual nota.</Body>
    </Slide>,

    // 5 · Prêmios da rodada
    <Slide key="premios">
      <Eyebrow>3 · Toda rodada</Eyebrow>
      <Gap size={24} />
      <Title>
        Prêmios da <Hi>rodada</Hi>
      </Title>
      <Gap size={64} />
      <div className="flex w-full items-start justify-between">
        <AwardColumn kind="craque" label="Melhor Jogador" player={TICO} />
        <AwardColumn kind="gol" label="Gol da Rodada" player={BETO} />
        <AwardColumn kind="goleador" label="Goleador" player={GUGA} />
      </div>
      <Gap size={64} />
      <Body className="text-[36px]">Cartas de colecionador que ficam guardadas na sua coleção. E quem vai mal leva a Bola Murcha.</Body>
    </Slide>,

    // 6 · Pacotes de skins
    <Slide key="pacotes">
      <Eyebrow>4 · Jogou, ganhou</Eyebrow>
      <Gap size={24} />
      <Title>
        Pacotes de <Hi>skins</Hi>
      </Title>
      <Gap size={48} />
      <div className="flex w-full items-center justify-center gap-[56px]">
        <PackCover tier="A" month="2026-11" round={12} className="w-[230px]" />
        <span className="font-display text-[90px] font-extrabold text-primary">→</span>
        <CanchaCard noPhoto="silhouette" player={{ ...YOU, cardSkin: "marerei" }} photoSizes="340px" className="w-[340px]" />
      </div>
      <Gap size={48} />
      <div className="grid w-[840px] grid-cols-4 gap-[36px]">
        {RARITY_ROW.map((item) => (
          <div key={item.skin} className="flex flex-col items-center gap-[20px]">
            <ShowcaseCard skin={item.skin} />
            <span className={cn("text-[36px] font-semibold", item.color)}>{item.label}</span>
          </div>
        ))}
      </div>
    </Slide>,

    // 7 · Evento do mês
    <Slide key="evento">
      <Eyebrow>5 · Todo mês</Eyebrow>
      <Gap size={24} />
      <Title>
        Um evento <Hi>novo</Hi>
      </Title>
      <Gap size={64} />
      <div className="grid w-full grid-cols-3 items-start gap-[48px]">
        {[
          { month: "Outubro", name: "Halloween", card: <CanchaCard noPhoto="silhouette" player={TICO} award={{ kind: "craque", theme: "halloween", round: 3 }} photoSizes="300px" className="w-full" /> },
          { month: "Novembro", name: "Toró", card: <CanchaCard noPhoto="silhouette" player={{ ...YOU, cardSkin: "lenda" }} photoSizes="300px" className="w-full" /> },
          {
            month: "Dezembro",
            name: "Em breve",
            card: (
              <div className="flex aspect-[5/7] w-full items-center justify-center rounded-[9%/6.5%] border-[5px] border-dashed border-primary/50 bg-[#111916]">
                <span className="font-display text-[160px] font-extrabold text-primary">?</span>
              </div>
            ),
          },
        ].map((item) => (
          <div key={item.month} className="flex flex-col items-center gap-[30px]">
            {item.card}
            <div className="flex flex-col items-center gap-[10px]">
              <span className="text-[30px] font-semibold tracking-[0.12em] text-[#9ca89e] uppercase">{item.month}</span>
              <span className="font-display text-[60px] leading-none font-extrabold uppercase">{item.name}</span>
            </div>
          </div>
        ))}
      </div>
      <Gap size={64} />
      <Body className="text-[38px] text-[#f2f6f3]">
        Cartas e skins que só saem naquele mês.
        <br />
        <span className="font-semibold text-primary">Passou, não volta.</span>
      </Body>
    </Slide>,

    // 8 · Ranking do mês
    <Slide key="ranking">
      <Eyebrow>6 · Valendo pontos</Eyebrow>
      <Gap size={24} />
      <Title>
        Ranking do <Hi>mês</Hi>
      </Title>
      <Gap size={36} />
      <div className="flex w-full flex-col gap-[22px] rounded-[44px] border-2 border-white/10 bg-[#111916] px-[64px] py-[40px] text-left">
        <span className="text-[30px] font-semibold tracking-[0.14em] text-[#9ca89e] uppercase">Sua rodada</span>
        {[
          ["Nota da rodada", "78"],
          ["Melhor Jogador", "+40"],
          ["2 gols", "+20"],
        ].map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between">
            <span className="text-[42px]">{label}</span>
            <span className="font-display text-[60px] leading-none font-extrabold text-primary tabular-nums">{value}</span>
          </div>
        ))}
        <div className="h-[2px] bg-white/10" />
        <div className="flex items-baseline justify-between">
          <span className="font-display text-[60px] leading-none font-extrabold uppercase">Total</span>
          <span className="font-display text-[76px] leading-none font-extrabold tabular-nums">138 pts</span>
        </div>
      </div>
      <Gap size={24} />
      <Body className="text-[36px]">Somando as rodadas do mês:</Body>
      <Gap size={24} />
      <div className="flex w-full flex-col gap-[14px] text-left">
        <RankRow place={1} name="Tico" points={412} />
        <RankRow place={2} name="Seu apelido" points={398} isYou />
        <RankRow place={3} name="Beto" points={371} />
      </div>
    </Slide>,

    // 9 · Fechamento
    <Slide key="fechamento">
      <BigMark />
      <Gap size={80} />
      <Title size="lg">
        Sua pelada
        <br />
        vira <Hi>jogo</Hi>
      </Title>
      <Gap size={48} />
      <Body className="text-[38px]">Motivo para não faltar, para jogar sério e para zoar no grupo.</Body>
      <Gap size={64} />
      <span className="font-display text-[84px] leading-none font-extrabold text-primary">canchaclub.com.br</span>
      <Gap size={48} />
      <Pill>Link na bio</Pill>
      <Gap size={48} />
      <Body className="text-[30px]">R$ 59,90 por mês por pelada</Body>
    </Slide>,
  ],
};
