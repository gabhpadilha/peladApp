# Design System - Cancha Club

Decisões visuais e de UX do projeto. Os tokens ficam no `app/globals.css`; este arquivo explica o porquê e as regras de uso. A direção é viva: ajuste aqui quando uma decisão mudar.

## 🎨 Direção visual

- **Só tema escuro.** Os valores escuros ficam direto em `:root`, e o `<html>` leva `class="dark"` para os `dark:` dos componentes do shadcn continuarem funcionando. Não crie tokens de modo claro; se ele vier no futuro, entra como novo bloco sem mexer nos componentes.
- **Fundo** quase preto com leve tom verde-gramado (`--background`, `--card`).
- **Acento principal verde-lima** (`--primary`): CTAs, progresso, foco, slider ativo. Não use para decoração.
- **Cores de raridade são o único elemento "brilhante/metálico" da UI.** Fora das cartas, a interface é neutra + lima.
- `--success` (▲ OVR subiu) e `--destructive` (▼ OVR caiu).

## 🧰 Base de usabilidade (Fase 1 da revisão geral, 2026-11-04)

Resultado da revisão crítica de UI/UX e de textos (relatórios por tela e prioridades nas conversas daquele dia). Regras que valem para toda tela nova:
- **Toque de 44 px no celular:** `Button` tem `h-11` (default, lg e icon), `h-10` (sm) e `h-9` com área estendida de 44 px (xs); do `sm:` em diante voltam aos tamanhos compactos. Chips, seletores e passos de contagem também: `h-11`. `<select>` com `text-base` (menos de 16 px faz o iPhone dar zoom).
- **Piso de 12 px** em texto que o usuário precisa ler (`text-xs`); nada de `text-[10px]`/`[11px]` fora da carta, e não use `text-muted-foreground` com transparência (`/60`) em valores.
- **Globais no `globals.css`:** anel de foco visível, `prefers-reduced-motion` (animações e transições viram instantâneas), `touch-action: manipulation` e sem o realce cinza do toque.
- **Erros de ação:** nunca técnicos (chave, "inválido", "servidor"); o detalhe vai para `console.error` e o usuário recebe a saída ("Confira a conexão", "Chame o organizador").
- **Vocabulário:** nota (o que se dá ao colega; "voto" só no Gol da Rodada), carta (nunca "cartinha"), rodada, "Voltar ao Início", Administrador (quem cria conta e redefine senha), organizador (cria e fecha rodadas).
- **Carta de prêmio x skin (2026-12-04, pedido do dono do app: "separar bem essas duas coisas"):** **sua carta** é a carta do jogador (OVR atual); **skin** é a customização dela (vem de pacote, Loja ou Mercado, fica em **Eu → Minhas skins** e veste a carta em todo o app); **pacote de skins** só traz skin; **insígnia** é o que se ganha jogando (Melhor Jogador, Time do Mês…; desde 2026-12-05, antes "carta de prêmio"), marca o momento e fica na **Coleção** (nunca "carta especial" nem "carta de prêmio"); o fim da rodada é a **premiação** (botão "Revelar os vencedores", decisão do dono do app em 2026-12-06; nunca "abrir o pacote").
- **Revisão geral concluída** (fases 1 a 4; estado vazio e erro em `components/state-panels.tsx`, títulos em `components/section-title.tsx`, `app/error.tsx`): detalhes e o que sobrou em `setor-interface`.

## 🔤 Tipografia

- `font-display` (Barlow Condensed 600/700/800): OVR, apelidos, siglas de atributo, títulos curtos, números grandes.
- `font-sans` (Geist): texto corrido, labels, botões.
- Números de OVR/atributos sempre com `tabular-nums`.

## 🗂️ Onde está o resto (organização por setores, 2026-11-30)

Este arquivo carrega em toda conversa, então ficou só com o que vale para toda tela. O resto mudou de lugar, palavra por palavra, para o `conhecimento.md` de cada setor:

- **Marca, logo, ícone do app e moeda** → `.claude/skills/setor-marketing/`
- **Cartas** (`CanchaCard`, roupas, skins, raridade, prêmios, temas, verso, pacote, Loja premium) → `.claude/skills/setor-cartas/`
- **Telas, navegação, Home, atleta, Eu, Elenco e foto do jogador** → `.claude/skills/setor-interface/`
- **OVR, mesa tática, gols, tela de notas, fechamento da rodada e Draft** → `.claude/skills/setor-rodada/`
- **Loja, Black Friday, Mercado** → `.claude/skills/setor-economia/`

Antes de criar UI, leia também o setor do assunto.
