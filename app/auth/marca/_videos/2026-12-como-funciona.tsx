"use client";

import { CheckIcon, CoinsIcon, SparklesIcon, TrophyIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AWARD_ICONS } from "@/components/award-icons";
import { CanchaCard } from "@/components/cancha-card";
import { LoginCalendarView } from "@/components/daily-login-dialog";
import { PackCover } from "@/components/pack-cover";
import { ShowcaseCard } from "@/components/showcase-card";
import { AttributeSlider } from "@/app/avaliar/[matchId]/_components/attribute-slider";
import { buildLoginCalendar } from "@/lib/daily-login";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import type { AwardKind } from "@/types/award";
import { POSITION_LABELS, type Player } from "@/types/player";
import { BigMark, Body, Eyebrow, Gap, Hi, Title } from "../_components/slide-kit";
import { Hide, PhoneScale, Reveal, Scene, Sequence, Tween, VideoStage } from "../_components/video-kit";

/*
 * "Como funciona o Cancha Club": vídeo de apresentação para organizadores (roteiro aprovado pelo dono do app em 2026-12-04,
 * `docs/marca/videos/2026-12-como-funciona/roteiro.md`). 12 cenas em 2:30, celular em pé, sem narração. Na cor da marca e sem
 * clima de mês (é material que vale o ano todo). Jogadores e números inventados; o OVR bate com as estatísticas
 * (média das 2 maiores entre Ataque, Criação e Defesa). Cartas com a silhueta no lugar da foto (guia de marca).
 */

export const COMO_FUNCIONA_DURATION = 150;

const MONTH = "2026-12";
const BASE = SAMPLE_PLAYER as Extract<Player, { role: "outfield" }>;

/** Jogador de linha de exemplo: ATA = média de VEL e CHU, CRI = PAS e DRI, DEF = DEF e FIS; OVR = média das 2 maiores. */
function outfield(nickname: string, position: Player["position"], ovr: number, a: [number, number, number, number, number, number]): Player {
  return { ...BASE, id: nickname, nickname, fullName: nickname, position, ovr, level: 8, attributes: { vel: a[0], chu: a[1], pas: a[2], dri: a[3], def: a[4], fis: a[5] } } as Player;
}
function goalkeeper(nickname: string, ovr: number, a: [number, number, number, number, number, number]): Player {
  return { ...BASE, id: nickname, nickname, fullName: nickname, role: "goalkeeper", position: "GOL", ovr, level: 8, attributes: { ref: a[0], ela: a[1], pos: a[2], sai: a[3], rep: a[4], pes: a[5] } } as unknown as Player;
}

// ATA / CRI / DEF → OVR (média das 2 maiores, arredondada)
const TICO = outfield("Tico", "PIV", 84, [88, 86, 82, 80, 62, 60]); // 87 / 81 / 61 → 84
const BETO = outfield("Beto", "ALA", 79, [82, 78, 80, 76, 64, 62]); // 80 / 78 / 63 → 79
const GUGA = outfield("Guga", "ALA", 82, [86, 82, 80, 78, 60, 58]); // 84 / 79 / 59 → 82
const DUDA = outfield("Duda", "FIX", 79, [66, 64, 78, 74, 82, 80]); // 65 / 76 / 81 → 79
const RAFA = outfield("Rafa", "FIX", 77, [64, 62, 76, 74, 80, 78]); // 63 / 75 / 79 → 77
const NENO = outfield("Neno", "PIV", 63, [66, 64, 62, 60, 56, 58]); // 65 / 61 / 57 → 63
const CAIO = outfield("Caio", "ALA", 76, [78, 76, 76, 72, 58, 56]); // 77 / 74 / 57 → 76
const ZECA = outfield("Zeca", "FIX", 73, [62, 60, 72, 70, 76, 74]); // 61 / 71 / 75 → 73
const LEO = goalkeeper("Léo", 80, [84, 82, 78, 76, 72, 70]); // 83 / 77 / 71 → 80
const BIGODE = goalkeeper("Bigode", 75, [78, 76, 74, 72, 70, 66]); // 77 / 73 / 68 → 75
// Guga antes da rodada: 82 / 77 / 59 → 80
const GUGA_BEFORE = outfield("Guga", "ALA", 80, [84, 80, 78, 76, 60, 58]);

const SQUAD: Player[] = [TICO, GUGA, BETO, DUDA, RAFA, LEO];

/** A carta de exemplo do vídeo, com a silhueta no lugar da foto. */
function Card({ player, award, width = "w-[260px]" }: { player: Player; award?: AwardKind; width?: string }) {
  return (
    <CanchaCard
      noPhoto="silhouette"
      player={player}
      award={award ? { kind: award, theme: "default", round: 14 } : undefined}
      photoSizes="400px"
      className={width}
    />
  );
}

function Chip({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex w-[880px] items-center gap-[28px] rounded-[28px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[26px] text-left">
      <span className="size-[18px] shrink-0 rounded-full bg-(--slide-accent)" />
      <div className="flex flex-col gap-[6px]">
        <span className="font-display text-[46px] leading-none font-bold uppercase">{title}</span>
        <span className="text-[29px] leading-snug text-[#9ca89e]">{text}</span>
      </div>
    </div>
  );
}

/** Cabeçalho de cada passo: rótulo numerado, título com a palavra em lima e o texto de apoio. */
function Heading({ eyebrow, title, text }: { eyebrow: string; title: ReactNode; text?: string }) {
  return (
    <>
      <Reveal at={0.1}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Gap size={24} />
      <Reveal at={0.25}>
        <Title>{title}</Title>
      </Reveal>
      {text && (
        <>
          <Gap size={36} />
          <Reveal at={0.7} from="fade">
            <Body>{text}</Body>
          </Reveal>
        </>
      )}
    </>
  );
}

/* ---------- Cena 2: o grupo da pelada ---------- */

const CHAT: readonly { who: string; text: string; mine?: boolean }[] = [
  { who: "Beto", text: "E aí, quem jogou bem ontem?" },
  { who: "Guga", text: "Sei lá, ninguém lembra mais" },
  { who: "Você", text: "O time de vocês estava muito mais forte", mine: true },
  { who: "Tico", text: "Semana que vem eu monto os times" },
];

function Bubble({ who, text, mine = false }: { who: string; text: string; mine?: boolean }) {
  return (
    <div className={`flex w-full ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[720px] rounded-[34px] px-[34px] py-[22px] text-left ${mine ? "rounded-br-[8px] bg-[#25402c]" : "rounded-bl-[8px] bg-[#1b241f]"}`}>
        {!mine && <p className="text-[26px] font-semibold text-(--slide-accent)">{who}</p>}
        <p className="text-[34px] leading-snug">{text}</p>
      </div>
    </div>
  );
}

/* ---------- Cena 4: confirmados e sorteio ---------- */

const CONFIRMED = [TICO, GUGA, BETO, DUDA, RAFA, CAIO, ZECA, NENO, LEO, BIGODE];

function ConfirmRow({ player, at }: { player: Player; at: number }) {
  return (
    <div className="flex items-center gap-[24px] border-b border-white/10 py-[16px]">
      <span className="relative flex size-[46px] items-center justify-center rounded-[12px] border-2 border-white/25">
        <Reveal at={at} from="pop" dur={0.35} className="absolute inset-0 flex items-center justify-center rounded-[10px] bg-(--slide-accent)">
          <CheckIcon aria-hidden className="size-[32px] text-[#0d1a05]" strokeWidth={3} />
        </Reveal>
      </span>
      <span className="flex-1 text-left text-[36px]">{player.nickname}</span>
      <span className="text-[26px] text-[#9ca89e]">{POSITION_LABELS[player.position]}</span>
      <span className="w-[86px] rounded-[12px] bg-white/10 py-[6px] text-center font-display text-[38px] font-bold tabular-nums">{player.ovr}</span>
    </div>
  );
}

/** Meio campo de um time no 1-2-1, com cartas pequenas. */
function MiniPitch({ name, players, average, swatch }: { name: string; players: [Player, Player, Player, Player, Player]; average: number; swatch: string }) {
  const [piv, ala1, ala2, fix, gol] = players;
  const card = (player: Player) => <Card player={player} width="w-[140px]" />;
  return (
    <div className="flex flex-col items-center gap-[18px]">
      <div className="flex items-center gap-[14px]">
        <span className={`size-[26px] rounded-full border-2 border-white/40 ${swatch}`} />
        <span className="font-display text-[44px] leading-none font-bold uppercase">{name}</span>
      </div>
      <span className="text-[28px] text-[#9ca89e]">
        média <span className="font-display text-[40px] font-bold text-[#f2f6f3]">{average}</span>
      </span>
      <div className="flex w-[440px] flex-col items-center gap-[14px] rounded-[30px] border-2 border-white/10 bg-[#101a14] px-[16px] py-[22px]">
        {card(piv)}
        <div className="flex gap-[40px]">
          {card(ala1)}
          {card(ala2)}
        </div>
        {card(fix)}
        {card(gol)}
      </div>
    </div>
  );
}

/* ---------- Cena 8: ranking do mês ---------- */

const MONTH_RANKING = [
  { name: "Tico", points: 412 },
  { name: "Duda", points: 388 },
  { name: "Léo", points: 371 },
  { name: "Guga", points: 352 },
  { name: "Beto", points: 330 },
] as const;

/* ---------- Cena 10: calendário do bônus diário ---------- */

const SAMPLE_DAYS = Array.from({ length: 12 }, (_, index) => `2026-12-${String(index + 1).padStart(2, "0")}`).filter((day) => day !== "2026-12-06");
const SAMPLE_CALENDAR = buildLoginCalendar(SAMPLE_DAYS, "2026-12-01", "2026-12-12");

/* ---------- Cena 11: os três formatos ---------- */

const FORMATS = [
  { name: "Futsal", count: 5, rows: [1, 2, 1, 1] },
  { name: "Society", count: 8, rows: [1, 3, 3, 1] },
  { name: "Campo", count: 11, rows: [2, 4, 4, 1] },
] as const;

function FormationDiagram({ rows }: { rows: readonly number[] }) {
  return (
    <div className="relative flex h-[420px] w-[280px] flex-col justify-around rounded-[24px] border-2 border-white/15 bg-[#101a14] py-[24px]">
      <span className="absolute top-1/2 inset-x-0 h-[2px] bg-white/10" />
      <span className="absolute bottom-0 left-1/2 h-[70px] w-[130px] -translate-x-1/2 rounded-t-[16px] border-2 border-b-0 border-white/10" />
      {rows.map((count, index) => (
        <div key={index} className="relative flex justify-center gap-[26px]">
          {Array.from({ length: count }, (_, dot) => (
            <span key={dot} className={`size-[30px] rounded-full ${index === rows.length - 1 ? "bg-amber-300" : "bg-(--slide-accent)"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

const noop = () => undefined;

export function ComoFunciona() {
  return (
    <VideoStage duration={COMO_FUNCIONA_DURATION}>
      {/* 1 · Abertura */}
      <Scene at={0} dur={6} hideLogo align="center">
        <Reveal at={0.1} from="pop" dur={0.8}>
          <BigMark />
        </Reveal>
        <Gap size={64} />
        <Reveal at={0.7}>
          <Eyebrow>Como funciona</Eyebrow>
        </Reveal>
        <Gap size={24} />
        <Reveal at={0.9}>
          <Title size="lg">
            Sua pelada vira <Hi>jogo</Hi>
          </Title>
        </Reveal>
        <Gap size={36} />
        <Reveal at={1.4} from="fade">
          <Body>O fantasy da sua pelada.</Body>
        </Reveal>
        <Gap size={64} />
        <div className="flex items-end justify-center">
          {[BETO, TICO, DUDA].map((player, index) => (
            <Reveal key={player.id} at={2 + index * 0.25} from="up" dur={0.7} className={index === 1 ? "z-10 -mx-[40px]" : "mt-[60px]"}>
              <div className={index === 0 ? "-rotate-[8deg]" : index === 2 ? "rotate-[8deg]" : undefined}>
                <Card player={player} width={index === 1 ? "w-[330px]" : "w-[270px]"} />
              </div>
            </Reveal>
          ))}
        </div>
      </Scene>

      {/* 2 · O problema */}
      <Scene at={6} dur={8}>
        <Heading eyebrow="Toda semana" title={<>A mesma <Hi>história</Hi></>} />
        <Gap size={64} />
        <Hide at={5.6} className="flex w-full flex-col gap-[26px]">
          {CHAT.map((message, index) => (
            <Reveal key={message.text} at={0.9 + index * 0.9} from={message.mine ? "right" : "left"}>
              <Bubble {...message} />
            </Reveal>
          ))}
        </Hide>
        <Reveal at={6} from="up" className="-mt-[420px]">
          <Title>
            Ninguém lembra quem jogou bem. Os times saem <Hi>desequilibrados</Hi>.
          </Title>
        </Reveal>
      </Scene>

      {/* 3 · Passo 1: sua pelada */}
      <Scene at={14} dur={12}>
        <Heading
          eyebrow="1 · Sua pelada"
          title={<>Cada jogador vira <Hi>carta</Hi></>}
          text="O organizador cadastra o elenco com usuário e senha, e cada jogador coloca a própria foto na carta."
        />
        <Gap size={64} />
        <div className="grid grid-cols-3 gap-x-[40px] gap-y-[36px]">
          {SQUAD.map((player, index) => (
            <Reveal key={player.id} at={1.6 + index * 0.45} from="pop" dur={0.6} className="flex flex-col items-center gap-[14px]">
              <Card player={player} width="w-[250px]" />
            </Reveal>
          ))}
        </div>
        <Gap size={48} />
        <Reveal at={5} from="fade">
          <Body>Notas, OVR e prêmios de cada um ficam guardados rodada após rodada.</Body>
        </Reveal>
      </Scene>

      {/* 4 · Passo 2: a rodada */}
      <Scene at={26} dur={18}>
        <Heading
          eyebrow="2 · A rodada"
          title={<>Times <Hi>equilibrados</Hi></>}
          text="Marque quem confirmou presença e sorteie: o app divide os times pelo OVR de cada jogador."
        />
        <Gap size={48} />
        <div className="relative h-[920px] w-full shrink-0">
          <Hide at={7.6} className="absolute inset-x-0 top-0 flex flex-col items-center">
            <div className="w-[880px] rounded-[30px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[16px]">
              {CONFIRMED.map((player, index) => (
                <ConfirmRow key={player.id} player={player} at={1.4 + index * 0.4} />
              ))}
            </div>
            <Gap size={36} />
            <Reveal at={5.2} from="pop" dur={0.5}>
              <span className="inline-flex items-center gap-[16px] rounded-full bg-(--slide-accent) px-[52px] py-[22px] font-display text-[46px] font-bold text-[#0d1a05] uppercase">
                <SparklesIcon aria-hidden className="size-[40px]" />
                Sortear times
              </span>
            </Reveal>
          </Hide>
          <Reveal at={8} from="up" dur={0.7} className="absolute inset-x-0 top-0 flex justify-center gap-[40px]">
            {/* Branco: 84 + 79 + 63 + 77 + 80 = 383 → 77; Preto: 82 + 76 + 73 + 79 + 75 = 385 → 77. */}
            <MiniPitch name="Branco" swatch="bg-white" players={[TICO, BETO, NENO, RAFA, LEO]} average={77} />
            <MiniPitch name="Preto" swatch="bg-black" players={[GUGA, CAIO, ZECA, DUDA, BIGODE]} average={77} />
          </Reveal>
        </div>
      </Scene>

      {/* 5 · Passo 3: as notas */}
      <Scene at={44} dur={16}>
        <Heading
          eyebrow="3 · As notas"
          title={<>Quem jogou, <Hi>avalia</Hi></>}
          text="Depois do jogo, cada um dá nota aos colegas pelo celular, em poucos toques, e informa os próprios gols."
        />
        <Gap size={48} />
        <Reveal at={1.4} className="rounded-[36px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[28px]">
          <PhoneScale className="flex w-[520px] flex-col gap-2 [zoom:1.5]">
            {[
              { name: "Tico", role: "Branco · Pivô", value: 9 },
              { name: "Duda", role: "Preto · Fixo", value: 8 },
              { name: "Neno", role: "Branco · Pivô", value: 6 },
            ].map((player, index) => (
              <Reveal key={player.name} at={1.9 + index * 0.7} from="right" className="border-b border-border pb-3 last:border-b-0">
                <AttributeSlider id={`video-cf-${player.name}`} abbreviation={player.name} name={player.role} value={player.value} onChange={noop} />
              </Reveal>
            ))}
          </PhoneScale>
        </Reveal>
        <Gap size={48} />
        <div className="flex flex-col gap-[22px]">
          <Reveal at={5.4} from="left">
            <Chip title="Notas anônimas" text="Ninguém vê quem deu qual nota. Só a média aparece." />
          </Reveal>
          <Reveal at={6.6} from="left">
            <Chip title="Gols confirmados" text="Cada um informa os gols, e os colegas confirmam." />
          </Reveal>
          <Reveal at={7.8} from="left">
            <Chip title="Quem não vota, perde" text="Sem enviar as notas, a nota da rodada cai 2 pontos." />
          </Reveal>
        </div>
      </Scene>

      {/* 6 · Passo 4: os prêmios */}
      <Scene at={60} dur={18}>
        <Heading
          eyebrow="4 · Os prêmios"
          title={<>A noite de <Hi>premiação</Hi></>}
        />
        <Gap size={48} />
        <div className="relative h-[880px] w-full shrink-0">
          <Hide at={4.4} className="absolute inset-x-0 top-[60px] flex justify-center">
            <Reveal at={1.2} from="pop" dur={0.6}>
              <Tween
                at={2}
                dur={0.12}
                iterations={14}
                easing="linear"
                keyframes={[{ transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-3deg)" }]}
              >
                <PackCover tier="A" month={MONTH} className="w-[340px]" />
              </Tween>
            </Reveal>
          </Hide>
          <Reveal at={4.6} from="pop" dur={0.8} className="absolute inset-x-0 top-0 flex flex-col items-center gap-[20px]">
            <Card player={TICO} award="craque" width="w-[300px]" />
            <span className="font-display text-[54px] leading-none font-extrabold uppercase">Melhor Jogador</span>
          </Reveal>
          <div className="absolute inset-x-0 top-[500px] flex justify-center gap-[36px]">
            {([
              [GUGA, "gol", "Gol da Rodada"],
              [BETO, "goleador", "Goleador da Rodada"],
              [NENO, "bola_murcha", "Bola Murcha"],
            ] as const).map(([player, kind, label], index) => {
              const Icon = AWARD_ICONS[kind];
              return (
                <Reveal key={kind} at={6.2 + index * 0.6} from="up" className="flex w-[260px] flex-col items-center gap-[14px]">
                  <Card player={player} award={kind} width="w-[200px]" />
                  <span className="flex items-center gap-[10px] text-[28px] font-semibold">
                    <Icon aria-hidden className="size-[30px] text-(--slide-accent)" />
                    {label}
                  </span>
                </Reveal>
              );
            })}
          </div>
        </div>
        <Reveal at={9.5} from="fade">
          <Body>O organizador fecha a rodada e saem as cartas de cada um. Melhor Goleiro, Melhor Atacante, Mais Criativo e Melhor Defensor também saem pelas notas.</Body>
        </Reveal>
      </Scene>

      {/* 7 · Passo 5: a carta */}
      <Scene at={78} dur={12}>
        <Heading
          eyebrow="5 · A carta"
          title={<>O OVR muda toda <Hi>semana</Hi></>}
          text="A carta mostra Ataque, Criação e Defesa. Quem joga bem sobe; quem vai mal desce."
        />
        <Gap size={64} />
        <Sequence
          from="pop"
          items={[
            { at: 1.2, content: <Card player={GUGA_BEFORE} width="w-[400px]" /> },
            { at: 4.6, content: <Card player={GUGA} width="w-[400px]" /> },
          ]}
        />
        <Gap size={48} />
        <div className="flex items-baseline justify-center gap-[28px]">
          <span className="font-display text-[60px] leading-none font-bold text-[#9ca89e] uppercase">OVR</span>
          <Sequence
            items={[
              { at: 1.2, content: <span className="font-display text-[150px] leading-none font-extrabold tabular-nums">80</span> },
              {
                at: 4.6,
                content: (
                  <span className="flex items-baseline gap-[18px]">
                    <span className="font-display text-[150px] leading-none font-extrabold tabular-nums">82</span>
                    <span className="font-display text-[60px] leading-none font-bold text-[#4ade80]">▲2</span>
                  </span>
                ),
              },
            ]}
          />
        </div>
        <Gap size={36} />
        <Reveal at={6} from="fade">
          <Body>O OVR é a média das últimas rodadas, então uma partida ruim não derruba ninguém de vez.</Body>
        </Reveal>
      </Scene>

      {/* 8 · Passo 6: o mês */}
      <Scene at={90} dur={12}>
        <Heading
          eyebrow="6 · O mês"
          title={<>Valendo o <Hi>mês todo</Hi></>}
          text="Cada rodada soma pontos no ranking. No fim do mês saem o Time do Mês e o Campeão do Mês."
        />
        <Gap size={48} />
        <div className="relative h-[860px] w-full shrink-0">
          <Hide at={6} className="absolute inset-x-0 top-0 flex flex-col items-center">
            <div className="w-[880px] rounded-[30px] border-2 border-white/10 bg-[#131d17] px-[36px] py-[12px]">
              {MONTH_RANKING.map((row, index) => (
                <Reveal key={row.name} at={1.3 + index * 0.4} from="left" className="flex items-center gap-[28px] border-b border-white/10 py-[22px] last:border-b-0">
                  <span className={`w-[60px] font-display text-[52px] font-extrabold tabular-nums ${index === 0 ? "text-amber-300" : "text-[#9ca89e]"}`}>{index + 1}</span>
                  <span className="flex-1 text-left text-[40px]">{row.name}</span>
                  <span className="font-display text-[48px] font-bold tabular-nums">{row.points}</span>
                  <span className="text-[26px] text-[#9ca89e]">pts</span>
                </Reveal>
              ))}
            </div>
          </Hide>
          <div className="absolute inset-x-0 top-0 flex flex-col items-center">
            <Reveal at={6.3} from="pop" dur={0.7} className="flex flex-col items-center gap-[16px]">
              <Card player={TICO} award="campeao_do_mes" width="w-[330px]" />
              <span className="flex items-center gap-[12px] font-display text-[50px] leading-none font-extrabold text-amber-300 uppercase">
                <TrophyIcon aria-hidden className="size-[44px]" />
                Campeão do Mês
              </span>
            </Reveal>
            <Gap size={48} />
            <div className="flex justify-center gap-[24px]">
              {[DUDA, LEO, GUGA, BETO].map((player, index) => (
                <Reveal key={player.id} at={7.4 + index * 0.3} from="up">
                  <Card player={player} award="jogador_do_mes" width="w-[190px]" />
                </Reveal>
              ))}
            </div>
            <Gap size={24} />
            <Reveal at={8.8} from="fade">
              <Body>Time do Mês: os cinco primeiros do ranking.</Body>
            </Reveal>
          </div>
        </div>
      </Scene>

      {/* 9 · Passo 7: recompensas */}
      <Scene at={102} dur={18}>
        <Heading
          eyebrow="7 · Recompensas"
          title={<>Motivo para <Hi>voltar</Hi></>}
          text="Jogar e votar rendem XP, nível e CanchaCoins. As moedas viram pacotes de skins na Loja."
        />
        <Gap size={64} />
        <div className="flex items-start justify-center gap-[48px]">
          <Reveal at={1.4} from="pop" className="flex flex-col items-center gap-[14px]">
            <span className="flex size-[150px] items-center justify-center rounded-[36px] border-[5px] border-(--slide-accent) font-display text-[80px] font-extrabold">10</span>
            <span className="text-[30px] text-[#9ca89e]">Nível</span>
          </Reveal>
          <Reveal at={1.9} from="pop" className="flex flex-col items-center gap-[14px]">
            <span className="flex h-[150px] items-center gap-[12px] rounded-[36px] border-2 border-amber-300/40 bg-amber-300/10 px-[34px]">
              <CoinsIcon aria-hidden className="size-[64px] text-amber-300" />
              <span className="font-display text-[80px] font-extrabold text-amber-200 tabular-nums">+40</span>
            </span>
            <span className="text-[30px] text-[#9ca89e]">Por rodada jogada</span>
          </Reveal>
        </div>
        <Gap size={64} />
        <div className="relative h-[560px] w-full shrink-0">
          <Hide at={6.6} className="absolute inset-x-0 top-0 flex justify-center gap-[34px]">
            {(["D", "C", "B", "A"] as const).map((tier, index) => (
              <Reveal key={tier} at={3 + index * 0.35} from="up">
                <PackCover tier={tier} month={MONTH} className="w-[200px]" />
              </Reveal>
            ))}
          </Hide>
          <Reveal at={6.9} from="pop" dur={0.8} className="absolute inset-x-0 top-0 flex flex-col items-center gap-[16px]">
            <div className="w-[300px]">
              <ShowcaseCard skin="tormenta" />
            </div>
            <span className="font-display text-[50px] leading-none font-extrabold text-amber-300 uppercase">Skin lendária</span>
          </Reveal>
        </div>
        <Reveal at={8.5} from="fade">
          <Body>Comuns, raras, épicas e lendárias. A repetida pode ser vendida aos colegas no Mercado.</Body>
        </Reveal>
      </Scene>

      {/* 10 · Passo 8: todo dia */}
      <Scene at={120} dur={10}>
        <Heading eyebrow="8 · Todo dia" title={<>Todo dia <Hi>rende</Hi></>} />
        <Gap size={48} />
        <Reveal at={0.7} from="up" dur={0.8}>
          <PhoneScale className="w-[420px] [zoom:1.75]">
            <LoginCalendarView calendar={SAMPLE_CALENDAR} month={MONTH} />
          </PhoneScale>
        </Reveal>
        <Gap size={48} />
        <div className="flex flex-col gap-[22px]">
          <Reveal at={2.6} from="left">
            <Chip title="Bônus diário" text="Entrar no app vale CanchaCoins e pacotes." />
          </Reveal>
          <Reveal at={3.6} from="left">
            <Chip title="Objetivos do mês" text="Três metas escolhidas por cada jogador, com pacote de prêmio." />
          </Reveal>
          <Reveal at={4.6} from="left">
            <Chip title="Eventos" text="Skins novas a cada mês, por tempo limitado." />
          </Reveal>
        </div>
      </Scene>

      {/* 11 · Formatos */}
      <Scene at={130} dur={8}>
        <Heading eyebrow="Para toda pelada" title={<>Futsal, society ou <Hi>campo</Hi></>} />
        <Gap size={80} />
        <div className="flex justify-center gap-[40px]">
          {FORMATS.map((format, index) => (
            <Reveal key={format.name} at={0.8 + index * 0.5} from="up" className="flex flex-col items-center gap-[20px]">
              <FormationDiagram rows={format.rows} />
              <span className="font-display text-[52px] leading-none font-extrabold uppercase">{format.name}</span>
              <span className="text-[30px] text-[#9ca89e]">{format.count} por time</span>
            </Reveal>
          ))}
        </div>
        <Gap size={64} />
        <Reveal at={2.6} from="fade">
          <Body>O sorteio, as posições e a escalação se ajustam ao tamanho da sua pelada.</Body>
        </Reveal>
      </Scene>

      {/* 12 · Fechamento */}
      <Scene at={138} dur={12} hideLogo align="center">
        <Reveal at={0.1} from="pop" dur={0.8}>
          <BigMark />
        </Reveal>
        <Gap size={80} />
        <Reveal at={0.6}>
          <Title size="lg">
            Sua pelada
            <br />
            vira <Hi>jogo</Hi>
          </Title>
        </Reveal>
        <Gap size={48} />
        <Reveal at={1.1} from="fade">
          <Body className="text-[38px]">Notas, cartas, prêmios e ranking para a pelada de toda semana.</Body>
        </Reveal>
        <Gap size={64} />
        <Reveal at={1.8} from="up">
          <span className="font-display text-[84px] leading-none font-extrabold text-(--slide-accent)">canchaclub.com.br</span>
        </Reveal>
        <Gap size={48} />
        <Reveal at={2.4} from="fade">
          <Body className="text-[30px]">Plano de R$ 59,90 por mês para a pelada inteira</Body>
        </Reveal>
      </Scene>
    </VideoStage>
  );
}
