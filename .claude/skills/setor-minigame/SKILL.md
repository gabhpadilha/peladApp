---
name: setor-minigame
description: Setor Minigame do Cancha Club. Use para tudo do minigame 3D de pênalti e falta no navegador: jogabilidade e controles (gesto na tela, barra de força, barra de perfeito), física da bola, goleiro, barreira e rede, câmera, visual e efeitos, som, modelos 3D e animações (Blender), desempenho no celular, testes de equilíbrio, recompensa em CanchaCoins e a entrada do minigame no app.
---

# Setor: Minigame

O minigame de chute: um jogo 3D de pênalti e falta, no navegador do celular, para dar motivo de abrir o app nos dias sem jogo. Hoje é um **protótipo fora do app** (`docs/prototipos/minigame-chute/`), numa branch separada. A recompensa em CanchaCoins é da Economia; a entrada no app (tela, navegação) é da Interface; o servidor que confere o resultado é da Engenharia.

## O que ler

- `conhecimento.md`: o que o minigame é hoje, as regras de física e de jogo e os números de equilíbrio.
- `decisoes.md`: o que o dono decidiu, a mais nova em cima.
- `docs/prototipos/minigame-chute/IDEIAS.md`: a lista viva de ideias do dono.
- `docs/prototipos/minigame-chute/LEIA.md`: como abrir o protótipo.

## Skills instaladas para este setor (2026-12-19)

As regras deste setor vencem as skills externas. Carregue só a que serve à tarefa.

| Tarefa | Skill |
|---|---|
| Visão geral, ordem do trabalho (jogável primeiro, polimento depois) | `threejs-game-director` |
| Estrutura do jogo, controles, câmera, física, pontuação | `threejs-gameplay-systems`, `physics-tuning`, `camera-systems` |
| Toque, gesto e mira | `threejs-interaction` |
| Sensação do chute (tremida, congelamento, câmera lenta) | `game-feel` |
| Visual (luz do estádio, gramado, materiais) | `threejs-aaa-graphics-builder` |
| Efeitos (rastro da bola, impacto na trave e na rede) | `threejs-aaa-vfx-builder` |
| HUD, barras e botões no celular | `threejs-game-ui-designer` |
| Goleiro e barreira com esqueleto: animação e `.glb` | `threejs-animation`, `threejs-gltf-loading`, `threejs-asset-pipeline` |
| Modelo 3D a partir de imagem, no Blender do PC do dono | `blender-image-to-3d` e as `blender-*` |
| Tela preta, erro, lentidão | `threejs-debug-profiler` |
| Testes no navegador e prints de celular | `threejs-qa-release`, `webapp-testing` |

As skills `threejs-3d-generator`, `threejs-image-generator` e `threejs-audio-generator` usam serviços pagos (Tripo, Gemini, ElevenLabs): **não configure chaves**. O projeto é sem custos; use os caminhos locais delas.

## Modelo de cada tarefa (com a skill `escolher-modelo`)

| Tarefa do minigame | Modelo |
|---|---|
| Rodar testes, tirar prints, medir FPS, conferir arquivos | `haiku` |
| Ajustar controles, câmera, HUD, efeitos, animação seguindo o que existe; testes de equilíbrio | `sonnet` |
| Física nova, goleiro e IA, regra de recompensa, segurança do resultado (anti-trapaça), plano de entrar no app | `opus` |

## Subagente deste setor

`teste-minigame` (`.claude/agents/teste-minigame.md`, Sonnet): roda centenas de chutes simulados e tira prints no tamanho do celular, e devolve os números (gols, defesas, trave, fora). Não muda o jogo.

## Arquivos deste setor

- `SKILL.md`: este arquivo.
- `conhecimento.md`: o estado atual do minigame.
- `decisoes.md`: decisões do dono, a mais nova em cima.
- `recusados.md`: o que o dono testou e recusou.
- `referencias.md`: referências do dono e o que aproveitar delas.

## Regras de ouro

- **Fora do app até o dono aprovar.** O protótipo vive em `docs/prototipos/minigame-chute/` e na branch de trabalho; nada vai para a `main` sem o ok.
- **Jogável primeiro, bonito depois:** o chute tem que ser gostoso antes da arte. Toda mudança de mecânica é testada no celular (prévia no link) antes de seguir.
- **Vale menos que a partida real.** OVR só vem das notas; o minigame dá no máximo CanchaCoins (e talvez XP), com limite por dia (Economia).
- **Não confiar no placar do celular:** quando entrar no app, o servidor confere o resultado (Engenharia).
- **Sem cópia de jogo existente:** a vibe de jogo de console é bem-vinda, mas sem nome, visual ou personagens de outro jogo.
- **Medidas do futebol de campo** (decisão do dono): gol 7,32 × 2,44 m, pênalti a 11 m, barreira a 9,15 m.

## Ao terminar um pedido deste setor

- **Decisão nova do dono:** registre em `decisoes.md`, a mais nova em cima, com a data, a decisão, o motivo nas palavras dele e o que mudou. Se muda algo do `conhecimento.md`, corrija lá também.
- **O dono recusou algo:** anote em `recusados.md` o que foi, por que e o que ele preferiu.
- **Ideia nova do dono:** anote em `docs/prototipos/minigame-chute/IDEIAS.md`.
- **Referência nova:** anote em `referencias.md`.
- Assunto de outro setor (moedas, tela do app, banco): carregue também a skill dele.
