import { AWARD_ICONS } from "@/components/award-icons";
import { CanchaCard } from "@/components/cancha-card";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import type { AwardKind } from "@/types/award";
import type { Player } from "@/types/player";
import { BigMark, Body, Eyebrow, Gap, Hi, Pill, Slide, Title } from "../_components/slide-kit";
import type { MarketingPost } from "./types";

/*
 * O clima de Natal no Cancha Club (dezembro de 2026), pilar "Novidades" do guia de marca.
 * O Natal é o clima do app, não um evento: o evento de dezembro é o Destino (decisão do dono do app em 2026-12-01).
 * Só o que está no app: os prêmios de dezembro na carta de Natal (a carta-base vermelha, com o medalhão de cada
 * prêmio) e a Bola Murcha de Natal. A mesa tática de Natal entra num post próprio quando o render do Blender ficar pronto.
 * Cuidado de texto: a carta-base vermelha continua depois de dezembro (decisão de 2026-11-09); não dizer "só em dezembro".
 * Nomes e números inventados; o OVR bate com as estatísticas (média das 2 maiores).
 */

const BASE = SAMPLE_PLAYER as Extract<Player, { role: "outfield" }>;

function outfield(id: string, nickname: string, fullName: string, ovr: number, a: [number, number, number, number, number, number]): Player {
  return { ...BASE, id, nickname, fullName, ovr, attributes: { vel: a[0], chu: a[1], pas: a[2], dri: a[3], def: a[4], fis: a[5] } };
}

// ATA, CRI, DEF → OVR (média das 2 maiores, arredondada).
const TICO = outfield("tico", "Tico", "Tico Santos", 87, [90, 88, 86, 84, 66, 64]); // 89 / 85 / 65 → 87
const BETO = outfield("beto", "Beto", "Beto Lima", 79, [80, 78, 79, 77, 65, 63]); // 79 / 78 / 64 → 79
const GUGA = outfield("guga", "Guga", "Guga Rocha", 81, [86, 84, 78, 76, 62, 60]); // 85 / 77 / 61 → 81
const DUDA = outfield("duda", "Duda", "Duda Alves", 80, [70, 68, 82, 80, 79, 77]); // 69 / 81 / 78 → 80
const RAFA = outfield("rafa", "Rafa", "Rafa Melo", 78, [64, 62, 74, 72, 84, 82]); // 63 / 73 / 83 → 78
const NENO = outfield("neno", "Neno", "Neno Dias", 62, [62, 60, 64, 60, 58, 56]); // 61 / 62 / 57 → 62
const LEO: Player = {
  ...BASE,
  id: "leo",
  nickname: "Léo",
  fullName: "Léo Costa",
  role: "goalkeeper",
  position: "GOL",
  ovr: 82,
  attributes: { ref: 86, ela: 84, pos: 80, sai: 78, rep: 74, pes: 70 }, // 85 / 79 / 72 → 82
} as Player;

function AwardCard({ kind, label, player, width = "w-[300px]" }: { kind: AwardKind; label: string; player: Player; width?: string }) {
  const Icon = AWARD_ICONS[kind];
  return (
    <div className={`flex ${width} flex-col items-center gap-[22px]`}>
      <CanchaCard noPhoto="empty" player={player} award={{ kind, theme: "natal", round: 14 }} photoSizes="300px" className="w-full" />
      <div className="flex items-center gap-[12px]">
        <Icon className="size-[40px] text-(--slide-accent)" strokeWidth={2} />
        <span className="text-[32px] leading-tight font-semibold whitespace-nowrap">{label}</span>
      </div>
    </div>
  );
}

export const natal: MarketingPost = {
  slug: "2026-12-natal",
  title: "Natal no Cancha Club (dezembro de 2026)",
  format: "post",
  slides: [
    // 1 · Capa
    <Slide key="capa" tone="natal">
      <Eyebrow>Dezembro no Cancha Club</Eyebrow>
      <Gap size={24} />
      <Title size="lg">
        O Natal <Hi>chegou</Hi>
      </Title>
      <Gap size={48} />
      <CanchaCard noPhoto="empty" player={TICO} award={{ kind: "craque", theme: "natal", round: 14 }} photoSizes="440px" className="w-[440px]" />
      <Gap size={48} />
      <Pill arrow>Arraste para o lado</Pill>
    </Slide>,

    // 2 · Prêmios da rodada
    <Slide key="rodada" tone="natal">
      <Eyebrow>1 · Prêmios da rodada</Eyebrow>
      <Gap size={24} />
      <Title>
        Uma carta, <Hi>vários prêmios</Hi>
      </Title>
      <Gap size={64} />
      <div className="flex w-full items-start justify-between">
        <AwardCard kind="craque" label="Melhor Jogador" player={TICO} />
        <AwardCard kind="gol" label="Gol da Rodada" player={BETO} />
        <AwardCard kind="goleador" label="Goleador" player={GUGA} />
      </div>
      <Gap size={64} />
      <Body className="text-[34px]">
        Os prêmios da rodada agora saem na carta de Natal. O medalhão indica o prêmio que cada jogador conquistou.
      </Body>
    </Slide>,

    // 3 · Os destaques
    <Slide key="destaques" tone="natal">
      <Eyebrow>2 · Os destaques</Eyebrow>
      <Gap size={24} />
      <Title>
        Quem se <Hi>destacou</Hi>
      </Title>
      <Gap size={48} />
      <div className="grid w-full grid-cols-4 gap-[24px]">
        <AwardCard kind="atacante" label="Atacante" player={GUGA} width="w-full" />
        <AwardCard kind="criativo" label="Criativo" player={DUDA} width="w-full" />
        <AwardCard kind="defensor" label="Defensor" player={RAFA} width="w-full" />
        <AwardCard kind="goleiro" label="Goleiro" player={LEO} width="w-full" />
      </div>
      <Gap size={64} />
      <Body className="text-[34px]">
        Melhor Atacante, Mais Criativo, Melhor Defensor e Melhor Goleiro saem das notas que os colegas dão na rodada.
      </Body>
    </Slide>,

    // 4 · Prêmios do mês
    <Slide key="mes" tone="natal">
      <Eyebrow>3 · Prêmios do mês</Eyebrow>
      <Gap size={24} />
      <Title>
        Os mais <Hi>raros</Hi>
      </Title>
      <Gap size={64} />
      <div className="flex w-full items-start justify-center gap-[80px]">
        <AwardCard kind="jogador_do_mes" label="Time do Mês" player={DUDA} width="w-[340px]" />
        <AwardCard kind="campeao_do_mes" label="Campeão do Mês" player={TICO} width="w-[340px]" />
      </div>
      <Gap size={64} />
      <Body className="text-[34px]">
        Os cinco primeiros do ranking de dezembro formam o Time do Mês, e o primeiro colocado recebe a carta de Campeão do Mês.
      </Body>
    </Slide>,

    // 5 · Bola Murcha
    <Slide key="bola-murcha" tone="natal">
      <Eyebrow>4 · E a zoeira continua</Eyebrow>
      <Gap size={24} />
      <Title>
        Bola Murcha <Hi>de Natal</Hi>
      </Title>
      <Gap size={48} />
      <CanchaCard noPhoto="empty" player={NENO} award={{ kind: "bola_murcha", theme: "natal", round: 14 }} photoSizes="420px" className="w-[420px]" />
      <Gap size={48} />
      <Body className="text-[34px]">A menor nota da rodada também recebe a sua carta, agora com o visual de Natal.</Body>
    </Slide>,

    // 6 · Fechamento (volta à cor da marca)
    <Slide key="fechamento">
      <BigMark />
      <Gap size={80} />
      <Title size="lg">
        Sua pelada
        <br />
        vira <Hi>jogo</Hi>
      </Title>
      <Gap size={48} />
      <Body className="text-[38px]">Cartas, notas, prêmios e ranking para a pelada de toda semana.</Body>
      <Gap size={64} />
      <span className="font-display text-[84px] leading-none font-extrabold text-primary">canchaclub.com.br</span>
      <Gap size={48} />
      <Pill>Link na bio</Pill>
      <Gap size={48} />
      <Body className="text-[30px]">Plano de R$ 59,90 por mês para a pelada inteira</Body>
    </Slide>,
  ],
};
