# Relatório da madrugada · minigame (2026-12-19 para 20)

Branch: `claude/minigame-blender-madrugada`. O jogo (`index.html`) não foi mexido: tudo aqui é arquivo para a sessão do dia encaixar.

| Tarefa | Situação |
|---|---|
| T1 · Rede | Pronta: 6 batidas simuladas, com prévia, vídeo e números |
| T2 · Batedor | Pronta: 5 chutes + `idle` em `assets/batedor.glb`, conferido no Three.js |
| T3 · Gramado | Pronta: 5 texturas, material pronto para o Three.js, conferido no navegador |

**O que ver primeiro:** `previas/batedor-pen_right.webp`, `previas/rede-cima_esq.webp`, `previas/gramado.webp`.

## Ferramentas
- O comando `blender` não existe no PC, mas há um Blender 5.3 como módulo do Python em `~/ferramentas/bpy`. Todos os scripts rodam com `~/ferramentas/bpy/.venv/bin/python`. Renderiza na RTX 2060 por CUDA (o OptiX não inicia no WSL).
- O Mixamo respondeu, já logado. Baixados 8 movimentos (em `bruto/fbx/`, fora do Git). Nada instalado.

## T2 · Batedor
**Arquivos:** `../assets/batedor.glb` (878 KB), `../assets/batedor.json` (4 KB), `batedor.py` (monta), `batedor-glb.mjs` (grava o `.glb`), `batedor-teste.html` (os 5 chutes lado a lado), `previas/batedor-*.webp`.

| Clipe | O que é | Passos | Começa (atrás / à esquerda da bola) | Corrida | Toca a bola em | Dura |
|---|---|---|---|---|---|---|
| `pen_left` | pênalti no canto esquerdo | 3 | 2,30 m / 0,63 m | 20° | 0,73 s | 1,50 s |
| `pen_right` | pênalti no canto direito | 3 | 2,12 m / 1,69 m | 46° | 1,03 s | 1,87 s |
| `pen_center_power` | pênalti no meio, forte | 3 | 3,28 m / 0,63 m | 14° | 0,97 s | 1,80 s |
| `fk_curl` | falta colocada, com curva | 5 | 3,83 m / 4,35 m | 52° | 1,77 s | 2,77 s |
| `fk_power` | falta forte | 5 | 4,81 m / 2,26 m | 32° | 1,57 s | 2,37 s |

Graus e "direita" são os de quem chuta. Para o canto direito ele começa bem mais aberto, como pedido.

**De onde veio cada um (Mixamo):** `pen_left` de "Soccer Penalty Kick"; `pen_right` de "Soccer Pass", o único com o pé bem aberto; `pen_center_power` e `fk_power` de "Strike Foward Jog"; `fk_curl` de "Chip", em que o pé varre de fora para dentro. A corrida é "Jog Forward". Em cima disso, por script: ângulo da corrida, giro do corpo, inclinação do tronco, pé de apoio virado para o canto e pés travados no chão.

**Como usar no jogo:**
1. Carregue `assets/batedor.glb`. É o mesmo personagem e esqueleto do `jogador.glb`.
2. Os clipes já têm a bola na origem e o gol em +Z: ponha o personagem **na posição da bola**, gire +Z para o meio do gol e toque o clipe. Não precisa mais da conta do `kickAvPlace`.
3. Para esperar parado, ponha o personagem em `idle_raiz` (posição e giro do JSON) com o `idle`; ele fica exatamente onde o chute começa.
4. A bola sai em `contato_s` (dividido pela velocidade de reprodução).

**Conferido no `.glb` final, no Three.js:** partida, pé no contato e passagem do `idle` batem com o JSON com erro de até 6 mm. Em todos os quadros, o tênis não entra na bola antes do contato nem no chão. Os pés de apoio não escorregam (pior caso: 0,6 cm por quadro no `pen_right`).

**Atenção:**
- Do toque até a bola sair passam de 0,73 a 1,77 s, conforme o chute (hoje são 0,62 s). São os 3 a 5 passos pedidos; se parecer demorado, comece o clipe mais adiante ou acelere.
- Eu só vi os chutes em quadros parados, não em vídeo correndo no celular. Vale olhar o ritmo.
- `fk_power` e `pen_center_power` saem do mesmo movimento de base; mudam o ângulo, a corrida e o tronco.
- O uniforme continua o moletom.

## T3 · Gramado
**Arquivos** em `../assets/gramado/` (todos de 1024 px, 1,2 MB no total): `grama-cor`, `grama-normal`, `grama-rugosidade`, `faixas-corte`, `desgaste`. Código: `gramado.py` (gera), `gramado-three.js` (material), `gramado-teste.html`. Prévias: `previas/gramado.webp` e `previas/gramado-perto.webp`.

A grama é de 190 mil folhas modeladas num quadrado de 1,5 m que dá a volta nas bordas, fotografada de cima: por isso repete sem emenda.

**Como aplicar:** `gramado-three.js` já faz tudo num `MeshStandardMaterial` só:

```js
import { materialGramado } from './blender/gramado-three.js';
const field = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), materialGramado(THREE, { base: './assets/gramado/', lado: 64 }));
```

| Textura | Repetição | Mistura |
|---|---|---|
| cor, normal (força 0,8), rugosidade | a cada 1,5 m (`repeat = 64 / 1.5`) | base |
| faixas de corte | a cada 11 m (5,5 clara + 5,5 escura), pela posição no mundo | multiplica a cor |
| desgaste | não repete: cobre x de -10 a 10 e z de 0 a 20 | alfa, com o desenho das folhas por cima |

- As linhas brancas ficam de fora: desenhe num canvas transparente, num plano 2 mm acima (o `fieldMap` atual sem o fundo serve).
- Cor e desgaste são sRGB; normal e rugosidade não. Use `anisotropy` 8, senão a grama borra de longe.
- Incluí, sem ser pedido, o desgaste onde o goleiro pisa.
- De longe, a cor é misturada com ela mesma 4,7x maior, para não aparecer o quadriculado de 1,5 m.
- Não medi o desempenho num celular de verdade.

## T1 · Rede
**Arquivos:** `rede-gabarito.md` (**comece por ele**: números, ajustes do tecido e o que mudar no jogo), `rede-<batida>.json` (6, cerca de 10 KB cada), `previas/rede-<batida>.webp` (6, de 197 a 239 KB), `rede_sim.py`, `rede_render.py`, `rede_medidas.py`. Os vídeos estão em `bruto/rede-<batida>.mp4` (6, 3,2 s cada, fora do Git, só neste PC).

**Resultado:** a rede parada é uma caixa quase reta, cede de 25 a 55 cm, a onda corre pelo fundo, teto e lados, e ela para em quase 3 s. A bola volta fraca (1,4 a 2,8 m/s) e desce. Nenhuma das 6 atravessou.

**Escolhas:**
- Fio 2% mais curto que o vão: é o que tira a barriga da rede parada.
- Corda de baixo meio presa, e não só encostando na grama como pedia o prompt: solta, a bola rasteira escapava por baixo.
- A rede devolve só 5% da força à bola; com tudo, ela voltava a 8 m/s.
- Reforço perto dos postes e cordas, senão a malha rasgava no canto a 110 km/h.

**Atenção:** o tecido foi ajustado a olho, pela descrição dos seus vídeos, e os valores sugeridos para o `index.html` ainda não foram testados no jogo.

## Escolhas que fiz sozinho
- **Subagentes:** o segundo recado pedia três subagentes ao mesmo tempo. Quando ele chegou, T2 e T3 já estavam prontas e com push, e a T1 na rodada final; abri-los só refaria o trabalho, então terminei direto.
- **Retomada automática:** a pedido da outra sessão do minigame, criei um agendamento nesta sessão para retomar o trabalho se o limite de uso acabasse. Ele é apagado ao terminar.
- **Skill do setor:** a `setor-minigame` só existe nesta branch e não aparecia na lista da sessão, então li os arquivos dela direto.

## O que deu errado no caminho
- **A bola atravessava a rede:** se o Python move a bola por evento ou keyframe novo, o Blender perde a velocidade dela. Com um driver, funciona.
- **O tecido do Blender não empurra a bola de volta.** Esse retorno é calculado no script, pela força dos fios em volta dela.
- **Duas rodadas da rede descartadas:** sem bola nenhuma, a rede ainda se mexia até 9 cm, e isso sujava a área, o balanço e o tempo até parar. Guardar o repouso e recomeçar dele muda o equilíbrio do tecido no Blender. Agora ela assenta dentro da própria rodada: sem bola, mexe no máximo 2,3 mm.
