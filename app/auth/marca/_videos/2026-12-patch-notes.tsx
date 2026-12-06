"use client";

import { BellIcon, CoinsIcon, FlameIcon } from "lucide-react";
import { CardWithBadges } from "@/components/badge-arc";
import { BadgeTile } from "@/components/badge-tile";
import { BrandMark } from "@/components/brand-logo";
import { CanchaCard } from "@/components/cancha-card";
import { LoginCalendarView } from "@/components/daily-login-dialog";
import { PackCover } from "@/components/pack-cover";
import { ShowcaseCard } from "@/components/showcase-card";
import { SpecialPackCover } from "@/components/special-pack-cover";
import { AttributeSlider } from "@/app/avaliar/[matchId]/_components/attribute-slider";
import { buildLoginCalendar } from "@/lib/daily-login";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import type { CardBadge } from "@/types/award";
import type { Player } from "@/types/player";
import { getCardSkin, type CardSkinKey } from "@/types/card-skin";
import type { PackTier } from "@/lib/packs";
import { BigMark, Body, Eyebrow, Gap, Hi, Title } from "../_components/slide-kit";
import { Hide, PhoneScale, Reveal, Scene, Sequence, Tween, VideoStage } from "../_components/video-kit";

/*
 * Patch notes de dezembro de 2026 (versões 3.29 a 3.58), pilar "Novidades" do guia de marca. Roteiro aprovado pelo dono do app
 * em 2026-12-04: bônus diário, Garra, evento Destino, votação rápida, 40 CC por rodada, notificações e "também chegou".
 * Atualizado em 2026-12-06 (pedido do dono: "atualiza o vídeo de patch notes"): cena das insígnias (3.57 e 3.58) e
 * "Minhas skins" e a premiação nova no "também chegou".
 * Na cor da marca (patch notes é do app, não do evento), com neve caindo: o Natal é o clima do mês, não um evento.
 * Jogadores e números inventados.
 */

export const PATCH_2026_12_DURATION = 90;

const MONTH = "2026-12";

// Calendário de exemplo: dia 12, entrou todo dia menos o 6.
const SAMPLE_DAYS = Array.from({ length: 12 }, (_, index) => `2026-12-${String(index + 1).padStart(2, "0")}`).filter((day) => day !== "2026-12-06");
const SAMPLE_CALENDAR = buildLoginCalendar(SAMPLE_DAYS, "2026-12-01", "2026-12-12");

const LEGENDARIES: CardSkinKey[] = ["tormenta", "destino", "embuste"];
const EPICS: CardSkinKey[] = ["rajada", "pedreira", "cartada", "ima", "miragem", "elastico", "labareda", "garra"];

/** Neve de fundo: posições fixas (sorteio com semente), para o vídeo sair igual toda vez. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
const random = seeded(1225);
const FLAKES = Array.from({ length: 70 }, (_, index) => ({
  id: index,
  left: random() * 1080,
  size: 4 + random() * 9,
  fall: 9 + random() * 9,
  phase: random(),
  drift: (random() - 0.5) * 120,
  opacity: 0.25 + random() * 0.45,
}));

function Snow() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      {FLAKES.map((flake) => (
        <Tween
          key={flake.id}
          at={-flake.phase * flake.fall}
          dur={flake.fall}
          iterations={Infinity}
          easing="linear"
          keyframes={[
            { transform: "translate(0, -40px)" },
            { transform: `translate(${flake.drift}px, 1960px)` },
          ]}
          className="absolute top-0 left-0"
        >
          <span className="block rounded-full bg-white" style={{ marginLeft: flake.left, width: flake.size, height: flake.size, opacity: flake.opacity }} />
        </Tween>
      ))}
    </div>
  );
}

function Chip({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex w-[860px] items-center gap-[28px] rounded-[28px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[26px] text-left">
      <span className="size-[18px] shrink-0 rounded-full bg-(--slide-accent)" />
      <div className="flex flex-col gap-[6px]">
        <span className="font-display text-[46px] leading-none font-bold uppercase">{title}</span>
        <span className="text-[29px] leading-snug text-[#9ca89e]">{text}</span>
      </div>
    </div>
  );
}

function PackWithPoints({ tier, points }: { tier: PackTier; points: number }) {
  return (
    <div className="flex flex-col items-center gap-[14px]">
      <PackCover tier={tier} month={MONTH} className="w-[150px]" />
      <span className="font-display text-[54px] leading-none font-extrabold text-orange-300">+{points}</span>
    </div>
  );
}

const GARRA_STEPS = [
  { tier: "A", points: 5, from: 32, to: 37 },
  { tier: "B", points: 3, from: 37, to: 40 },
  { tier: "C", points: 2, from: 40, to: 42 },
  { tier: "A", points: 5, from: 42, to: 50 },
] as const;
const GARRA_STEP_START = 2.4;
const GARRA_STEP_GAP = 1.1;

function Notification({ title, text, time }: { title: string; text: string; time: string }) {
  return (
    <div className="flex w-[900px] items-start gap-[26px] rounded-[40px] bg-[#1d2420]/95 p-[30px] text-left shadow-[0_20px_60px_rgba(0,0,0,0.45)] ring-2 ring-white/10">
      <span className="flex size-[86px] shrink-0 items-center justify-center rounded-[22px] bg-[#0b130f] ring-2 ring-white/10">
        <BrandMark className="h-[52px] w-auto" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
        <div className="flex items-baseline justify-between text-[26px] text-[#9ca89e]">
          <span className="font-semibold tracking-wide uppercase">Cancha Club</span>
          <span>{time}</span>
        </div>
        <span className="text-[34px] leading-tight font-semibold">{title}</span>
        <span className="text-[29px] leading-snug text-[#c5cfc7]">{text}</span>
      </div>
    </div>
  );
}

// Jogador inventado para a cena das insígnias: OVR 82 batendo com as estatísticas (Ataque 84, Criação 80, Defesa 73).
const BADGE_PLAYER = {
  ...SAMPLE_PLAYER,
  id: "video-tavinho",
  nickname: "Tavinho",
  fullName: "Tavinho",
  position: "ALA",
  ovr: 82,
  level: 12,
  attributes: { vel: 86, chu: 82, pas: 81, dri: 79, def: 72, fis: 74 },
} as unknown as Player;
const badge = (id: string, kind: CardBadge["kind"]): CardBadge => ({ id, kind, theme: "natal", round: 14, date: "2026-12-10" });
const BADGES: CardBadge[] = [badge("b1", "atacante"), badge("b2", "craque"), badge("b3", "goleador")];

const ALSO_NEW: readonly (readonly [string, string])[] = [
  ["Loja nova", "Um pacote em destaque e somente pacotes à venda"],
  ["Minhas skins", "Busca e filtros para encontrar cada skin"],
  ["Premiação nova", "Os vencedores da rodada revelados num palco"],
  ["OVR no Placar", "Uma aba com o ranking de OVR, linha e goleiros"],
  ["Nova rodada", "Criada em uma única tela, mais rápido"],
  ["Clima de Natal", "Luzes e neve no app durante dezembro"],
];

const noop = () => undefined;

export function PatchNotes202612() {
  return (
    <VideoStage duration={PATCH_2026_12_DURATION} background={<Snow />}>
      {/* Abertura */}
      <Scene at={0} dur={4.5} hideLogo align="center">
        <Reveal at={0.1} from="pop" dur={0.8}>
          <BigMark />
        </Reveal>
        <Gap size={64} />
        <Reveal at={0.7}>
          <Eyebrow>Patch notes</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.9}>
          <Title size="lg">
            O que mudou em <Hi>dezembro</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={1.4} from="fade">
          <Body>Evento Destino · versões 3.29 a 3.58</Body>
        </Reveal>
      </Scene>

      {/* Em resumo */}
      <Scene at={4.5} dur={6.5}>
        <Reveal at={0.1}>
          <Eyebrow>Em resumo</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Todo dia rende <Hi>prêmio</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={0.6} from="fade">
          <Body>Entrar no app passou a valer CanchaCoins e pacotes, e cada pacote aberto aproxima uma lendária garantida.</Body>
        </Reveal>
        <Gap size={48} />
        <div className="flex flex-col gap-[22px]">
          {[
            ["Bônus diário", "CanchaCoins e pacotes por entrar no app"],
            ["Garra", "A barra que garante uma lendária"],
            ["Evento Destino", "As skins de dezembro nos pacotes"],
            ["Votação rápida", "Uma nota para cada colega"],
            ["Insígnias", "Os prêmios em cima da sua carta"],
          ].map(([title, text], index) => (
            <Reveal key={title} at={1.3 + index * 0.45} from="left">
              <Chip title={title} text={text} />
            </Reveal>
          ))}
        </div>
      </Scene>

      {/* 1 · Bônus diário */}
      <Scene at={11} dur={12}>
        <Reveal at={0.1}>
          <Eyebrow>1 · Bônus diário</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Entrou, <Hi>ganhou</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={0.7} from="up" dur={0.8}>
          <PhoneScale>
            <LoginCalendarView calendar={SAMPLE_CALENDAR} month={MONTH} />
          </PhoneScale>
        </Reveal>
        <Gap size={36} />
        <Sequence
          from="up"
          className="min-h-[130px] w-full"
          items={[
            { at: 1.8, text: "Todo dia: 20 CanchaCoins." },
            { at: 4.2, text: "Uma vez por semana: um Pacote Pelada." },
            { at: 6.4, text: "Seis dias na semana: um Pacote Destaque." },
            { at: 8.6, text: "Vinte e cinco dias no mês: o Pacote do Mês, com 5 skins." },
          ].map((line) => ({ at: line.at, content: <p className="font-display text-[54px] leading-[1.1] font-bold text-balance uppercase">{line.text}</p> }))}
        />
        <Gap size={24} />
        <Reveal at={9.6} from="fade">
          <Body className="text-[29px]">Perdeu um dia? O calendário continua; fica para trás apenas o prêmio daquele dia.</Body>
        </Reveal>
      </Scene>

      {/* 2 · Garra */}
      <Scene at={23} dur={10}>
        <Reveal at={0.1}>
          <Eyebrow>2 · Garra</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            A lendária <Hi>garantida</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={0.7} from="fade">
          <Body>Cada pacote aberto enche a barra. Quanto melhor o pacote, mais ela enche.</Body>
        </Reveal>
        <Gap size={64} />
        <Reveal at={1.2} className="w-[900px]">
          <div className="flex items-baseline justify-between">
            <span className="flex items-center gap-[14px] font-display text-[72px] leading-none font-extrabold uppercase">
              <FlameIcon aria-hidden className="size-[58px] text-orange-400" /> Garra
            </span>
            <span className="flex items-baseline font-display text-[72px] leading-none font-bold tabular-nums">
              <Sequence
                className="justify-items-end"
                items={[
                  { at: 0, content: <span>{GARRA_STEPS[0].from}</span> },
                  ...GARRA_STEPS.map((step, index) => ({
                    at: GARRA_STEP_START + (index + 0.45) * GARRA_STEP_GAP,
                    content: <span className={step.to === 50 ? "text-amber-300" : undefined}>{step.to}</span>,
                  })),
                ]}
              />
              <span className="text-[44px] text-[#9ca89e]">/50</span>
            </span>
          </div>
          <Gap size={24} />
          <div className="h-[30px] w-full overflow-hidden rounded-full bg-white/10">
            <Tween
              at={GARRA_STEP_START}
              dur={GARRA_STEPS.length * GARRA_STEP_GAP}
              easing="linear"
              keyframes={GARRA_STEPS.flatMap((step, index) => [
                { width: `${(step.from / 50) * 100}%`, offset: index / GARRA_STEPS.length },
                { width: `${(step.to / 50) * 100}%`, offset: Math.min(1, (index + 0.45) / GARRA_STEPS.length) },
              ])}
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300"
            />
          </div>
        </Reveal>
        <Gap size={64} />
        <div className="relative h-[620px] w-full">
          <div className="absolute inset-x-0 top-0 flex justify-center gap-[40px]">
            {GARRA_STEPS.map((step, index) => (
              <Reveal key={`p-${index}`} at={GARRA_STEP_START + index * GARRA_STEP_GAP} from="pop" dur={0.5}>
                <Hide at={GARRA_STEP_START + GARRA_STEPS.length * GARRA_STEP_GAP + 0.2}>
                  <PackWithPoints tier={step.tier} points={step.points} />
                </Hide>
              </Reveal>
            ))}
          </div>
          <Reveal at={GARRA_STEP_START + GARRA_STEPS.length * GARRA_STEP_GAP + 0.5} from="pop" dur={0.8} className="absolute inset-x-0 top-0 flex flex-col items-center">
            <div className="relative">
              <Tween
                at={GARRA_STEP_START + GARRA_STEPS.length * GARRA_STEP_GAP + 0.8}
                dur={1.6}
                iterations={Infinity}
                easing="ease-in-out"
                keyframes={[{ opacity: 0.35, transform: "scale(0.9)" }, { opacity: 0.8, transform: "scale(1.1)" }, { opacity: 0.35, transform: "scale(0.9)" }]}
                className="absolute -inset-[60px] rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.55),rgba(251,191,36,0)_70%)]"
              />
              <SpecialPackCover kind="lendario" className="relative w-[250px]" />
            </div>
            <Gap size={36} />
            <span className="font-display text-[64px] leading-none font-extrabold text-amber-300 uppercase">Pacote Lendário</span>
            <Gap size={16} />
            <Body>3 skins, uma delas lendária garantida. A barra nunca diminui, e uma lendária tirada por sorte não zera o progresso.</Body>
          </Reveal>
        </div>
      </Scene>

      {/* 3 · Evento Destino */}
      <Scene at={33} dur={13}>
        <Reveal at={0.1}>
          <Eyebrow>3 · Evento de dezembro</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Chegou o <Hi>Destino</Hi>
          </Title>
        </Reveal>
        <Gap size={48} />
        <div className="relative h-[1000px] w-full">
          <Hide at={6.2} className="absolute inset-0">
            <div className="grid grid-cols-3 items-start gap-[36px]">
              {LEGENDARIES.map((skin, index) => (
                <Reveal key={skin} at={0.8 + index * 0.6} from="pop" dur={0.7} className="flex flex-col items-center gap-[24px]">
                  <ShowcaseCard skin={skin} />
                  <span className="font-display text-[48px] leading-none font-extrabold uppercase">{getCardSkin(skin).name}</span>
                </Reveal>
              ))}
            </div>
            <Gap size={48} />
            <Reveal at={2.8} from="fade">
              <Eyebrow>3 lendárias</Eyebrow>
              <Gap size={16} />
              <Body>Molduras de ferro, runas gravadas e peças em 3D que ultrapassam a carta.</Body>
            </Reveal>
          </Hide>
          <div className="absolute inset-0 flex flex-col items-center">
            <div className="grid w-[900px] grid-cols-4 gap-x-[34px] gap-y-[28px]">
              {EPICS.map((skin, index) => (
                <Reveal key={skin} at={6.5 + index * 0.18} from="up" dur={0.5} className="flex flex-col items-center gap-[12px]">
                  <ShowcaseCard skin={skin} />
                  <span className="text-[27px] font-semibold">{getCardSkin(skin).name}</span>
                </Reveal>
              ))}
            </div>
            <Gap size={48} />
            <Reveal at={8.3} from="fade">
              <Eyebrow>8 épicas, 6 raras e 6 comuns</Eyebrow>
              <Gap size={16} />
              <Body>Disponíveis apenas nos pacotes de dezembro.</Body>
            </Reveal>
          </div>
        </div>
      </Scene>

      {/* 4 · Votação rápida */}
      <Scene at={46} dur={9}>
        <Reveal at={0.1}>
          <Eyebrow>4 · Notas da rodada</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Votação <Hi>rápida</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={0.7} from="fade">
          <Body>Uma nota de 1 a 10 para cada colega. Ela se distribui pelas estatísticas da carta de cada um.</Body>
        </Reveal>
        <Gap size={48} />
        <Reveal at={1.2} className="rounded-[36px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[28px]">
          <PhoneScale className="flex w-[440px] flex-col gap-2 [zoom:1.8]">
            {[
              { name: "Tavinho", role: "Time A · Ala", value: 8 },
              { name: "Bigode", role: "Time B · Pivô", value: 9 },
            ].map((player, index) => (
              <Reveal key={player.name} at={1.6 + index * 0.6} from="right" className="border-b border-border pb-3 last:border-b-0">
                <AttributeSlider id={`video-${player.name}`} abbreviation={player.name} name={player.role} value={player.value} onChange={noop} />
              </Reveal>
            ))}
          </PhoneScale>
        </Reveal>
        <Gap size={36} />
        <div className="flex flex-col gap-[22px]">
          <Reveal at={4.6} from="left">
            <Chip title="Gols junto com as notas" text="Informe os seus gols na mesma tela da votação." />
          </Reveal>
          <Reveal at={5.6} from="left">
            <Chip title="Não votou: −2" text="Quem não vota perde 2 pontos na nota da rodada." />
          </Reveal>
        </div>
      </Scene>

      {/* 5 · 40 CC por rodada */}
      <Scene at={55} dur={5.5} align="center">
        <Reveal at={0.1}>
          <Eyebrow>5 · CanchaCoins</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Jogar vale <Hi>o dobro</Hi>
          </Title>
        </Reveal>
        <Gap size={64} />
        <div className="flex items-center gap-[48px]">
          <Reveal at={0.8} from="fade" className="relative">
            <span className="font-display text-[200px] leading-none font-extrabold text-[#9ca89e] tabular-nums">20</span>
            <Tween
              at={1.6}
              dur={0.4}
              keyframes={[{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }]}
              className="absolute inset-x-[-12px] top-1/2 h-[14px] origin-left -translate-y-1/2 rounded-full bg-[#ff6b5e]"
            />
          </Reveal>
          <Reveal at={2.1} from="pop" dur={0.7} className="flex items-center gap-[24px]">
            <CoinsIcon aria-hidden className="size-[150px] text-amber-300" />
            <span className="font-display text-[260px] leading-none font-extrabold text-amber-200 tabular-nums">40</span>
            <span className="self-end pb-[34px] font-display text-[70px] leading-none font-bold text-amber-200/70">CC</span>
          </Reveal>
        </div>
        <Gap size={64} />
        <Reveal at={2.8} from="fade">
          <Body>Cada rodada jogada passa a render 40 CanchaCoins, a partir de 3 de dezembro.</Body>
        </Reveal>
      </Scene>

      {/* 6 · Notificações */}
      <Scene at={60.5} dur={7}>
        <Reveal at={0.1}>
          <Eyebrow>6 · Notificações</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            O app <Hi>avisa</Hi>
          </Title>
        </Reveal>
        <Gap size={64} />
        <div className="flex flex-col gap-[30px]">
          <Reveal at={0.9} from="up">
            <Notification time="20:14" title="Rodada 14 aberta" text="Informe seus gols e dê as notas. Quem não votar até fechar leva −2 na nota." />
          </Reveal>
          <Reveal at={2.2} from="up">
            <Notification time="21:30" title="Falta sua nota · Rodada 14" text="Vote antes de a rodada fechar para não levar −2 na nota. Dá para usar a votação rápida." />
          </Reveal>
          <Reveal at={3.5} from="up">
            <Notification time="23:05" title="Rodada 14 fechada" text="Abra o pacote e veja os vencedores da rodada." />
          </Reveal>
        </div>
        <Gap size={64} />
        <Reveal at={4.6} from="fade" className="flex flex-col items-center">
          <BellIcon aria-hidden className="size-[56px] text-(--slide-accent)" />
          <Gap size={16} />
          <Body>Ative em Eu → Notificações, em cada aparelho.</Body>
        </Reveal>
      </Scene>

      {/* 7 · Insígnias */}
      <Scene at={67.5} dur={10}>
        <Reveal at={0.1}>
          <Eyebrow>7 · Insígnias</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            Prêmio vira <Hi>insígnia</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={0.7} from="fade">
          <Body>Melhor Jogador, destaques e prêmios do mês viram insígnias. Elas ficam guardadas na Coleção.</Body>
        </Reveal>
        <Gap size={36} />
        <div className="relative flex h-[740px] w-full shrink-0 items-start justify-center">
          <Hide at={3.6} className="absolute inset-0 flex items-center justify-center gap-[36px]">
            {BADGES.map((item, index) => (
              <Reveal key={item.id} at={1.2 + index * 0.45} from="pop" dur={0.7}>
                <BadgeTile badge={item} className="w-[250px]" />
              </Reveal>
            ))}
          </Hide>
          <Reveal at={3.8} from="up" dur={0.8} className="absolute inset-x-0 top-0 flex justify-center">
            <CardWithBadges badges={BADGES} className="w-[400px]">
              <CanchaCard noPhoto="silhouette" player={BADGE_PLAYER} photoSizes="400px" className="w-full" />
            </CardWithBadges>
          </Reveal>
        </div>
        <Gap size={36} />
        <Sequence
          from="up"
          className="min-h-[130px] w-full"
          items={[
            { at: 4.4, text: "Coloque até 3 em cima da sua carta." },
            { at: 6.8, text: "Elas aparecem no Início, no Placar e na mesa." },
          ].map((line) => ({ at: line.at, content: <p className="font-display text-[54px] leading-[1.1] font-bold text-balance uppercase">{line.text}</p> }))}
        />
      </Scene>

      {/* 8 · Também chegou */}
      <Scene at={77.5} dur={8.5}>
        <Reveal at={0.1}>
          <Eyebrow>8 · Também chegou</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.25}>
          <Title>
            E <Hi>mais</Hi>
          </Title>
        </Reveal>
        <Gap size={48} />
        <div className="flex flex-col gap-[22px]">
          {ALSO_NEW.map(([title, text], index) => (
            <Reveal key={title} at={0.8 + index * 0.55} from="left">
              <Chip title={title} text={text} />
            </Reveal>
          ))}
        </div>
      </Scene>

      {/* Fechamento */}
      <Scene at={86} dur={4} hideLogo align="center">
        <Reveal at={0.1} from="pop" dur={0.8}>
          <BigMark />
        </Reveal>
        <Gap size={64} />
        <Reveal at={0.6}>
          <Title size="lg">
            Tudo isso já está <Hi>no app</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={1.1} from="fade">
          <Body>Entre hoje e recolha o seu bônus diário.</Body>
        </Reveal>
      </Scene>
    </VideoStage>
  );
}
