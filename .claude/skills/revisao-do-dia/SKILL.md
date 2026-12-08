---
name: revisao-do-dia
description: Ler as sessões do Claude de um dia e propor melhorias na memória e nas skills do projeto. Use quando o dono pedir "revisão do dia", "o que eu corrigi hoje", "o que dá para virar skill", ou numa rotina agendada à noite.
---

# Revisão do dia

O objetivo é que o dono não precise lembrar de atualizar tudo: o agente acha o que ele corrigiu e propõe; ele só aprova.

## Onde estão as sessões

`~/.claude/projects/-home-gabriellinux-projetoFut-peladApp*/*.jsonl` (a pasta principal e as das worktrees). Filtre pela data de modificação do arquivo e leia só as mensagens do dono (`"type":"user"` com texto, sem `tool_result`) e as respostas finais; ignore a saída de ferramenta, que é o grosso do arquivo. Para muitas sessões, mande um subagente ler e trazer só a lista.

## O que procurar

1. **Correção:** o dono disse que algo estava errado ("não é isso", "de novo", "eu já falei"). Por que o agente errou? Qual arquivo, se dissesse a coisa certa, teria evitado?
2. **Pedido repetido:** a mesma explicação dada duas vezes, no mesmo dia ou em dias diferentes. Falta no setor.
3. **Trabalho repetido à mão:** passos feitos mais de uma vez que podiam virar skill ou script.
4. **Recusa sem registro:** o dono recusou algo e não está no `recusados.md`.

## Como entregar

- Escreva `docs/agentes/propostas/AAAA-MM-DD.md`: cada item com a prova (sessão e frase do dono), o arquivo e a **mudança exata** proposta (texto a acrescentar ou trocar).
- **Não mude os arquivos de verdade.** O dono aprova de manhã; só então aplique e registre no `decisoes.md` do setor.
- Sem nada para propor: escreva só "nada a propor" com o número de sessões lidas.
