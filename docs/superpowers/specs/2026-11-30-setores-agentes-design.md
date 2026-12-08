# Cancha Club por setores: design

Data: 2026-11-30. Conversa com o dono do app na mesma data. Organograma de rascunho aprovado: https://claude.ai/artifact/NZqRQNXaCQzTHrb1qEZyoh

## Por que

O Cancha Club ganhou Instagram, página de apresentação e preço (R$ 59,90 por pelada). O dono sabe operar um cliente novo (cadastrar no `/admin` e liberar). O que falta é **parecer empresa**:

1. **Padrão.** Para o dono, premium é olhar para qualquer peça (post, carta, tela, vídeo) e reconhecer a marca: as mesmas fontes, o mesmo jeito de montar imagem e a mesma voz, sempre. Hoje o único carrossel e o logo foram feitos em conversas soltas, e o que se decidiu ali se perdeu (o carrossel nem está no repositório).
2. **Organização visível.** O dono quer abrir o projeto e ver a empresa: "este é o marketing, e tudo que decidimos de marketing está aqui". Hoje tudo mora num `CLAUDE.md` que virou um diário de decisões, lido inteiro em toda conversa, até para fazer uma legenda.
3. **Separar o pessoal da empresa, aos poucos.** Hoje o Pix e o WhatsApp do negócio são os pessoais do dono.

**Referências de marca do dono:** Nike, Adidas, Puma, New Balance (refino: pouco na tela, tudo com intenção); **NBA** (esporte como negócio e entretenimento: quem nem entende de basquete vê que é premium, colorido e com personalidade); colecionáveis da NBA (carta assinada, objeto único); EA FC como referência **de produto** (cartas, OVR, pacotes), nunca citada em público; e o que ele garimpa no Dribbble, no Pinterest e no Behance. Resumo de trabalho: **"padrão NBA"**.

## Como o dono quer trabalhar

- Fala **só com o Claude da conversa (a Direção)**. A Direção identifica o assunto, carrega o setor certo, chama subagentes quando o trabalho é pesado, junta o resultado e cobra o padrão.
- Cada setor tem que ser **especialista de verdade**: abastecido com skills externas, MCPs e referências.
- O dono entra com o olho de design, as referências e a palavra final. Ele depende 100% do Claude para produzir, então o setor **entrega o material pronto** (carrossel, legenda, vídeo), não só conselho.

## Objetivos

- Um setor por assunto, cada um com a **casa própria**: o conhecimento, as regras, as decisões com data, as referências e o que foi recusado.
- Um **mapa dos setores** curto no `CLAUDE.md`, que a Direção usa para encaminhar.
- `CLAUDE.md` e `design-system.md` enxutos: só o que vale para todo o projeto.
- **Guia de marca** escrito (o "padrão"), aprovado pelo dono, que vale para todo material de fora.
- Cada setor abastecido com as skills externas e os MCPs que valem a pena, escolhidos com o dono.

## Fora do escopo

- Nenhuma mudança de função ou visual no app.
- Nenhuma ferramenta paga (a regra "projeto sem custos" continua valendo; contratar serviços pagos é assunto do setor de Serviços, decidido caso a caso com o dono).
- Abrir CNPJ, conta PJ ou número comercial: o setor organiza e orienta, mas quem executa é o dono.

## O que seria um fracasso, mesmo funcionando

- **Perder uma decisão ao mudar de lugar.** Todo parágrafo que sai do `CLAUDE.md` ou do `design-system.md` tem que cair em algum setor, palavra por palavra ou resumido sem perder fato, data ou motivo.
- **Setores que se sobrepõem.** Duas casas dizendo coisas diferentes sobre o mesmo assunto.
- **Especialista genérico.** Uma skill de marketing que serviria para qualquer empresa. Tem que falar do Cancha Club, das referências do dono e do que já foi feito.
- **Burocracia.** O dono pede "faz a legenda desse post" e recebe a legenda, sem ter que chamar setor pelo nome.

## Decisões do dono

- Agrupar **por assunto**, não por tela do site (Rodada e Economia do jogo, e não "o cara do Mercado" e "o cara da Loja").
- Os 10 setores do organograma, inclusive o Atendimento:
  - **Produto:** Estúdio de cartas, Rodada, Economia do jogo, Interface, Engenharia.
  - **Empresa:** Marca e marketing (prioridade), Financeiro, Jurídico, Serviços e fornecedores, Atendimento.
- O Estúdio de cartas ganha casa própria (a skill `cartas-cancha` hoje está desorganizada).

## Como fica (decisões do Claude, para o dono conferir)

### A casa de cada setor é uma skill

Cada setor é uma pasta em `.claude/skills/setor-<nome>/`. O prefixo `setor-` agrupa todos juntos na listagem, e assim a organização fica visível.

```
.claude/skills/setor-marketing/
  SKILL.md        quem é o setor, quando usar, regras de ouro, e o índice dos arquivos abaixo
  decisoes.md     decisões com data e motivo, a mais nova em cima
  recusados.md    o que o dono testou e recusou, para não repetir
  referencias.md  links e descrições das referências do dono
  ...             arquivos próprios do setor (ex.: guia-de-marca.md, posts/)
```

- O `SKILL.md` fica curto (até ~150 linhas) e diz **quais arquivos ler para cada tipo de pedido**. Os detalhes ficam nos arquivos ao lado, lidos só quando o pedido precisa.
- **Skill, e não subagente, como base**, porque a skill carrega na própria conversa: a Direção continua sabendo tudo o que foi conversado, e custa menos.

### Os setores e o que cada um recebe

| Setor | Pasta | Leva de hoje | Começa novo |
|---|---|---|---|
| Estúdio de cartas | `setor-cartas` | toda a `cartas-cancha`; do `design-system.md`, as seções de carta, roupas, skins, raridade, prêmios, temas, verso e pacote; do `CLAUDE.md`, as cartas de Natal, Destino e épicas; `docs/calendario-eventos.md` (referenciado, não movido) | índice das skins com raridade, evento e status (no ar, guardada, recusada) |
| Rodada | `setor-rodada` | do `CLAUDE.md`: rodadas, sorteio, mesa tática, notas, votação rápida, gols, fechamento, média aparada, posição na rodada, punição, prêmios da rodada; do `design-system.md`: mesa tática, tela de notas, gols, Draft | |
| Economia do jogo | `setor-economia` | XP, nível, CanchaCoins, Loja, pacotes, mercado, venda rápida, cópias extras, objetivos, prêmios do mês, pacote de boas-vindas, ranking por pontos, OVR de carreira | tabela única de preços e valores com o porquê de cada um |
| Interface | `setor-interface` | o resto do `design-system.md` (direção visual, base de usabilidade, tipografia, telas, navegação, foto do jogador) | aponta para as skills de UI e animação que já existem |
| Engenharia | `setor-engenharia` | Supabase (clients, schema, RLS, advisors, migrations, `fetchAllRows`), recorte de fundo, `onnxruntime`, gotchas do Next 16, iPhone/WebKit, auditoria de 12/11, push, multi-pelada | |
| Marca e marketing | `setor-marketing` | logo e marca ("Quadra vazada"), apresentação (`/apresentacao`), vídeo manifesto, patch notes, regra de não citar marcas de terceiros nem nomes reais | **guia de marca**, pasta de referências, arquivo de posts publicados, formatos (carrossel, story, reels) |
| Financeiro | `setor-financeiro` | preço do plano, "projeto sem custos" | planilha de custos mensais e de clientes (pelada, plano, desde quando, pago) |
| Jurídico | `setor-juridico` | termos, privacidade, aceite e versão, LGPD e exclusão de conta, domínio, INPI pendente, revisão da advogada pendente | checklist de formalização (CNPJ, contrato com a pelada, termos de cobrança) |
| Serviços e fornecedores | `setor-servicos` | Supabase, Vercel, domínio (Registro.br, expira em 04/11/2027), ImprovMX, Hugging Face, remove.bg (muda em 1º/12/2026), Gemini | tabela de serviços: plano, custo, limite, renovação, o que fazer se acabar |
| Atendimento | `setor-atendimento` | criação de pelada no `/admin`, contato por WhatsApp e e-mail | roteiro do primeiro contato, boas-vindas ao organizador, perguntas frequentes |

Quando um trecho servir a dois setores, ele mora **num só** e o outro aponta para ele.

### O que fica no `CLAUDE.md`

- O contexto do projeto em poucas linhas (o que é, para quem, mobile-first, foco "fantasy da pelada").
- Tech stack, comandos, arquitetura, code style, variáveis de ambiente, workflow e versionamento.
- "Como trabalhar com o dono do app" (inteiro, vale para todos).
- **Mapa dos setores**: uma tabela com o assunto, as palavras que indicam o setor e a pasta.
- **Regra da Direção:** antes de trabalhar num assunto, carregar a skill do setor; decisão nova do dono vai para o `decisoes.md` do setor, com data e motivo, e não mais para o `CLAUDE.md`; pedido que toca dois setores carrega os dois.
- "Próximos passos" vira uma lista curta apontando para o setor de cada item.

O `design-system.md` continua carregando sozinho, mas só com o que vale para toda tela: tema, paleta, tipografia e a base de usabilidade. O resto vai para Interface e Cartas.

### Subagentes (`.claude/agents/`), só para trabalho pesado e isolado

- `pesquisa-servicos`: compara fornecedores e planos (preço, limites, cotas grátis, migração) e devolve uma tabela com fontes.
- `auditoria-engenharia`: auditoria de segurança e desempenho, no molde da de 12/11, e devolve um relatório.
- `pesquisa-marketing`: pesquisa referências, concorrentes e formatos, e devolve um resumo com links.
- `montagem-cartas`: roda os scripts de montagem de peças (sharp, Python) e devolve as prévias.

Cada subagente começa pela leitura do `SKILL.md` do seu setor e nunca decide sozinho o que é do dono. Ninguém publica, faz push na `main`, aplica migration nem gasta dinheiro.

### Guia de marca (o "padrão")

O primeiro entregável do setor de marketing, em `setor-marketing/guia-de-marca.md`, com prévias visuais para aprovação:

- A marca em uma frase e em um parágrafo, e o que o Cancha Club **não é**.
- Tom de voz: como fala, palavras que usa e que evita (o vocabulário do app já existe: nota, carta, rodada, organizador).
- Logo: versões, espaço de respiro, fundos permitidos, o que não fazer.
- Cores e fontes: as do app (fundo `#0b130f`, lima, Barlow Condensed e Geist), com o uso em posts.
- **Grade dos formatos:** carrossel 1080 × 1350, story e reels 1080 × 1920; margens, onde ficam o título, a carta e o logo, e quantos slides.
- Como mostrar as cartas, as telas do app (moldura de celular ou não) e as pessoas (sempre nomes e dados inventados).
- Proibições: marcas de terceiros, nomes de amigos e jogadores reais, preço chamativo.
- As referências do dono e o que tirar de cada uma.

Os templates do carrossel e do story são feitos **em código**, com os componentes reais do app e renderizados quadro a quadro como os vídeos dos patch notes e do manifesto, para todo post sair igual. O carrossel que já foi postado é refeito no padrão, para servir de modelo.

### Skills externas e MCPs

Para cada setor, a Direção pesquisa (com `find-skills` e os registros de MCP) e leva ao dono uma lista curta: o que é, de quem é, licença, custo e o que traria. **Só entra o que for gratuito, com código à vista e aprovado pelo dono.** A skill instalada é lida antes de entrar. Já conectados nesta conta: Figma, Notion, Supabase, Vercel e GitHub. Candidatos a olhar: ferramentas de Instagram e Meta (leitura de métricas), de planilha e financeiro, e de escrita de copy.

## Ordem de implantação

1. **Esqueleto:** criar as 10 pastas, mover o conteúdo, enxugar o `CLAUDE.md` e o `design-system.md` e escrever o mapa. Entrega também uma **lista de conferência** (cada trecho de origem → setor de destino) para o dono ver que nada se perdeu.
2. **Marca e marketing:** guia de marca com prévias, templates do carrossel e do story, refazer o primeiro post, pesquisa de skills e MCPs do setor.
3. **Estúdio de cartas:** arrumar a casa (índice de skins, receitas, recusados), a partir da `cartas-cancha`.
4. **Serviços e Financeiro:** a tabela de serviços com os planos pagos possíveis do Supabase e da Vercel, a planilha de custos e de clientes e o caminho de separação (CNPJ, conta PJ, Pix da empresa, número comercial), em passos.
5. **Jurídico e Atendimento.**
6. **Subagentes** e skills externas dos outros setores.

Cada fase termina com o pedido de aprovação e o "Faço push direto na main?", como sempre.

## Decisões do Claude na revisão (para o dono conferir)

- A `cartas-cancha` passa a se chamar `setor-cartas`. O nome antigo some, e o `CLAUDE.md` e o `design-system.md` passam a apontar para o novo.
- **Imagens e vídeos não ficam dentro das pastas de skill.** Ficam em `docs/marca/` (posts publicados, referências salvas) e em `docs/cartas/` (que já existe); a skill só aponta para eles.
- Os templates de post ficam em `scripts/marca/`, renderizados com o Playwright como os vídeos.

## Dados de clientes e de cobrança (decidido com o dono em 2026-11-30)

- **Ficam no banco do próprio app, vistos e mexidos pelo `/admin`.** Nunca no repositório (dado pessoal no histórico do Git não sai mais, o que é ruim para a LGPD), nem no Notion ou numa planilha. Separados do app, eles saem de sincronia com quem tem acesso, e é aí que se cobra errado ou se deixa de liberar alguém.
- O motivo do dono: "cobrar errado ou não liberar acesso é queimação de cara". Com a cobrança e o acesso no mesmo lugar, o painel mostra quem está em dia, quem vence e quem está atrasado, e suspender e reativar é o mesmo botão.
- Isso é **um projeto à parte** (muda o app e o banco), com design próprio, na fase 4. Até lá, com poucos clientes, o contato e as observações continuam em `group_private` (que só a chave secreta lê). O setor Financeiro guarda só as regras (preço, vencimento, carência), nunca os dados de clientes.

## O que fica com quem implementa

- Os nomes exatos dos arquivos dentro de cada pasta, além dos fixos (`SKILL.md`, `decisoes.md`, `recusados.md`, `referencias.md`).
- Em que setor cai um trecho limítrofe, desde que fique num só, com apontamento do outro.
- A redação das `description` das skills, que precisam fazer a Direção carregar o setor certo pelo assunto do pedido.

## Melhorias de 2026-12-06 (guia "How to get dangerously good with AI agents")

O dono pediu para comparar a organização com o guia e aplicar o que faltava ("começa a aplicar essas regras então").
- **Memória automática corrigida:** saiu a ordem velha "UI com mocks antes do cadastro".
- **`rules-global.md` enxugado** de 470 para ~70 linhas: carregava em toda conversa um modelo genérico (Prisma, Drizzle, Sentry, React Query) que o projeto não usa; ficou o padrão real (Supabase, `requireUserId`, erro amigável).
- **Quatro skills da Direção:** `organizar-pedido`, `passagem`, `limpeza-setores`, `revisao-do-dia` (citadas no `CLAUDE.md`).
- **Ficou para depois:** dividir os arquivos de setor com mais de uma página (feito pela `limpeza-setores`, com o ok do dono), o primeiro eval (cartas ou patch notes) e agendar a revisão do dia.
- **2026-12-07:** faxina aplicada nos 10 setores (commit f02c962) e primeiro eval em `evals/memoria-setores/` (20 casos + 5 guardados; 20/20 na primeira rodada). A revisão do dia ficou agendada às 23h07 só dentro da sessão da Direção (some quando ela fecha; dura no máximo 30 dias).
- **2026-12-07 · pasta principal atualizada e modelo por subagente.** O dono perguntou se o chat novo já funciona como Direção. Achado: as skills e os subagentes de uma sessão vêm da pasta principal do projeto no PC, que estava parada na 3.38.0 (12/11, antes dos setores); por isso nenhuma sessão via os `setor-*` como skill nem os 4 subagentes. Atualizada com `git pull` e `npm install` (com o ok do dono); na mesma hora a sessão passou a listar os setores. **Regra:** depois de todo push na `main`, a Direção atualiza a pasta principal (`git -C ~/projetoFut/peladApp pull --ff-only`), senão as sessões novas voltam a ficar velhas. Pedido seguinte do dono ("tarefa que não necessita de um Opus"): skill `escolher-modelo` (Haiku para o mecânico, Sonnet no dia a dia, Opus para banco, segurança e o arriscado) e `model:` em cada subagente (auditoria em Opus; pesquisas e montagem de cartas em Sonnet).
