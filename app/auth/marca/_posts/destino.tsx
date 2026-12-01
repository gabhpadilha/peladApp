import { PackCover } from "@/components/pack-cover";
import { ShowcaseCard } from "@/components/showcase-card";
import { getCardSkin } from "@/types/card-skin";
import type { CardSkinKey } from "@/types/card-skin";
import { BigMark, Body, Eyebrow, Gap, Hi, Pill, Slide, Title } from "../_components/slide-kit";
import type { MarketingPost } from "./types";

/*
 * Lançamento do evento de dezembro de 2026 ("Destino"), pilar "Lançamentos" do guia de marca.
 * Só o que está no ar em 1º/12: o conjunto de pacotes de dezembro no banco (3 lendárias, 8 épicas, 6 raras e 6 comuns).
 * Na cor do evento (verde-esmeralda); o fechamento volta ao lima da marca.
 * Só alusões: nada de nome, logo ou personagem de filme.
 */

const LEGENDARIES: CardSkinKey[] = ["tormenta", "destino", "embuste"];
const EPICS: CardSkinKey[] = ["rajada", "pedreira", "cartada", "ima", "miragem", "elastico", "labareda", "garra"];
const RARES: CardSkinKey[] = ["runas", "runasgelo", "runasfogo", "runasouro", "runasarcanas", "runasprata"];
const COMMONS: CardSkinKey[] = ["forja", "geada", "brasa", "ferro", "bronze", "sombra"];

function SkinName({ skin, size = "md" }: { skin: CardSkinKey; size?: "md" | "sm" }) {
  return (
    <span className={size === "md" ? "font-display text-[50px] leading-none font-extrabold uppercase" : "text-[28px] font-semibold"}>
      {getCardSkin(skin).name}
    </span>
  );
}

export const destino: MarketingPost = {
  slug: "2026-12-destino",
  title: "Lançamento do evento Destino (dezembro de 2026)",
  format: "post",
  slides: [
    // 1 · Capa
    <Slide key="capa" tone="destino">
      <Eyebrow>Evento de dezembro</Eyebrow>
      <Gap size={24} />
      <Title size="lg">
        Chegou o <Hi>Destino</Hi>
      </Title>
      <Gap size={48} />
      <div className="w-[470px]">
        <ShowcaseCard skin="destino" />
      </div>
      <Gap size={48} />
      <Pill arrow>Arraste para o lado</Pill>
    </Slide>,

    // 2 · As lendárias
    <Slide key="lendarias" tone="destino">
      <Eyebrow>1 · As lendárias</Eyebrow>
      <Gap size={24} />
      <Title>
        Três <Hi>lendárias</Hi>
      </Title>
      <Gap size={64} />
      <div className="grid w-full grid-cols-3 items-start gap-[40px]">
        {LEGENDARIES.map((skin) => (
          <div key={skin} className="flex flex-col items-center gap-[30px]">
            <ShowcaseCard skin={skin} />
            <SkinName skin={skin} />
          </div>
        ))}
      </div>
      <Gap size={64} />
      <Body className="text-[36px]">Molduras de ferro, runas gravadas e peças em 3D que ultrapassam a carta. É a raridade mais alta dos pacotes.</Body>
    </Slide>,

    // 3 · As épicas
    <Slide key="epicas" tone="destino">
      <Eyebrow>2 · E mais</Eyebrow>
      <Gap size={24} />
      <Title>
        Oito <Hi>épicas</Hi> novas
      </Title>
      <Gap size={48} />
      <div className="grid w-[880px] grid-cols-4 gap-x-[36px] gap-y-[30px]">
        {EPICS.map((skin) => (
          <div key={skin} className="flex flex-col items-center gap-[14px]">
            <ShowcaseCard skin={skin} />
            <SkinName skin={skin} size="sm" />
          </div>
        ))}
      </div>
      <Gap size={48} />
      <Body className="text-[34px]">Oito artes inéditas, disponíveis apenas nos pacotes de dezembro.</Body>
    </Slide>,

    // 4 · Raras e comuns
    <Slide key="raras-comuns" tone="destino">
      <Eyebrow>3 · Para colecionar</Eyebrow>
      <Gap size={24} />
      <Title>
        Raras e <Hi>comuns</Hi>
      </Title>
      <Gap size={48} />
      {[
        { label: "6 raras", skins: RARES },
        { label: "6 comuns", skins: COMMONS },
      ].map((group) => (
        <div key={group.label} className="flex w-full flex-col items-center gap-[18px]">
          <span className="text-[28px] font-semibold tracking-[0.2em] text-[#9ca89e] uppercase">{group.label}</span>
          <div className="grid w-full grid-cols-6 gap-[20px]">
            {group.skins.map((skin) => (
              <div key={skin} className="flex flex-col items-center gap-[10px]">
                <ShowcaseCard skin={skin} />
                <span className="text-[22px] leading-tight font-semibold">{getCardSkin(skin).name}</span>
              </div>
            ))}
          </div>
          <Gap size={24} />
        </div>
      ))}
    </Slide>,

    // 5 · Como ganhar
    <Slide key="como-ganhar" tone="destino">
      <Eyebrow>4 · Como ganhar</Eyebrow>
      <Gap size={24} />
      <Title>
        Jogou, <Hi>ganhou</Hi>
      </Title>
      <Gap size={48} />
      <div className="flex items-end justify-center gap-[34px]">
        <PackCover tier="D" month="2026-12" className="w-[190px]" />
        <PackCover tier="C" month="2026-12" className="w-[190px]" />
        <PackCover tier="B" month="2026-12" className="w-[190px]" />
        <PackCover tier="A" month="2026-12" className="w-[190px]" />
      </div>
      <Gap size={48} />
      <Body className="text-[36px]">
        Cada rodada encerrada rende um pacote ao jogador. Quanto melhor a nota na rodada, melhor o pacote.
      </Body>
      <Gap size={24} />
      <Body className="text-[36px]">Os pacotes também estão à venda na Loja, em CanchaCoins, e são prêmio dos objetivos do mês.</Body>
    </Slide>,

    // 6 · Só em dezembro
    <Slide key="so-dezembro" tone="destino">
      <Eyebrow>5 · Só em dezembro</Eyebrow>
      <Gap size={24} />
      <Title size="lg">
        Passou,
        <br />
        <Hi>não volta</Hi>
      </Title>
      <Gap size={48} />
      <div className="flex items-center justify-center">
        <div className="w-[300px] -rotate-6 translate-x-[40px]">
          <ShowcaseCard skin="tormenta" />
        </div>
        <div className="z-10 w-[340px]">
          <ShowcaseCard skin="destino" />
        </div>
        <div className="w-[300px] rotate-6 -translate-x-[40px]">
          <ShowcaseCard skin="embuste" />
        </div>
      </div>
      <Gap size={48} />
      <Body className="text-[36px]">As skins do Destino estão nos pacotes somente até 31 de dezembro. Depois dessa data, só no Mercado, entre jogadores.</Body>
    </Slide>,

    // 7 · Fechamento (volta à cor da marca)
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
