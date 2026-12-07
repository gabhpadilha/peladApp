---
name: passagem
description: Escrever a passagem de uma sessão para outra (handoff) quando a conversa ficou longa, o assunto mudou, o agente começou a esquecer ou repetir coisas, ou o dono pedir "continua numa sessão nova". Também para ler a passagem no começo de uma sessão que continua um trabalho.
---

# Passagem de sessão

Sessão longa piora as respostas (instruções velhas, becos sem saída e saída de ferramenta se acumulam). A saída é abrir sessão nova mais cedo, e isso só funciona se a nova souber onde a outra parou.

## Escrever

Salve em `~/.claude/projects/-home-gabriellinux-projetoFut-peladApp/passagens/AAAA-MM-DD-<assunto>.md` (fora do Git e igual para todas as worktrees). No máximo uma página:

```
# <assunto> · AAAA-MM-DD
Branch/worktree: ...   Setor(es): ...
## Decidido (e por quê)
## Feito
## Falta (em ordem)
## Arquivos que importam
## Tentado e não deu certo (e por quê)
## Esperando o dono
```

- Decisão do dono que deve durar vai também para o `decisoes.md` do setor; a passagem é só para a próxima sessão.
- Diga ao dono o caminho do arquivo e a frase para abrir a sessão nova: "Leia a passagem <caminho> e continue".

## Ler

No começo da sessão nova: leia a passagem, o `SKILL.md` dos setores dela e confira o estado (`git log`, `git status`) antes de seguir; se algo não bate com a passagem, pergunte. Quando o trabalho terminar, apague a passagem.
