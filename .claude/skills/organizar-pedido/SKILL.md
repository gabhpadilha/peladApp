---
name: organizar-pedido
description: Transformar um pedido solto do dono do app (áudio transcrito, várias ideias juntas, "quero algo tipo...") num pedido claro antes de começar. Use quando o pedido for grande, vago, tocar mais de um setor, ou for mandado para outra sessão ou subagente.
---

# Organizar o pedido

Pedido de uma linha dá resultado mediano: falta contexto, não modelo. Antes de trabalho grande, monte o pedido neste formato e mostre ao dono.

```
Objetivo: o que ele quer e por que importa (nas palavras dele)
Setor: quais setores (e skills) carregar
Contexto: o que já existe, arquivos e decisões a ler primeiro
Pronto é: o resultado exato (tela, arquivo, vídeo), formato e tamanho
Evitar: o que já foi recusado (recusados.md do setor) e o que ele disse que não quer
Como conferir: como testar antes de mostrar (type-check, lint, build, print no celular, teste do banco)
```

## Passos

1. Leia o `SKILL.md` do setor e procure no `recusados.md` e no `decisoes.md` o que já foi tentado sobre o assunto. O que já foi recusado vai em **Evitar**, para não oferecer de novo a ideia que ele rejeitou.
2. Preencha o formato com o que ele disse, sem inventar. O que faltar vira pergunta.
3. Faça **até 5 perguntas**, as que mudam o resultado, de preferência com `AskUserQuestion`. Pergunte antes de começar: é aí que o buraco sai barato.
4. Para pedido grande, depois do ok: diga o que faria diferente se o projeto fosse seu e o que ele pode estar esquecendo. Discordar de propósito vale mais que concordar.
5. Pedido que vai para outra sessão ou subagente: mande o pedido completo, não um resumo. Teste: alguém sem nada desta conversa faria o trabalho só com ele?

## Quando o resultado errar

Corrija o pedido (e o arquivo do setor que faltou), não só o resultado. O pedido melhorado fica para a próxima vez.
