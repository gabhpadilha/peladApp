---
name: setor-servicos
description: Setor Serviços e fornecedores do Cancha Club. Use para escolher, comparar, contratar ou trocar serviços: banco de dados (Supabase e planos pagos), hospedagem (Vercel), domínio e DNS (Registro.br), e-mail (ImprovMX), Hugging Face, remove.bg, Gemini, número comercial do WhatsApp, cotas grátis, limites, renovações e o que fazer se um serviço acabar.
---

# Setor: Serviços e fornecedores

Os fornecedores do Cancha Club: o que usamos, quanto custa, até onde vai o plano e quando renova. Como o código usa cada serviço é da Engenharia.

## O que ler

- `conhecimento.md`: domínio e DNS.
- Recorte de foto (Hugging Face, remove.bg, MODNet): `setor-engenharia/conhecimento-recorte-push-pwa.md` e `docs/pesquisa-recorte-gratuito.md`.
- E-mail de contato (ImprovMX): `setor-juridico/conhecimento.md`, parágrafo "Pedido de exclusão da própria conta".
- Supabase e Vercel: `CLAUDE.md` (Tech Stack) e `setor-engenharia/`.
- Busca de marca no INPI: `setor-juridico/conhecimento.md` (Pendências).

## Subagente deste setor

`pesquisa-servicos` (`.claude/agents/pesquisa-servicos.md`): chame para o trabalho pesado e isolado do setor; ele devolve o resultado e a Direção decide com o dono e registra aqui.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: regras e decisões até 2026-11-30, movidas palavra por palavra do `CLAUDE.md` e do `design-system.md`.
- `decisoes.md`: decisões a partir de 2026-11-30, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- Hoje o projeto é sem custos: nada pago sem o ok do dono, nem barato por uso.
- Comparar sempre com fonte e data: preço, limite do plano grátis, o que acontece ao estourar, como sair.
- Datas que importam: domínio expira em 04/11/2027. O remove.bg passaria para a Leonardo.Ai em 1º/12/2026: a data passou e não foi conferido se o plano grátis continua (teste e registre em `decisoes.md`).

## Ao terminar um pedido deste setor

- **Decisão nova do dono** (aprovou, pediu, mudou uma regra): registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou no código. Se ela muda algo do `conhecimento.md`, corrija lá também, para os dois não se contradizerem.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Referência nova que o dono mandou:** anote em `referencias.md` o link ou a descrição e o que aproveitar dela.
- Não acrescente decisões no `CLAUDE.md` nem no `design-system.md`: lá fica só o que vale para todo o projeto.
- Assunto de outro setor: carregue também a skill dele (veja o mapa no `CLAUDE.md`).
