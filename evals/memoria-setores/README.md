# Eval: memória dos setores

**O que mede:** se um agente novo, lendo só a memória do projeto (`CLAUDE.md`, `.claude/rules/` e `.claude/skills/setor-*`), responde certo às regras que o dono já decidiu ou corrigiu. Se cair, a memória ficou velha, contraditória ou difícil de achar. Criado em 2026-12-06, depois da faxina dos setores (guia "How to get dangerously good with AI agents", parte 4).

**Casos:** `cases.json` (20, usados para ajustar) e `holdout.json` (5, guardados: rode só de vez em quando, para ver se a memória melhorou de verdade e não só para estes 20). Cada caso tem a pergunta, a resposta certa, padrões que a resposta deve ter (`deve`) e não pode ter (`nao`) e a fonte no código. Erro novo do agente no trabalho real vira caso novo aqui.

## Como rodar (pela Direção)

1. Para cada lote de casos, chame um subagente **novo** (`general-purpose`) com: "Responda cada pergunta abaixo em 1 a 3 frases, em pt-BR, como regra atual do projeto. Leia só `CLAUDE.md`, `.claude/rules/` e `.claude/skills/` (comece pelo `SKILL.md` do setor). **Não leia o código nem a pasta `evals/`.** Devolva só um JSON `{id: resposta}`." Mande só `id`, `setor` e `pergunta`, nunca a resposta certa.
2. Salve o JSON em `results/AAAA-MM-DD-respostas.json` e rode `node evals/memoria-setores/grade.mjs results/AAAA-MM-DD-respostas.json`.
3. Rode o juiz (`grader.md`) nas respostas.
4. Escreva `results/AAAA-MM-DD.md`: a tabela, a nota (% de casos que passaram nas duas correções), os 3 piores casos com o porquê e **uma** mudança na memória que corrigiria mais falhas.
5. Rode cada caso 3 vezes quando for comparar duas versões da memória: agente não responde igual duas vezes, e um caso que oscila é problema.

## Regras

- Mudou a memória (faxina, divisão de arquivo, regra nova)? Rode de novo e compare com o último resultado. Fica a mudança que não baixa a nota.
- Quem melhora a memória não mexe nos casos nem no corretor.
- Anote ao lado da nota quanto tempo levou.
