---
name: limpeza-setores
description: Faxina da memória do projeto. Use quando o dono pedir "faxina", "limpeza dos setores", "revisar a memória", uma vez por semana, ou quando um agente achar dois arquivos que se contradizem.
---

# Limpeza dos setores

Fatos envelhecem e arquivos passam a discordar. O agente lê esses arquivos em todo trabalho; arquivo velho ou longo demais faz ele errar ou deixar passar o que importa.

## O que ler

- `CLAUDE.md`, `.claude/rules/*.md`
- `.claude/skills/setor-*/` (todos os arquivos)
- A memória automática: `~/.claude/projects/-home-gabriellinux-projetoFut-peladApp/memory/`
- `.claude/agents/*.md`

## O que procurar

1. **Velho:** fato que o código já desmente (confira com grep antes de acusar: nome de arquivo, função, migration).
2. **Contradição:** dois arquivos dizendo coisas diferentes (ex.: `conhecimento.md` x `decisoes.md` mais nova, setor x `CLAUDE.md`).
3. **Duplicado:** a mesma regra em dois lugares; fica num só, com apontamento do outro.
4. **Comprido:** arquivo com mais de ~1 página (≈80 linhas). Proponha dividir por subassunto (ex.: `conhecimento-ovr.md`) e mover histórico ("antes era...") para o `decisoes.md`.
5. **Faltando:** setor sem `conhecimento.md`, decisão citada sem registro.

## Como entregar

- Uma lista, por arquivo: o problema, a prova (trecho e `arquivo:linha`) e a mudança proposta.
- **Não mude nada antes do ok do dono**, item por item. Nunca apague decisão: o que mudou vira registro novo com data.
- Depois do ok: aplique, registre no `decisoes.md` do setor ("faxina de AAAA-MM-DD: o que mudou") e siga o ciclo de sempre (commit na branch, "Faço push direto na main?").
