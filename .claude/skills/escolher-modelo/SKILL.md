---
name: escolher-modelo
description: Escolher o modelo de cada subagente antes de chamá-lo (Haiku, Sonnet ou Opus), para gastar menos tokens sem perder qualidade. Use sempre que a Direção for chamar um subagente (Agent), mandar trabalho para outra sessão, ou quando o dono perguntar qual modelo usar numa tarefa.
---

# Escolher o modelo do subagente

Pedido do dono do app (2026-12-07): "às vezes eu fico usando o Opus e a tarefa não necessita". Modelo mais forte custa mais e demora mais; o certo é o **mais simples que faz o trabalho bem**. Ao chamar `Agent`, passe sempre o `model` desta tabela (o dono autorizou: esta skill é a instrução explícita para isso).

| Modelo | Quando | Exemplos do projeto |
|---|---|---|
| `haiku` | Trabalho mecânico, com resposta conferível e sem decisão | achar arquivos e trechos (Explore), listar o que usa uma função, ler e resumir arquivos, conferir se um caminho existe, rodar type-check/lint/build e relatar, troca de texto já decidida em vários arquivos, extrair dados de um JSON ou log |
| `sonnet` | O dia a dia: seguir um padrão que já existe, com algum julgamento | implementar tela ou ajuste seguindo o setor, pesquisa na web com fontes, faxina dos setores, textos e posts dentro do guia de marca, montar carta pelas receitas, escrever teste, revisão de código comum, revisão do dia |
| `opus` | Errar custa caro ou exige raciocínio longo | migration, RLS e funções do banco, segurança e chave secreta, bug difícil (ou que já falhou uma vez), plano de função nova que mexe em vários setores, mudança na conta do OVR ou dos prêmios, revisão final de algo arriscado |

## Regras

1. **Na dúvida entre dois, comece pelo mais simples** quando o resultado for fácil de conferir (a Direção confere antes de mostrar ao dono). Quando não for fácil de conferir (segurança, banco, contas), use o mais forte.
2. **Subiu um degrau se falhou:** se o subagente voltou errado ou incompleto, refaça com o modelo seguinte e diga isso no resumo ao dono. Se o mesmo tipo de tarefa falhar duas vezes num modelo, registre aqui na tabela (com data) para não repetir.
3. **Os subagentes de `.claude/agents/` já têm modelo fixo** no próprio arquivo (`model:`). Só passe outro se a tarefa fugir do padrão deles (ex.: uma auditoria só de lista de dependências pode ir em `sonnet`).
4. **Trabalho grande em pedaços:** divida em uma parte de raciocínio (`opus` ou `sonnet`, que decide o que fazer) e partes mecânicas (`haiku`, que aplicam). Ex.: o plano da faxina em `sonnet`, a troca de vocabulário em 30 arquivos em `haiku`.
5. **Peça só o resumo de volta.** O subagente devolve o resultado em poucas linhas, não o arquivo inteiro: é isso que economiza tokens na conversa principal.
6. **A conversa principal (a Direção) usa o modelo que o dono escolheu no app.** Sugestão ao dono: Sonnet no dia a dia; Opus quando for planejar algo grande ou mexer no banco. A Direção não troca o próprio modelo sozinha.

## Ao terminar

No resumo ao dono, diga em uma linha qual modelo cada subagente usou (ex.: "busca em Haiku, implementação em Sonnet").
