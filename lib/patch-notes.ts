/**
 * Patch notes do app (2026-11-12, pedido do dono do app): um bloco por mês, o mais novo primeiro. A Home mostra o último no primeiro slide
 * e a página `/novidades` mostra todos. Mês novo = um objeto novo no começo de `PATCH_NOTES` (e o vídeo em `public/patch-notes/`).
 */
export type PatchVisual = "premios" | "skins" | "pacotes" | "raridade" | "mercado" | "objetivos" | "lista" | "bonus" | "garra" | "moedas";

export type PatchSection = {
  visual: PatchVisual;
  title: string;
  text: string;
  /** Só no visual "lista": pares título e descrição. */
  items?: readonly (readonly [string, string])[];
  href?: string;
  cta?: string;
};

export type PatchMonth = {
  /** `AAAA-MM`. */
  key: string;
  title: string;
  /** Evento do mês (tema das cartas). */
  event: string;
  /** Faixa de versões do mês, para quem acompanha. */
  versions: string;
  summary: string;
  /** Pontos de destaque (chips). */
  highlights: readonly string[];
  /** Vídeo do mês (vertical) e a imagem de capa; `duration` em texto ("1:20"). */
  video: { src: string; poster: string; duration: string };
  sections: readonly PatchSection[];
};

export const PATCH_NOTES: readonly PatchMonth[] = [
  {
    key: "2026-12",
    title: "Patch notes de dezembro",
    event: "Evento Destino",
    versions: "3.29 a 3.58",
    summary: "Todo dia rende prêmio: entrar no app passou a valer CanchaCoins e pacotes, e cada pacote aberto aproxima uma lendária garantida.",
    highlights: ["Bônus diário", "Garra", "Evento Destino", "Votação rápida", "Insígnias"],
    video: { src: "/patch-notes/2026-12.mp4", poster: "/patch-notes/2026-12-poster.jpg", duration: "1:30" },
    sections: [
      {
        visual: "bonus",
        title: "Bônus diário",
        text: "Entre no app todo dia: 20 CC por dia, um Pacote Pelada por semana, o Pacote Destaque com 6 dias na semana e o Pacote do Mês, com 5 skins, com 25 dias. Perdeu um dia? O calendário continua; fica para trás apenas o prêmio daquele dia.",
        href: "/loja",
        cta: "Ver o calendário na Loja",
      },
      {
        visual: "garra",
        title: "Garra",
        text: "Cada pacote aberto enche a barra, e quanto melhor o pacote, mais ela enche. Com 50, vem o Pacote Lendário: 3 skins, uma delas lendária garantida. A barra nunca diminui.",
        href: "/loja",
        cta: "Ver a Garra na Loja",
      },
      {
        visual: "skins",
        title: "Skins do Destino",
        text: "O evento de dezembro: 3 lendárias, 8 épicas, 6 raras e 6 comuns, disponíveis apenas nos pacotes deste mês.",
        href: "/loja",
        cta: "Ver os pacotes",
      },
      {
        visual: "lista",
        title: "Votação rápida",
        text: "Uma nota de 1 a 10 para cada colega, distribuída pelas estatísticas da carta.",
        items: [
          ["Uma nota para cada", "Mais rápido que dar as 3 estatísticas"],
          ["Gols junto com as notas", "Informe os seus gols na mesma tela"],
          ["Não votou: −2", "Quem não vota perde 2 pontos na nota da rodada"],
        ],
      },
      {
        visual: "moedas",
        title: "Jogar vale o dobro",
        text: "Cada rodada jogada passa a render 40 CanchaCoins, a partir de 3 de dezembro.",
      },
      {
        visual: "lista",
        title: "Notificações",
        text: "O app avisa quando a rodada abre, quando falta a sua nota e quando ela fecha.",
        items: [
          ["Rodada aberta", "Informe seus gols e dê as notas"],
          ["Falta sua nota", "Um lembrete antes de a rodada fechar"],
          ["Rodada fechada", "Abra o pacote e veja os vencedores"],
        ],
        href: "/eu",
        cta: "Ativar em Eu",
      },
      {
        visual: "lista",
        title: "Insígnias",
        text: "Melhor Jogador, destaques e prêmios do mês viram insígnias, guardadas na Coleção.",
        items: [
          ["Até 3 na carta", "Escolha na Coleção quais vão em cima da sua carta"],
          ["Em todo lugar", "Elas aparecem no Início, no Placar e na mesa"],
          ["Compartilhe", "A insígnia no pedestal, pronta para o story"],
        ],
      },
      {
        visual: "lista",
        title: "Também chegou",
        text: "Outras mudanças do mês.",
        items: [
          ["Loja nova", "Um pacote em destaque e somente pacotes à venda"],
          ["Minhas skins", "Busca e filtros para encontrar cada skin"],
          ["Premiação nova", "Os vencedores da rodada revelados num palco"],
          ["OVR no Placar", "Uma aba com o ranking de OVR, linha e goleiros"],
          ["Nova rodada", "Criada em uma única tela, mais rápido"],
          ["Clima de Natal", "Luzes e neve no app durante dezembro"],
        ],
      },
    ],
  },
  {
    key: "2026-11",
    title: "Patch notes de novembro",
    event: "Evento Toró",
    versions: "3.11 a 3.28",
    summary: "O mês foi de colecionar: agora todo jogo rende pacote, e o que sai dele vira coleção, troca e meta.",
    highlights: ["Pacotes de skins", "Mercado", "Objetivos do mês"],
    video: { src: "/patch-notes/2026-11.mp4", poster: "/patch-notes/2026-11-poster.jpg", duration: "1:20" },
    sections: [
      { visual: "premios", title: "Os prêmios do Toró", text: "Vêm ao fechar a rodada, com o visual do evento, e ficam na coleção para sempre." },
      { visual: "skins", title: "Skins do conjunto Toró", text: "Doze skins nos pacotes do mês, da comum à lendária.", href: "/loja", cta: "Ver a Loja" },
      { visual: "pacotes", title: "Pacotes de skins", text: "Cada pacote traz 1 skin do conjunto do mês. Ganhe ao fechar a rodada, no pacote de boas-vindas ou compre na Loja.", href: "/loja", cta: "Ver os pacotes" },
      { visual: "raridade", title: "Raridade das skins", text: "Comum, rara, épica e lendária. Toque numa carta em Minhas skins e ela vira para mostrar a raridade no verso.", href: "/eu#minhas-cartas", cta: "Ver minhas cartas" },
      { visual: "mercado", title: "Mercado e venda rápida", text: "Venda skins para jogadores de todas as peladas ou faça uma venda rápida. A repetida de pacote fica guardada para vender.", href: "/loja/mercado", cta: "Ir para o Mercado" },
      { visual: "objetivos", title: "Objetivos do mês", text: "Um objetivo fácil, um médio e um difícil. Cumpriu, ganha um pacote: quanto mais difícil, melhor.", href: "/objetivos", cta: "Ver os objetivos" },
      {
        visual: "lista",
        title: "Também chegou",
        text: "Outras mudanças do mês.",
        items: [
          ["Comunidade", "Veja outras peladas, rankings e perfis"],
          ["OVR de carreira", "O OVR passa a refletir suas últimas 5 rodadas"],
          ["Desempate dos prêmios", "Regra clara quando a nota empata"],
          ["Corrigir a lista da rodada", "O organizador ajusta antes de as notas abrirem"],
          ["Termos e privacidade", "Aceite no primeiro acesso"],
        ],
      },
    ],
  },
];

export const LATEST_PATCH_NOTES = PATCH_NOTES[0];
